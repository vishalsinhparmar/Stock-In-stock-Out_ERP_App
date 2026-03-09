import api from './api';
import { Stock, StockTransaction, ApiResponse } from '../types';

export const stockService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    brand?: string;
    design?: string;
    size?: string;
    isActive?: boolean;
  }): Promise<ApiResponse<Stock[]>> => {
    const res = await api.get('/stock', { params });
    return res.data;
  },

  getById: async (id: string): Promise<{ success: boolean; data: { stock: Stock; transactions: StockTransaction[] } }> => {
    const res = await api.get(`/stock/${id}`);
    return res.data;
  },

  create: async (data: Partial<Stock>): Promise<{ success: boolean; data: Stock }> => {
    const res = await api.post('/stock', data);
    return res.data;
  },

  update: async (id: string, data: Partial<Stock>): Promise<{ success: boolean; data: Stock }> => {
    const res = await api.put(`/stock/${id}`, data);
    return res.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await api.delete(`/stock/${id}`);
    return res.data;
  },

  stockIn: async (data: {
    stockItem: string;
    transactionType: string;
    quantity: number;
    unitPrice?: number;
    partyName?: string;
    invoiceNumber?: string;
    invoiceDate?: string;
    remarks?: string;
  }): Promise<{ success: boolean; data: { transaction: StockTransaction; stock: Stock } }> => {
    const res = await api.post('/stock/stock-in', data);
    return res.data;
  },

  adjustment: async (data: {
    stockItem: string;
    quantity: number;
    remarks?: string;
  }): Promise<{ success: boolean; data: { transaction: StockTransaction; stock: Stock } }> => {
    const res = await api.post('/stock/adjustment', data);
    return res.data;
  },

  getTransactions: async (params?: {
    page?: number;
    limit?: number;
    stockItem?: string;
    transactionType?: string;
  }): Promise<ApiResponse<StockTransaction[]>> => {
    const res = await api.get('/stock/transactions/all', { params });
    return res.data;
  },

  getBrands: async (): Promise<{ success: boolean; data: string[] }> => {
    const res = await api.get('/stock/filters/brands');
    return res.data;
  },

  getDesigns: async (): Promise<{ success: boolean; data: string[] }> => {
    const res = await api.get('/stock/filters/designs');
    return res.data;
  },

  getSizes: async (): Promise<{ success: boolean; data: string[] }> => {
    const res = await api.get('/stock/filters/sizes');
    return res.data;
  },
};
