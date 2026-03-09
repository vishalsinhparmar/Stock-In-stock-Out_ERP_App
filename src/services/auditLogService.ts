import api from './api';
import { AuditLog, ApiResponse } from '../types';

export const auditLogService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    action?: string;
    module?: string;
  }): Promise<ApiResponse<AuditLog[]>> => {
    const res = await api.get('/audit-logs', { params });
    return res.data;
  },

  getStats: async () => {
    const res = await api.get('/audit-logs/stats');
    return res.data;
  },
};
