// ============ User Types ============
export interface User {
  id: string;
  _id?: string;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'operator' | 'viewer';
  isActive: boolean;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  user: User;
}

// ============ Stock Types ============
export interface Stock {
  _id: string;
  itemCode: string;
  itemName: string;
  brand: string;
  design: string;
  size: string;
  color?: string;
  category?: string;
  unit: string;
  openingStock: number;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  minStockLevel: number;
  maxStockLevel: number;
  costPrice: number;
  sellingPrice: number;
  location?: string;
  remarks?: string;
  isActive: boolean;
  createdBy: string | User;
  updatedBy?: string | User;
  createdAt: string;
  updatedAt: string;
}

export interface StockTransaction {
  _id: string;
  transactionType: 'opening_stock' | 'purchase' | 'adjustment' | 'order' | 'return';
  transactionNumber: string;
  stockItem: string | Stock;
  quantity: number;
  previousStock: number;
  newStock: number;
  unitPrice: number;
  totalAmount: number;
  partyName?: string;
  partyContact?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  remarks?: string;
  createdBy: string | User;
  createdAt: string;
  updatedAt: string;
}

// ============ Order Types ============
export interface OrderItem {
  _id?: string;
  stockItem: string;
  itemCode?: string;
  itemName?: string;
  brand?: string;
  design?: string;
  size?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  partyName: string;
  partyContact?: string;
  partyEmail?: string;
  partyAddress?: string;
  items: OrderItem[];
  totalQuantity: number;
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  orderDate: string;
  expectedDeliveryDate?: string;
  deliveryDate?: string;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  paymentAmount: number;
  remarks?: string;
  createdBy: string | User;
  updatedBy?: string | User;
  createdAt: string;
  updatedAt: string;
}

// ============ Report Types ============
export interface DashboardStats {
  totalStockItems: number;
  totalCurrentStock: number;
  lowStockItems: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalOrderAmount: number;
  recentTransactions: StockTransaction[];
  topBrands: { _id: string; totalStock: number; itemCount: number }[];
}

export interface StockReportItem {
  _id: string;
  brand: string;
  design: string;
  size: string;
  itemCode: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  costPrice: number;
  sellingPrice: number;
}

export interface OrderReportItem {
  _id: string;
  orderNumber: string;
  partyName: string;
  totalQuantity: number;
  totalAmount: number;
  status: string;
  orderDate: string;
}

// ============ Audit Log Types ============
export interface AuditLog {
  _id: string;
  user: User;
  action: string;
  module: string;
  entityType?: string;
  entityId?: string;
  description: string;
  ipAddress?: string;
  status: 'success' | 'failure';
  createdAt: string;
}

// ============ API Response Types ============
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// ============ Navigation Types ============
export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  StockDetail: { id: string };
  StockForm: { id?: string };
  StockIn: { id?: string };
  StockAdjustment: { id?: string };
  StockTransactions: { stockId?: string };
  OrderDetail: { id: string };
  OrderForm: { id?: string };
  UserDetail: { id: string };
  UserForm: { id?: string };
  AuditLogs: undefined;
  Scanner: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Stock: undefined;
  Orders: undefined;
  Reports: undefined;
  More: undefined;
};
