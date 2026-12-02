import api from './axios';

export const adminApi = {
  getDashboardStats: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data.data;
  },

  getUsers: async () => {
    const res = await api.get('/admin/users');
    return res.data.data;
  },

  updateUser: async (id: string, data: { role?: string; isActive?: boolean }) => {
    const res = await api.put(`/admin/users/${id}`, data);
    return res.data.data;
  },

  getStays: async () => {
    const res = await api.get('/admin/stays');
    return res.data.data;
  },

  getBookings: async () => {
    const res = await api.get('/admin/bookings');
    return res.data.data;
  },

  updateBookingStatus: async (
    id: string,
    data: { bookingStatus?: string; paymentStatus?: string }
  ) => {
    const res = await api.put(`/admin/bookings/${id}/status`, data);
    return res.data.data;
  },

  getReviews: async () => {
    const res = await api.get('/admin/reviews');
    return res.data.data;
  },

  getHostApplications: async () => {
    const res = await api.get('/admin/host-applications');
    return res.data.data;
  },

  updateHostApplicationStatus: async (id: string, status: string) => {
    const res = await api.put(`/admin/host-applications/${id}/status`, { status });
    return res.data.data;
  },

  getInquiries: async () => {
    const res = await api.get('/admin/inquiries');
    return res.data.data;
  },

  updateInquiryStatus: async (id: string, status: string) => {
    const res = await api.put(`/admin/inquiries/${id}/status`, { status });
    return res.data.data;
  },
};
