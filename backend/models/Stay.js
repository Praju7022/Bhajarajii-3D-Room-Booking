import mongoose from 'mongoose';

const staySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Property name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    legacyId: {
      type: String,
      index: true,
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      index: true,
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price must be greater than or equal to 0'],
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'THB'],
    },
    photos: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
      },
    ],
    // Backwards compatibility properties matching frontend Stay interface
    photo700: {
      type: String,
      required: true,
    },
    photo1400: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'Villas',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    amenities: {
      type: [String],
      default: [
        'Private pool & sun terrace',
        'Traditional Thai teak woodwork',
        'Chao Phraya River view & breeze',
        'Lantern-lit twilight deck',
        'High-speed fiber Wi-Fi (500 Mbps)',
        'Private longtail boat jetty access',
      ],
    },
    maxGuests: {
      type: Number,
      default: 4,
      min: [1, 'Must accommodate at least 1 guest'],
    },
    bedrooms: {
      type: Number,
      default: 2,
    },
    bathrooms: {
      type: Number,
      default: 2,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    reviewCount: {
      type: Number,
      default: 128,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual id property mapped to legacyId or _id for frontend compatibility
staySchema.virtual('id').get(function () {
  return this.legacyId || this._id.toString();
});

// Price virtual mapping to pricePerNight
staySchema.virtual('price').get(function () {
  return this.pricePerNight;
});

const Stay = mongoose.model('Stay', staySchema);
export default Stay;
