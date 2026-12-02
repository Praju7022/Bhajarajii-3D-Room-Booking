import User from '../models/User.js';
import Stay from '../models/Stay.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import HostApplication from '../models/HostApplication.js';
import Inquiry from '../models/Inquiry.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// @desc    Get admin dashboard metrics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalStays,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    paidBookings,
    pendingApplications,
    newInquiries,
  ] = await Promise.all([
    User.countDocuments(),
    Stay.countDocuments({ isActive: true }),
    Booking.countDocuments(),
    Booking.countDocuments({ bookingStatus: 'pending' }),
    Booking.countDocuments({ bookingStatus: 'confirmed' }),
    Booking.countDocuments({ bookingStatus: 'cancelled' }),
    Booking.find({ paymentStatus: 'paid' }).select('totalAmount'),
    HostApplication.countDocuments({ status: 'pending' }),
    Inquiry.countDocuments({ status: 'new' }),
  ]);

  // Verified paid revenue sum
  const verifiedRevenue = paidBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return sendSuccess(res, 200, 'Dashboard statistics retrieved', {
    totalUsers,
    totalStays,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    verifiedRevenue,
    pendingApplications,
    newInquiries,
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Users retrieved', users);
});

// @desc    Update user role or status
// @route   PUT /api/admin/users/:id
// @access  Private (Admin only)
export const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) {
    return sendError(res, 404, 'User not found');
  }

  // Prevent self-demotion of the current admin
  if (String(user._id) === String(req.user._id) && role && role !== 'admin') {
    return sendError(res, 400, 'Cannot demote your own admin account');
  }

  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  await user.save();

  return sendSuccess(res, 200, 'User updated successfully', user);
});

// @desc    Get all stays (including deactivated)
// @route   GET /api/admin/stays
// @access  Private (Admin only)
export const getStays = asyncHandler(async (req, res) => {
  const stays = await Stay.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'All stays retrieved', stays);
});

// @desc    Get all bookings
// @route   GET /api/admin/bookings
// @access  Private (Admin only)
export const getBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate('user', 'name email phone')
    .populate('stay', 'name district pricePerNight legacyId')
    .sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'All bookings retrieved', bookings);
});

// @desc    Update booking status (status, paymentStatus)
// @route   PUT /api/admin/bookings/:id/status
// @access  Private (Admin only)
export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { bookingStatus, paymentStatus } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return sendError(res, 404, 'Booking not found');
  }

  if (bookingStatus) booking.bookingStatus = bookingStatus;
  if (paymentStatus) booking.paymentStatus = paymentStatus;
  await booking.save();

  return sendSuccess(res, 200, 'Booking status updated successfully', booking);
});

// @desc    Get all reviews
// @route   GET /api/admin/reviews
// @access  Private (Admin only)
export const getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('stay', 'name district legacyId')
    .sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Reviews retrieved', reviews);
});

// @desc    Get all host applications
// @route   GET /api/admin/host-applications
// @access  Private (Admin only)
export const getHostApplications = asyncHandler(async (req, res) => {
  const applications = await HostApplication.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Host applications retrieved', applications);
});

// @desc    Update host application status (approve / reject)
// @route   PUT /api/admin/host-applications/:id/status
// @access  Private (Admin only)
export const updateHostApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return sendError(res, 400, 'Invalid status. Must be pending, approved, or rejected');
  }

  const application = await HostApplication.findById(req.params.id);
  if (!application) {
    return sendError(res, 404, 'Host application not found');
  }

  application.status = status;
  await application.save();

  // If approved and attached to a user account, upgrade user role to 'host'
  if (status === 'approved' && application.user) {
    await User.findByIdAndUpdate(application.user, { role: 'host' });
  }

  return sendSuccess(res, 200, `Application marked as ${status}`, application);
});

// @desc    Get all inquiries
// @route   GET /api/admin/inquiries
// @access  Private (Admin only)
export const getInquiries = asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Concierge inquiries retrieved', inquiries);
});

// @desc    Update inquiry status
// @route   PUT /api/admin/inquiries/:id/status
// @access  Private (Admin only)
export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['new', 'in_progress', 'resolved'].includes(status)) {
    return sendError(res, 400, 'Invalid status. Must be new, in_progress, or resolved');
  }

  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    return sendError(res, 404, 'Inquiry not found');
  }

  inquiry.status = status;
  await inquiry.save();

  return sendSuccess(res, 200, `Inquiry marked as ${status}`, inquiry);
});
