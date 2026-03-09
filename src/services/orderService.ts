import api from './api';
import { Order, ApiResponse } from '../types';

export const orderService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    partyName?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<Order[]>> => {
    const res = await api.get('/orders', { params });
    return res.data;
  },

  getById: async (id: string): Promise<{ success: boolean; data: Order }> => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  create: async (data: {
    partyName: string;
    partyContact?: string;
    partyEmail?: string;
    partyAddress?: string;
    items: { stockItem: string; quantity: number; unitPrice: number; totalPrice: number }[];
    remarks?: string;
    expectedDeliveryDate?: string;
  }): Promise<{ success: boolean; data: Order }> => {
    const res = await api.post('/orders', data);
    return res.data;
  },

  update: async (id: string, data: Partial<Order>): Promise<{ success: boolean; data: Order }> => {
    const res = await api.put(`/orders/${id}`, data);
    return res.data;
  },

  complete: async (id: string): Promise<{ success: boolean; data: Order }> => {
    const res = await api.put(`/orders/${id}/complete`);
    return res.data;
  },

  cancel: async (id: string): Promise<{ success: boolean; data: Order }> => {
    const res = await api.put(`/orders/${id}/cancel`);
    return res.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await api.delete(`/orders/${id}`);
    return res.data;
  },

  getByParty: async (partyName: string): Promise<ApiResponse<Order[]>> => {
    const res = await api.get(`/orders/party/${encodeURIComponent(partyName)}`);
    return res.data;
  },
};
