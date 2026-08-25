import api from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';

export const AuthService = {
  async register(userData: any) {
    const response = await api.post('/users', userData);
    return response.data;
  },

  async login(credentials: { email: string; password: string }) {
    const response = await api.post('/auth/login', credentials);

    const token = response.data.token;
    if (token) {
      localStorage.setItem('jwtToken', token);
      useAuthStore.getState().setAuth(response.data.user, token);
    }
    
    return response.data.user;
  },

  async getCurrentUser() {
    // Usually getCurrentUser fetches the profile via /users/{email} if token exists.
    // For now, if we need it we can extract email from store and call /users/{email}
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwtToken') : null;
    if (!token) throw new Error('No token');
    const user = useAuthStore.getState().user;
    if (user?.email) {
       const response = await api.get(`/users/${user.email}`);
       return response.data;
    }
    throw new Error('User not found in store');
  }
};
