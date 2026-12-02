import HostApplication from '../models/HostApplication.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// @desc    Submit host application
// @route   POST /api/hosts/apply
// @access  Public (Guest or logged in user)
export const applyHost = asyncHandler(async (req, res) => {
  const { propertyName, district, hostName, email, phone, description } = req.body;

  if (!propertyName || !district || !email) {
    return sendError(res, 400, 'Property name, district, and host email are required');
  }

  // Prevent multiple pending applications for the same property & email
  const existingPending = await HostApplication.findOne({
    email: email.toLowerCase(),
    propertyName: { $regex: new RegExp(`^${propertyName}$`, 'i') },
    status: 'pending',
  });

  if (existingPending) {
    return sendError(
      res,
      400,
      'An application for this property is already under review. Our team will contact you shortly.'
    );
  }

  const application = await HostApplication.create({
    user: req.user ? req.user._id : null,
    propertyName,
    district,
    hostName: hostName || (req.user ? req.user.name : ''),
    email: email.toLowerCase(),
    phone: phone || '',
    description: description || '',
    status: 'pending',
  });

  return sendSuccess(res, 201, 'Host application submitted successfully', application);
});

// @desc    Get user's host application
// @route   GET /api/hosts/my-application
// @access  Private
export const getMyApplication = asyncHandler(async (req, res) => {
  const applications = await HostApplication.find({
    $or: [{ user: req.user._id }, { email: req.user.email.toLowerCase() }],
  }).sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Host applications retrieved', applications);
});
