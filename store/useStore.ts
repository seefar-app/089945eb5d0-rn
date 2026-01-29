import { create } from 'zustand';
import { Product, Transaction, Invoice, InvoiceItem, User, DashboardStats, ScanResult } from '@/types';

interface StoreState {
  // Products
  products: Product[];
  selectedProduct: Product | null;
  
  // Transactions
  transactions: Transaction[];
  pendingTransactions: Transaction[];
  
  // Invoices
  invoices: Invoice[];
  currentInvoice: Invoice | null;
  
  // Scan session
  scanSession: ScanResult[];
  selectedResponsible: User | null;
  
  // Staff
  staffMembers: User[];
  
  // Dashboard
  dashboardStats: DashboardStats;
  
  // Loading states
  isLoading: boolean;
  
  // Actions
  setSelectedProduct: (product: Product | null) => void;
  addToScanSession: (result: ScanResult) => void;
  updateScanQuantity: (productId: string, quantity: number) => void;
  removeFromScanSession: (productId: string) => void;
  clearScanSession: () => void;
  setSelectedResponsible: (user: User | null) => void;
  createInvoice: (responsibleId: string, notes?: string) => Invoice;
  updateInvoiceStatus: (id: string, status: Invoice['status']) => void;
  sendInvoiceEmail: (id: string) => Promise<boolean>;
  getProductByQR: (qrCode: string) => Product | undefined;
  getInvoiceById: (id: string) => Invoice | undefined;
  getTransactionById: (id: string) => Transaction | undefined;
  refreshDashboard: () => void;
}

const mockProducts: Product[] = [
  {
    id: 'p1',
    sku: 'WH-001',
    name: 'Industrial Pallet',
    description: 'Heavy-duty wooden pallet for warehouse storage',
    price: 45.00,
    quantity: 250,
    warehouseLocation: 'A-01-001',
    qrCode: 'QR-WH-001',
    lastUpdated: new Date(),
    category: 'Storage',
    minStock: 50,
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400',
  },
  {
    id: 'p2',
    sku: 'WH-002',
    name: 'Steel Shelving Unit',
    description: 'Adjustable 5-tier steel shelving for heavy loads',
    price: 189.99,
    quantity: 45,
    warehouseLocation: 'B-02-015',
    qrCode: 'QR-WH-002',
    lastUpdated: new Date(),
    category: 'Equipment',
    minStock: 20,
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400',
  },
  {
    id: 'p3',
    sku: 'WH-003',
    name: 'Packing Tape Roll',
    description: 'Industrial strength packing tape, 100m roll',
    price: 8.50,
    quantity: 12,
    warehouseLocation: 'C-03-042',
    qrCode: 'QR-WH-003',
    lastUpdated: new Date(),
    category: 'Supplies',
    minStock: 100,
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400',
  },
  {
    id: 'p4',
    sku: 'WH-004',
    name: 'Forklift Battery',
    description: '48V industrial forklift battery pack',
    price: 2450.00,
    quantity: 8,
    warehouseLocation: 'D-01-003',
    qrCode: 'QR-WH-004',
    lastUpdated: new Date(),
    category: 'Equipment',
    minStock: 5,
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400',
  },
  {
    id: 'p5',
    sku: 'WH-005',
    name: 'Safety Helmet',
    description: 'OSHA compliant hard hat with adjustable strap',
    price: 24.99,
    quantity: 156,
    warehouseLocation: 'E-02-008',
    qrCode: 'QR-WH-005',
    lastUpdated: new Date(),
    category: 'Safety',
    minStock: 30,
    image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400',
  },
  {
    id: 'p6',
    sku: 'WH-006',
    name: 'Cargo Straps Set',
    description: 'Ratchet tie-down straps, 4-pack',
    price: 35.00,
    quantity: 3,
    warehouseLocation: 'A-03-022',
    qrCode: 'QR-WH-006',
    lastUpdated: new Date(),
    category: 'Supplies',
    minStock: 25,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
  },
];

