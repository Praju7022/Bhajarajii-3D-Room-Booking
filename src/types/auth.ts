export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  profileImage?: string;
  role: 'user' | 'host' | 'admin';
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}
