import { User } from './auth';

export interface Review {
  _id: string;
  user: User;
  stay: string;
  booking?: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface CreateReviewPayload {
  rating: number;
  comment?: string;
  bookingId?: string;
}
