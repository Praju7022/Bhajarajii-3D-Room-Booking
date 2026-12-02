import mongoose from 'mongoose';
import Stay from '../models/Stay.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// @desc    Get all active stays with filtering, search, sorting & pagination
// @route   GET /api/stays
// @access  Public
export const getStays = asyncHandler(async (req, res) => {
  const {
    district,
    area,
    category,
    minPrice,
    maxPrice,
    guests,
    search,
    sort,
    page = 1,
    limit = 20,
  } = req.query;

  const query = { isActive: true };

  // Filter by District
  if (district && district !== 'All Bangkok') {
    query.district = { $regex: new RegExp(`^${district}$`, 'i') };
  }

  // Filter by Area
  if (area) {
    query.area = { $regex: new RegExp(area, 'i') };
  }

  // Filter by Category
  if (category) {
    query.category = { $regex: new RegExp(`^${category}$`, 'i') };
  }

  // Filter by Price range
  if (minPrice || maxPrice) {
    query.pricePerNight = {};
    if (minPrice) query.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
  }

  // Filter by Guests capacity
  if (guests) {
    query.maxGuests = { $gte: Number(guests) };
  }

  // General text search
  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { name: searchRegex },
      { district: searchRegex },
      { area: searchRegex },
      { description: searchRegex },
    ];
  }

  // Sorting
  let sortOption = { isFeatured: -1, createdAt: -1 };
  if (sort === 'price_asc') sortOption = { pricePerNight: 1 };
  else if (sort === 'price_desc') sortOption = { pricePerNight: -1 };
  else if (sort === 'rating_desc') sortOption = { rating: -1 };

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const total = await Stay.countDocuments(query);
  const stays = await Stay.find(query)
    .sort(sortOption)
    .skip(skip)
    .limit(limitNum);

  return sendSuccess(res, 200, 'Stays retrieved successfully', stays, {
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    limit: limitNum,
  });
});

// @desc    Get stay by ID or legacyId
// @route   GET /api/stays/:id
// @access  Public
export const getStayById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let stay = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    stay = await Stay.findById(id).populate('host', 'name email profileImage');
  }

  if (!stay) {
    stay = await Stay.findOne({ legacyId: id }).populate('host', 'name email profileImage');
  }

  if (!stay) {
    return sendError(res, 404, 'Stay property not found');
  }

  return sendSuccess(res, 200, 'Stay details retrieved', stay);
});

// @desc    Get stay by Slug
// @route   GET /api/stays/slug/:slug
// @access  Public
export const getStayBySlug = asyncHandler(async (req, res) => {
  const stay = await Stay.findOne({ slug: req.params.slug.toLowerCase() })
    .populate('host', 'name email profileImage');

  if (!stay) {
    return sendError(res, 404, 'Stay property not found');
  }

  return sendSuccess(res, 200, 'Stay details retrieved', stay);
});

// @desc    Create new stay listing
// @route   POST /api/stays
// @access  Private (Admin / Host)
export const createStay = asyncHandler(async (req, res) => {
  const {
    name,
    area,
    district,
    pricePerNight,
    currency = 'USD',
    photo700,
    photo1400,
    category = 'Villas',
    description,
    amenities,
    maxGuests = 4,
    bedrooms = 2,
    bathrooms = 2,
  } = req.body;

  const slug = name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

  const photos = [
    { url: photo700, caption: 'Main exterior' },
    { url: photo1400, caption: 'Hi-res view' },
  ];

  const stay = await Stay.create({
    name,
    slug,
    area,
    district,
    pricePerNight,
    currency,
    photo700,
    photo1400: photo1400 || photo700,
    photos,
    category,
    description,
    amenities: amenities || undefined,
    maxGuests,
    bedrooms,
    bathrooms,
    host: req.user._id,
  });

  return sendSuccess(res, 201, 'Stay property listing created', stay);
});

// @desc    Update stay listing
// @route   PUT /api/stays/:id
// @access  Private (Admin / Stay Host)
export const updateStay = asyncHandler(async (req, res) => {
  let stay = await Stay.findById(req.params.id);
  if (!stay) {
    stay = await Stay.findOne({ legacyId: req.params.id });
  }

  if (!stay) {
    return sendError(res, 404, 'Stay property not found');
  }

  // Check ownership unless admin
  if (req.user.role !== 'admin' && String(stay.host) !== String(req.user._id)) {
    return sendError(res, 403, 'Unauthorized to modify this property listing');
  }

  const updatedStay = await Stay.findByIdAndUpdate(stay._id, req.body, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, 'Stay property updated successfully', updatedStay);
});

// @desc    Delete stay listing
// @route   DELETE /api/stays/:id
// @access  Private (Admin only)
export const deleteStay = asyncHandler(async (req, res) => {
  let stay = await Stay.findById(req.params.id);
  if (!stay) {
    stay = await Stay.findOne({ legacyId: req.params.id });
  }

  if (!stay) {
    return sendError(res, 404, 'Stay property not found');
  }

  // Soft delete or hard delete
  stay.isActive = false;
  await stay.save();

  return sendSuccess(res, 200, 'Stay listing deactivated successfully');
});
