import api from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  role: string;
}

export const AuthService = {
  async register(userData: RegisterPayload) {
    const response = await api.post('/users', userData);
    return response.data;
  },

  async login(credentials: { email: string; password: string }) {
    const response = await api.post('/auth/login', credentials);

    const token = response.data.token;
    if (token) {
      localStorage.setItem('jwtToken', token);
      useAuthStore.getState().setAuth(response.data.user);
    }

    return response.data.user;
  },
};
