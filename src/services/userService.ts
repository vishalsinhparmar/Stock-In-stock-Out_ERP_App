import api from './api';
import { User, ApiResponse } from '../types';

export const userService = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<ApiResponse<User[]>> => {
    const res = await api.get('/users', { params });
    return res.data;
  },

  getById: async (id: string): Promise<{ success: boolean; data: User }> => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  create: async (data: {
    username: string;
    email: string;
    password: string;
    fullName: string;
    role: string;
  }): Promise<{ success: boolean; data: User }> => {
    const res = await api.post('/users', data);
    return res.data;
  },

  update: async (id: string, data: Partial<User>): Promise<{ success: boolean; data: User }> => {
    const res = await api.put(`/users/${id}`, data);
    return res.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },

  activate: async (id: string): Promise<{ success: boolean; data: User }> => {
    const res = await api.put(`/users/${id}/activate`);
    return res.data;
  },
};
