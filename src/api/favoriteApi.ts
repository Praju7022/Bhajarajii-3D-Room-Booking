import api from './axios';
import { Stay } from '../types/stay';

export const favoriteApi = {
  addFavorite: async (stayId: string): Promise<{ stayId: string }> => {
    const res = await api.post(`/favorites/${stayId}`);
    return res.data.data;
  },

  removeFavorite: async (stayId: string): Promise<{ stayId: string }> => {
    const res = await api.delete(`/favorites/${stayId}`);
    return res.data.data;
  },

  getMyFavorites: async (): Promise<Stay[]> => {
    const res = await api.get('/favorites');
    return (res.data.data || []).map((s: any) => ({
      ...s,
      id: s.legacyId || s._id || s.id,
      price: s.pricePerNight ?? s.price,
    }));
  },

  getMyFavoriteIds: async (): Promise<string[]> => {
    const res = await api.get('/favorites/ids');
    return res.data.data || [];
  },
};
