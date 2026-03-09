import api from './api';
import { AuthResponse, User } from '../types';

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getMe: async (): Promise<{ success: boolean; data: User }> => {
    const res = await api.get('/auth/me');
    return res.data;
  },

  refreshToken: async (refreshToken: string): Promise<{ success: boolean; accessToken: string }> => {
    const res = await api.post('/auth/refresh-token', { refreshToken });
    return res.data;
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    const res = await api.put('/auth/update-password', { currentPassword, newPassword });
    return res.data;
  },
};