const mockStaff: User[] = [
  {
    id: '1',
    email: 'ahmed@warehouse.com',
    name: 'Ahmed Benali',
    role: 'admin',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    phone: '+212 600 123 456',
    isActive: true,
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    email: 'sara@warehouse.com',
    name: 'Sara Mansouri',
    role: 'manager',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    phone: '+212 600 789 012',
    isActive: true,
    createdAt: new Date('2024-02-20'),
  },
  {
    id: '3',
    email: 'youssef@warehouse.com',
    name: 'Youssef Alami',
    role: 'warehouse_staff',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
    phone: '+212 600 345 678',
    isActive: true,
    createdAt: new Date('2024-03-10'),
  },
  {
    id: '4',
    email: 'fatima@warehouse.com',
    name: 'Fatima Zahra',
    role: 'warehouse_staff',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    phone: '+212 600 901 234',
    isActive: true,
    createdAt: new Date('2024-04-05'),
  },
];

const mockTransactions: Transaction[] = [
  {
    id: 't1',
    productId: 'p1',
    product: mockProducts[0],
    quantityScanned: 25,
    responsibleUserId: '3',
    responsibleUser: mockStaff[2],
    timestamp: new Date(Date.now() - 3600000),
    warehouseId: 'wh-1',
    status: 'completed',
    notes: 'Regular inventory check',
    type: 'out',
  },
  {
    id: 't2',
    productId: 'p3',
    product: mockProducts[2],
    quantityScanned: 50,
    responsibleUserId: '2',
    responsibleUser: mockStaff[1],
    timestamp: new Date(Date.now() - 7200000),
    warehouseId: 'wh-1',
    status: 'completed',
    notes: 'Restocking supplies',
    type: 'in',
  },
  {
    id: 't3',
    productId: 'p5',
    product: mockProducts[4],
    quantityScanned: 10,
    responsibleUserId: '4',
    responsibleUser: mockStaff[3],
    timestamp: new Date(Date.now() - 86400000),
    warehouseId: 'wh-1',
    status: 'verified',
    notes: 'Safety equipment distribution',
    type: 'out',
  },
];

const mockInvoices: Invoice[] = [
  {
    id: 'inv1',
    invoiceNumber: 'INV-2024-001',
    createdBy: '1',
    createdByUser: mockStaff[0],
    responsibleUserId: '2',
    responsibleUser: mockStaff[1],
    items: [
      { id: 'ii1', productId: 'p1', product: mockProducts[0], quantity: 20, unitPrice: 45.00, lineTotal: 900.00 },
      { id: 'ii2', productId: 'p5', product: mockProducts[4], quantity: 15, unitPrice: 24.99, lineTotal: 374.85 },
    ],
    totalAmount: 1274.85,
    createdDate: new Date(Date.now() - 172800000),
    dueDate: new Date(Date.now() + 604800000),
    status: 'sent',
    emailSent: true,
    customerName: 'Atlas Industries',
    customerEmail: 'orders@atlasindustries.com',
  },
  {
    id: 'inv2',
    invoiceNumber: 'INV-2024-002',
    createdBy: '2',
    createdByUser: mockStaff[1],
    responsibleUserId: '3',
    responsibleUser: mockStaff[2],
    items: [
      { id: 'ii3', productId: 'p2', product: mockProducts[1], quantity: 5, unitPrice: 189.99, lineTotal: 949.95 },
    ],
    totalAmount: 949.95,
    createdDate: new Date(Date.now() - 86400000),
    dueDate: new Date(Date.now() + 1209600000),
    status: 'generated',
    emailSent: false,
    customerName: 'Sahara Logistics',
  },
  {
    id: 'inv3',
    invoiceNumber: 'INV-2024-003',
    createdBy: '1',
    createdByUser: mockStaff[0],
    responsibleUserId: '4',
    responsibleUser: mockStaff[3],
    items: [
      { id: 'ii4', productId: 'p6', product: mockProducts[5], quantity: 10, unitPrice: 35.00, lineTotal: 350.00 },
      { id: 'ii5', productId: 'p3', product: mockProducts[2], quantity: 100, unitPrice: 8.50, lineTotal: 850.00 },
    ],
    totalAmount: 1200.00,
    createdDate: new Date(),
    dueDate: new Date(Date.now() + 1814400000),
    status: 'draft',
    emailSent: false,
  },
];

