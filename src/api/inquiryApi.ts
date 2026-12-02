import api from './axios';

export interface InquiryPayload {
  name: string;
  email: string;
  message: string;
}

export const inquiryApi = {
  createInquiry: async (data: InquiryPayload) => {
    const res = await api.post('/inquiries', data);
    return res.data.data;
  },
};
