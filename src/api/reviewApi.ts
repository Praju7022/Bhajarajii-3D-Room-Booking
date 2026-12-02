import api from './axios';
import { Review, CreateReviewPayload } from '../types/review';

export const reviewApi = {
  createReview: async (stayId: string, payload: CreateReviewPayload): Promise<Review> => {
    const res = await api.post(`/reviews/${stayId}`, payload);
    return res.data.data;
  },

  getStayReviews: async (stayId: string): Promise<Review[]> => {
    const res = await api.get(`/reviews/${stayId}`);
    return res.data.data || [];
  },

  updateReview: async (reviewId: string, payload: CreateReviewPayload): Promise<Review> => {
    const res = await api.put(`/reviews/${reviewId}`, payload);
    return res.data.data;
  },

  deleteReview: async (reviewId: string): Promise<void> => {
    await api.delete(`/reviews/${reviewId}`);
  },
};
