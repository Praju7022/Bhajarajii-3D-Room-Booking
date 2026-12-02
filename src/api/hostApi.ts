import api from './axios';

export interface HostApplicationPayload {
  propertyName: string;
  district: string;
  hostName?: string;
  email: string;
  phone?: string;
  description?: string;
}

export const hostApi = {
  apply: async (data: HostApplicationPayload) => {
    const res = await api.post('/hosts/apply', data);
    return res.data.data;
  },

  getMyApplication: async () => {
    const res = await api.get('/hosts/my-application');
    return res.data.data;
  },
};
