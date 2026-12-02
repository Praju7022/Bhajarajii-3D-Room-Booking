import api from './axios';
import { Stay, StayFilterParams } from '../types/stay';

export const stayApi = {
  getStays: async (params?: StayFilterParams): Promise<{ stays: Stay[]; total: number }> => {
    const res = await api.get('/stays', { params });
    // Transform stays to ensure id is mapped properly
    const stays = (res.data.data || []).map((s: any) => ({
      ...s,
      id: s.legacyId || s._id || s.id,
      price: s.pricePerNight ?? s.price,
    }));
    return {
      stays,
      total: res.data.meta?.total || stays.length,
    };
  },

  getStayById: async (id: string): Promise<Stay> => {
    const res = await api.get(`/stays/${id}`);
    const s = res.data.data;
    return {
      ...s,
      id: s.legacyId || s._id || s.id,
      price: s.pricePerNight ?? s.price,
    };
  },

  getStayBySlug: async (slug: string): Promise<Stay> => {
    const res = await api.get(`/stays/slug/${slug}`);
    const s = res.data.data;
    return {
      ...s,
      id: s.legacyId || s._id || s.id,
      price: s.pricePerNight ?? s.price,
    };
  },
};
