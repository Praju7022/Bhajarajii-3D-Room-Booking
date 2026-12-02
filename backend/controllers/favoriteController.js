import mongoose from 'mongoose';
import Favorite from '../models/Favorite.js';
import Stay from '../models/Stay.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// @desc    Add stay to user favorites
// @route   POST /api/favorites/:stayId
// @access  Private
export const addFavorite = asyncHandler(async (req, res) => {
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

  // Prevent duplicate favorite
  let favorite = await Favorite.findOne({ user: req.user._id, stay: stay._id });
  if (favorite) {
    return sendSuccess(res, 200, 'Stay is already in your favorites', {
      stayId: stay.legacyId || stay._id.toString(),
    });
  }

  await Favorite.create({
    user: req.user._id,
    stay: stay._id,
  });

  return sendSuccess(res, 201, 'Added to favorites', {
    stayId: stay.legacyId || stay._id.toString(),
  });
});

// @desc    Remove stay from favorites
// @route   DELETE /api/favorites/:stayId
// @access  Private
export const removeFavorite = asyncHandler(async (req, res) => {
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

  await Favorite.findOneAndDelete({ user: req.user._id, stay: stay._id });

  return sendSuccess(res, 200, 'Removed from favorites', {
    stayId: stay.legacyId || stay._id.toString(),
  });
});

// @desc    Get all favorites of logged-in user
// @route   GET /api/favorites
// @access  Private
export const getMyFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate('stay')
    .sort({ createdAt: -1 });

  const validStays = favorites
    .map((f) => f.stay)
    .filter((s) => s && s.isActive);

  return sendSuccess(res, 200, 'Favorites retrieved', validStays);
});

// @desc    Get just the array of stay IDs for instant heart matching
// @route   GET /api/favorites/ids
// @access  Private
export const getMyFavoriteIds = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id }).populate('stay', 'legacyId');
  const ids = favorites.map((f) => f.stay?.legacyId || f.stay?._id?.toString()).filter(Boolean);

  return sendSuccess(res, 200, 'Favorite IDs retrieved', ids);
});