export const useStore = create<StoreState>((set, get) => ({
  products: mockProducts,
  selectedProduct: null,
  transactions: mockTransactions,
  pendingTransactions: [],
  invoices: mockInvoices,
  currentInvoice: null,
  scanSession: [],
  selectedResponsible: null,
  staffMembers: mockStaff,
  isLoading: false,
  
  dashboardStats: {
    totalProducts: mockProducts.length,
    lowStockItems: mockProducts.filter(p => p.quantity <= p.minStock).length,
    pendingInvoices: mockInvoices.filter(i => i.status === 'draft' || i.status === 'generated').length,
    todayTransactions: mockTransactions.filter(t => {
      const today = new Date();
      return t.timestamp.toDateString() === today.toDateString();
    }).length,
    totalValue: mockProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0),
  },

  setSelectedProduct: (product) => set({ selectedProduct: product }),

  addToScanSession: (result) => {
    const { scanSession } = get();
    const existing = scanSession.find(s => s.productId === result.productId);
    
    if (existing) {
      set({
        scanSession: scanSession.map(s =>
          s.productId === result.productId
            ? { ...s, quantity: s.quantity + result.quantity }
            : s
        ),
      });
    } else {
      set({ scanSession: [...scanSession, result] });
    }
  },

  updateScanQuantity: (productId, quantity) => {
    set({
      scanSession: get().scanSession.map(s =>
        s.productId === productId ? { ...s, quantity } : s
      ),
    });
  },

  removeFromScanSession: (productId) => {
    set({
      scanSession: get().scanSession.filter(s => s.productId !== productId),
    });
  },

  clearScanSession: () => set({ scanSession: [], selectedResponsible: null }),

  setSelectedResponsible: (user) => set({ selectedResponsible: user }),

  createInvoice: (responsibleId, notes) => {
    const { scanSession, invoices, staffMembers } = get();
    const responsible = staffMembers.find(s => s.id === responsibleId);
    
    const items: InvoiceItem[] = scanSession.map((scan, index) => ({
      id: `ii-${Date.now()}-${index}`,
      productId: scan.productId,
      product: scan.product,
      quantity: scan.quantity,
      unitPrice: scan.product.price,
      lineTotal: scan.quantity * scan.product.price,
    }));

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2024-${String(invoices.length + 1).padStart(3, '0')}`,
      createdBy: '1',
      responsibleUserId: responsibleId,
      responsibleUser: responsible,
      items,
      totalAmount: items.reduce((sum, item) => sum + item.lineTotal, 0),
      createdDate: new Date(),
      dueDate: new Date(Date.now() + 1209600000),
      status: 'draft',
      emailSent: false,
      notes,
    };

    set({
      invoices: [newInvoice, ...invoices],
      currentInvoice: newInvoice,
      scanSession: [],
      selectedResponsible: null,
    });

    return newInvoice;
  },

  updateInvoiceStatus: (id, status) => {
    set({
      invoices: get().invoices.map(inv =>
        inv.id === id ? { ...inv, status } : inv
      ),
    });
  },

  sendInvoiceEmail: async (id) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    set({
      invoices: get().invoices.map(inv =>
        inv.id === id ? { ...inv, status: 'sent', emailSent: true } : inv
      ),
      isLoading: false,
    });
    
    return true;
  },

  getProductByQR: (qrCode) => {
    return get().products.find(p => p.qrCode === qrCode || p.sku === qrCode);
  },

  getInvoiceById: (id) => get().invoices.find(inv => inv.id === id),

  getTransactionById: (id) => get().transactions.find(t => t.id === id),

  refreshDashboard: () => {
    const { products, invoices, transactions } = get();
    const today = new Date();
    
    set({
      dashboardStats: {
        totalProducts: products.length,
        lowStockItems: products.filter(p => p.quantity <= p.minStock).length,
        pendingInvoices: invoices.filter(i => i.status === 'draft' || i.status === 'generated').length,
        todayTransactions: transactions.filter(t => t.timestamp.toDateString() === today.toDateString()).length,
        totalValue: products.reduce((sum, p) => sum + (p.price * p.quantity), 0),
      },
    });
  },
}));