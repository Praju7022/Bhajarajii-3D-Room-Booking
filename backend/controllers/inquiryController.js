import Inquiry from '../models/Inquiry.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// @desc    Submit concierge inquiry / contact message
// @route   POST /api/inquiries
// @access  Public
export const createInquiry = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return sendError(res, 400, 'Name, email, and message are required');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return sendError(res, 400, 'Please provide a valid email address');
  }

  const inquiry = await Inquiry.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    message: message.trim(),
    status: 'new',
  });

  return sendSuccess(
    res,
    201,
    'Your inquiry has been received by Bangkok Concierge. Our travel team will follow up.',
    inquiry
  );
});
