import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Stay from '../models/Stay.js';
import Booking from '../models/Booking.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Helper to recalculate and persist average rating for a Stay
const updateStayRatingStats = async (stayId) => {
  const stats = await Review.aggregate([
    { $match: { stay: new mongoose.Types.ObjectId(stayId) } },
    {
      $group: {
        _id: '$stay',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    // Round to 1 decimal place, e.g. 4.8
    const roundedRating = Math.round(stats[0].avgRating * 10) / 10;
    // Add baseline review count (128) plus actual user reviews count
    await Stay.findByIdAndUpdate(stayId, {
      rating: roundedRating,
      reviewCount: 128 + stats[0].numReviews,
    });
  } else {
    await Stay.findByIdAndUpdate(stayId, {
      rating: 4.8,
      reviewCount: 128,
    });
  }
};

// @desc    Submit rating & review for a stay
// @route   POST /api/reviews/:stayId
// @access  Private
export const createReview = asyncHandler(async (req, res) => {
  const { stayId } = req.params;
  const { rating, comment, bookingId } = req.body;

  const numRating = Number(rating);
  if (!numRating || numRating < 1 || numRating > 5) {
    return sendError(res, 400, 'Rating must be an integer between 1 and 5');
  }

  let stay = null;
  if (mongoose.Types.ObjectId.isValid(stayId)) {
    stay = await Stay.findById(stayId);
  }
  if (!stay) {
    stay = await Stay.findOne({ legacyId: stayId });
  }

  if (!stay) {
    return sendError(res, 404, 'Stay property not found');
  }

  // Check booking eligibility: user must have a booking for this stay
  const userBooking = await Booking.findOne({
    user: req.user._id,
    stay: stay._id,
    bookingStatus: { $in: ['confirmed', 'completed'] },
  });

  if (!userBooking && req.user.role !== 'admin') {
    return sendError(
      res,
      403,
      'Only guests with a confirmed booking for this property can submit a review'
    );
  }

  // Check if review already exists from this user for this stay
  let existingReview = await Review.findOne({
    user: req.user._id,
    stay: stay._id,
  });

  if (existingReview) {
    // Update existing review rating
    existingReview.rating = numRating;
    if (comment !== undefined) existingReview.comment = comment;
    await existingReview.save();
    await updateStayRatingStats(stay._id);
    return sendSuccess(res, 200, 'Your review has been updated', existingReview);
  }

  const review = await Review.create({
    user: req.user._id,
    stay: stay._id,
    booking: bookingId || userBooking?._id || null,
    rating: numRating,
    comment: comment || '',
  });

  await updateStayRatingStats(stay._id);

  const populated = await Review.findById(review._id).populate('user', 'name profileImage');
  return sendSuccess(res, 201, 'Rating submitted successfully', populated);
});

// @desc    Get all reviews for a stay
// @route   GET /api/reviews/:stayId
// @access  Public
export const getStayReviews = asyncHandler(async (req, res) => {
  const { stayId } = req.params;

  let stay = null;
  if (mongoose.Types.ObjectId.isValid(stayId)) {
    stay = await Stay.findById(stayId);
  }
  if (!stay) {
    stay = await Stay.findOne({ legacyId: stayId });
  }

  if (!stay) {
    return sendError(res, 404, 'Stay property not found');
  }

  const reviews = await Review.find({ stay: stay._id })
    .populate('user', 'name profileImage')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Reviews retrieved', reviews);
});

// @desc    Update review
// @route   PUT /api/reviews/:reviewId
// @access  Private
export const updateReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const review = await Review.findById(req.params.reviewId);

  if (!review) {
    return sendError(res, 404, 'Review not found');
  }

  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return sendError(res, 403, 'Unauthorized to edit this review');
  }

  if (rating) {
    const num = Number(rating);
    if (num < 1 || num > 5) {
      return sendError(res, 400, 'Rating must be between 1 and 5');
    }
    review.rating = num;
  }
  if (comment !== undefined) {
    review.comment = comment;
  }

  await review.save();
  await updateStayRatingStats(review.stay);

  return sendSuccess(res, 200, 'Review updated successfully', review);
});

// @desc    Delete review
// @route   DELETE /api/reviews/:reviewId
// @access  Private (Owner / Admin)
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);

  if (!review) {
    return sendError(res, 404, 'Review not found');
  }

  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return sendError(res, 403, 'Unauthorized to delete this review');
  }

  const stayId = review.stay;
  await Review.findByIdAndDelete(review._id);
  await updateStayRatingStats(stayId);

  return sendSuccess(res, 200, 'Review deleted successfully');
});
