import Booking from '../models/Booking.js';

/**
 * Checks if a stay is available for the given date range.
 * Rule: existing.checkIn < requested.checkOut AND existing.checkOut > requested.checkIn
 * Excludes cancelled bookings.
 */
export const checkStayAvailability = async (stayId, checkInDate, checkOutDate, excludeBookingId = null) => {
  const requestedCheckIn = new Date(checkInDate);
  const requestedCheckOut = new Date(checkOutDate);

  if (isNaN(requestedCheckIn.getTime()) || isNaN(requestedCheckOut.getTime())) {
    throw new Error('Invalid dates provided for availability check');
  }

  if (requestedCheckOut <= requestedCheckIn) {
    throw new Error('Check-out date must be strictly after check-in date');
  }

  const query = {
    stay: stayId,
    bookingStatus: { $ne: 'cancelled' },
    checkIn: { $lt: requestedCheckOut },
    checkOut: { $gt: requestedCheckIn },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflictingBookings = await Booking.find(query);
  return {
    isAvailable: conflictingBookings.length === 0,
    conflictsCount: conflictingBookings.length,
    conflictingBookings,
  };
};

/**
 * Retrieves all booked date intervals for a stay to help client calendars
 */
export const getStayBookedDates = async (stayId) => {
  const bookings = await Booking.find({
    stay: stayId,
    bookingStatus: { $ne: 'cancelled' },
    checkOut: { $gte: new Date() },
  }).select('checkIn checkOut bookingStatus');

  return bookings.map((b) => ({
    checkIn: b.checkIn,
    checkOut: b.checkOut,
  }));
};
