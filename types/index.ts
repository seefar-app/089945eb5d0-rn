export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'warehouse_staff';
  warehouseId: string;
  avatar: string;
  phone: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  warehouseLocation: string;
  qrCode: string;
  lastUpdated: Date;
  category: string;
  minStock: number;
  image: string;
}

export interface Transaction {
  id: string;
  productId: string;
  product?: Product;
  quantityScanned: number;
  responsibleUserId: string;
  responsibleUser?: User;
  timestamp: Date;
  warehouseId: string;
  status: 'pending' | 'completed' | 'cancelled' | 'verified';
  notes: string;
  type: 'in' | 'out';
}

export interface InvoiceItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  createdBy: string;
  createdByUser?: User;
  responsibleUserId: string;
  responsibleUser?: User;
  items: InvoiceItem[];
  totalAmount: number;
  createdDate: Date;
  dueDate: Date;
  status: 'draft' | 'generated' | 'sent' | 'paid' | 'archived';
  emailSent: boolean;
  customerName?: string;
  customerEmail?: string;
  notes?: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  managerId: string;
  address: string;
}

export interface ScanResult {
  productId: string;
  product: Product;
  scannedAt: Date;
  quantity: number;
}

export type ProductStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface DashboardStats {
  totalProducts: number;
  lowStockItems: number;
  pendingInvoices: number;
  todayTransactions: number;
  totalValue: number;
}