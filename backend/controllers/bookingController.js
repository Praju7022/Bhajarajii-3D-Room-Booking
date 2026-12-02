import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Stay from '../models/Stay.js';
import {
  calculateNights,
  calculatePricing,
  generateBookingReference,
  acquireLock,
  releaseLock,
} from '../services/bookingService.js';
import { checkStayAvailability } from '../services/availabilityService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// @desc    Create a new booking with backend validation & concurrency lock
// @route   POST /api/bookings
// @access  Private
export const createBooking = asyncHandler(async (req, res) => {
  const { stayId, checkIn, checkOut, adults = 1, children = 0, paymentMethod = 'manual' } = req.body;

  // 1. Resolve Stay
  let stay = null;
  if (mongoose.Types.ObjectId.isValid(stayId)) {
    stay = await Stay.findById(stayId);
  }
  if (!stay) {
    stay = await Stay.findOne({ legacyId: stayId });
  }

  if (!stay) {
    return sendError(res, 404, 'The requested stay property could not be found');
  }

  if (!stay.isActive) {
    return sendError(res, 400, 'This property is not currently accepting reservations');
  }

  // 2. Validate guest capacity
  const numAdults = parseInt(adults, 10) || 1;
  const numChildren = parseInt(children, 10) || 0;
  const totalGuests = numAdults + numChildren;

  if (totalGuests > stay.maxGuests) {
    return sendError(
      res,
      400,
      `Requested guests (${totalGuests}) exceeds property maximum capacity of ${stay.maxGuests}`
    );
  }

  // 3. Validate dates and calculate nights
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
    return sendError(res, 400, 'Invalid check-in or check-out date format');
  }

  let nights;
  try {
    nights = calculateNights(checkInDate, checkOutDate);
  } catch (err) {
    return sendError(res, 400, err.message);
  }

  // 4. Concurrency lock to prevent simultaneous double-booking races
  const lockKey = await acquireLock(stay._id.toString(), checkInDate, checkOutDate);
  if (!lockKey) {
    return sendError(
      res,
      409,
      'Another reservation is currently in progress for these dates. Please try again shortly.'
    );
  }

  try {
    // 5. Check overlapping confirmed/pending bookings
    const availability = await checkStayAvailability(stay._id, checkInDate, checkOutDate);
    if (!availability.isAvailable) {
      return sendError(
        res,
        400,
        'Property is not available for the selected dates. Please select other dates.'
      );
    }

    // 6. Backend pricing calculation (Never trust submitted totals)
    const pricing = calculatePricing(stay.pricePerNight, nights);
    const bookingReference = generateBookingReference();

    const booking = await Booking.create({
      bookingReference,
      user: req.user._id,
      stay: stay._id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults: numAdults,
      children: numChildren,
      totalGuests,
      nights,
      pricePerNight: stay.pricePerNight,
      subtotal: pricing.subtotal,
      taxes: pricing.taxes,
      serviceFee: pricing.serviceFee,
      totalAmount: pricing.totalAmount,
      currency: stay.currency || 'USD',
      bookingStatus: 'confirmed',
      paymentStatus: paymentMethod === 'manual' ? 'unpaid' : 'pending',
      paymentMethod,
    });

    // Populate stay details for confirmation presentation
    const populatedBooking = await Booking.findById(booking._id)
      .populate('stay', 'name area district photo700 photo1400 pricePerNight legacyId');

    return sendSuccess(res, 201, 'Booking confirmed successfully', populatedBooking);
  } finally {
    releaseLock(lockKey);
  }
});

// @desc    Get logged in user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('stay', 'name area district photo700 photo1400 pricePerNight category legacyId')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'User bookings retrieved', bookings);
});

// @desc    Get booking details by ID
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let booking = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    booking = await Booking.findById(id)
      .populate('stay')
      .populate('user', 'name email phone');
  } else {
    booking = await Booking.findOne({ bookingReference: id.toUpperCase() })
      .populate('stay')
      .populate('user', 'name email phone');
  }

  if (!booking) {
    return sendError(res, 404, 'Booking not found');
  }

  // Ensure user owns this booking or is admin
  if (
    req.user.role !== 'admin' &&
    String(booking.user._id) !== String(req.user._id)
  ) {
    return sendError(res, 403, 'Unauthorized to view this booking');
  }

  return sendSuccess(res, 200, 'Booking details retrieved', booking);
});

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = asyncHandler(async (req, res) => {
  const { reason = 'Cancelled by guest' } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return sendError(res, 404, 'Booking not found');
  }

  // Ensure user owns booking or is admin
  if (
    req.user.role !== 'admin' &&
    String(booking.user) !== String(req.user._id)
  ) {
    return sendError(res, 403, 'Unauthorized to cancel this booking');
  }

  if (booking.bookingStatus === 'cancelled') {
    return sendError(res, 400, 'This booking has already been cancelled');
  }

  // Cancellation policy check: can cancel if check-in is in the future
  if (new Date(booking.checkIn) < new Date() && req.user.role !== 'admin') {
    return sendError(
      res,
      400,
      'Past or in-progress stays cannot be cancelled online. Please contact concierge.'
    );
  }

  booking.bookingStatus = 'cancelled';
  booking.cancellationReason = reason;
  if (booking.paymentStatus === 'paid') {
    booking.paymentStatus = 'refunded';
  }
  await booking.save();

  return sendSuccess(res, 200, 'Booking has been cancelled successfully', booking);
});
