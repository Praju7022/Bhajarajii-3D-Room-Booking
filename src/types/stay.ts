export interface StayPhoto {
  url: string;
  caption?: string;
}

export interface Stay {
  _id?: string;
  id: string; // legacyId or _id for complete frontend compatibility
  legacyId?: string;
  name: string;
  slug?: string;
  area: string;
  district: string;
  price: number; // mapped to pricePerNight
  pricePerNight?: number;
  photo700: string;
  photo1400: string;
  photos?: StayPhoto[];
  category: string;
  description: string;
  amenities?: string[];
  maxGuests?: number;
  bedrooms?: number;
  bathrooms?: number;
  rating?: number;
  reviewCount?: number;
  isActive?: boolean;
}

export interface StayFilterParams {
  district?: string;
  area?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}
