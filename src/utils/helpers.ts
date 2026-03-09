import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date: string | Date): string => {
  if (!date) return '-';
  return format(new Date(date), 'dd/MM/yyyy');
};

export const formatDateTime = (date: string | Date): string => {
  if (!date) return '-';
  return format(new Date(date), 'dd/MM/yyyy hh:mm a');
};

export const formatRelativeTime = (date: string | Date): string => {
  if (!date) return '-';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'pending': return '#F59E0B';
    case 'completed': return '#10B981';
    case 'cancelled': return '#EF4444';
    case 'paid': return '#10B981';
    case 'partial': return '#F59E0B';
    case 'unpaid': return '#EF4444';
    default: return '#64748B';
  }
};

export const getTransactionTypeLabel = (type: string): string => {
  switch (type) {
    case 'opening_stock': return 'Opening Stock';
    case 'purchase': return 'Purchase';
    case 'adjustment': return 'Adjustment';
    case 'order': return 'Order';
    case 'return': return 'Return';
    default: return type;
  }
};

export const truncate = (str: string, len: number): string => {
  if (!str) return '';
  return str.length > len ? str.substring(0, len) + '...' : str;
};
