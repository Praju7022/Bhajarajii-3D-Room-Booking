import api from './axios';
import { Booking, CreateBookingPayload } from '../types/booking';

export const bookingApi = {
  createBooking: async (payload: CreateBookingPayload): Promise<Booking> => {
    const res = await api.post('/bookings', payload);
    const b = res.data.data;
    if (b.stay) {
      b.stay.id = b.stay.legacyId || b.stay._id || b.stay.id;
      b.stay.price = b.stay.pricePerNight ?? b.stay.price;
    }
    return b;
  },

  getMyBookings: async (): Promise<Booking[]> => {
    const res = await api.get('/bookings/my-bookings');
    return (res.data.data || []).map((b: any) => {
      if (b.stay) {
        b.stay.id = b.stay.legacyId || b.stay._id || b.stay.id;
        b.stay.price = b.stay.pricePerNight ?? b.stay.price;
      }
      return b;
    });
  },

  getBookingById: async (id: string): Promise<Booking> => {
    const res = await api.get(`/bookings/${id}`);
    const b = res.data.data;
    if (b.stay) {
      b.stay.id = b.stay.legacyId || b.stay._id || b.stay.id;
    }
    return b;
  },

  cancelBooking: async (id: string, reason?: string): Promise<Booking> => {
    const res = await api.put(`/bookings/${id}/cancel`, { reason });
    return res.data.data;
  },
};
