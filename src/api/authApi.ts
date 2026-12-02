import api from './axios';
import { User, LoginCredentials, RegisterData } from '../types/auth';

export const authApi = {
  register: async (data: RegisterData): Promise<{ user: User }> => {
    const res = await api.post('/auth/register', data);
    return res.data.data;
  },

  login: async (credentials: LoginCredentials): Promise<{ user: User }> => {
    const res = await api.post('/auth/login', credentials);
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getMe: async (): Promise<{ user: User }> => {
    const res = await api.get('/auth/me');
    return res.data.data;
  },

  updateProfile: async (data: Partial<User>): Promise<{ user: User }> => {
    const res = await api.put('/users/profile', data);
    return res.data.data;
  },
};
