import api from './api';
import { DashboardStats } from '../types';

export const reportService = {
  getDashboard: async (): Promise<{ success: boolean; data: DashboardStats }> => {
    const res = await api.get('/reports/dashboard');
    return res.data;
  },

  getStockReport: async (params?: {
    brand?: string;
    design?: string;
    size?: string;
  }) => {
    const res = await api.get('/reports/stock', { params });
    return res.data;
  },

  getOrderReport: async (params?: {
    startDate?: string;
    endDate?: string;
    status?: string;
    partyName?: string;
  }) => {
    const res = await api.get('/reports/orders', { params });
    return res.data;
  },

  getStockWithOrders: async (params?: {
    brand?: string;
    design?: string;
    size?: string;
  }) => {
    const res = await api.get('/reports/stock-with-orders', { params });
    return res.data;
  },

  downloadStockPDF: async (params?: {
    brand?: string;
    design?: string;
    size?: string;
  }) => {
    const res = await api.get('/reports/stock/pdf', {
      params,
      responseType: 'arraybuffer',
    });
    return res.data;
  },
};
