// ─── Auth & Users ─────────────────────────────────────────────────────────────
export type Role = 'admin' | 'retailer' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  avatar?: string;
  isApproved: boolean;
  isActive: boolean;
  creditLimit?: number;
  creditUsed?: number;
  creditAvailable?: number;
  retailerDetails?: {
    businessName?: string;
    gstNumber?: string;
    city?: string;
    state?: string;
    address?: string;
  };
  addresses?: Address[];
  createdAt: string;
}

export interface Address {
  _id?: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: Role;
  phone?: string;
  retailerDetails?: User['retailerDetails'];
}

// ─── Category ─────────────────────────────────────────────────────────────────
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  displayOrder: number;
  isActive: boolean;
}

// ─── Product ──────────────────────────────────────────────────────────────────
export interface ProductPrices {
  retail: number;
  wholesale: number;
  special?: number;
  combo?: number;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  sku: string;
  category: Category | string;
  prices: ProductPrices;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  thumbnail?: string;
  tags?: string[];
  isActive: boolean;
  isFeatured: boolean;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  discountPercent: number;
  soldCount: number;
  createdAt: string;
}

// ─── Combo ────────────────────────────────────────────────────────────────────
export interface ComboItem {
  product: Product;
  quantity: number;
  isRemovable: boolean;
  isRequired: boolean;
}

export interface Combo {
  _id: string;
  name: string;
  description?: string;
  eventType: 'regular' | 'festive' | 'seasonal' | 'clearance' | 'exclusive';
  banner?: string;
  thumbnail?: string;
  items: ComboItem[];
  pricing: {
    basePrice: number;
    comboPrice: number;
    savingsAmount: number;
    savingsPercent: number;
  };
  allowCustomization: boolean;
  minItems: number;
  analytics: {
    views: number;
    addedToCart: number;
    sold: number;
    revenue: number;
  };
  validFrom?: string;
  validUntil?: string;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export type OrderStatus =
  | 'pending' | 'confirmed' | 'processing' | 'packed'
  | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'credit';
export type PaymentMethod = 'cod' | 'online' | 'credit' | 'upi';

export interface OrderItem {
  product?: Product;
  combo?: Combo;
  name: string;
  sku?: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isComboItem: boolean;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: User;
  retailer?: User;
  items: OrderItem[];
  pricing: {
    subtotal: number;
    discount: number;
    tax: number;
    deliveryCharge: number;
    total: number;
  };
  status: OrderStatus;
  statusHistory: { status: OrderStatus; timestamp: string; note?: string }[];
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shippingAddress: Address & { name: string; phone: string };
  couponCode?: string;
  notes?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  createdAt: string;
}

// ─── API Responses ────────────────────────────────────────────────────────────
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

export interface DashboardStats {
  revenue: { total: number; thisMonth: number; growth: number };
  orders: { total: number; thisMonth: number };
  products: { active: number; lowStock: number };
  retailers: { total: number; pending: number };
  recentOrders: Order[];
  monthlySales: { _id: { month: number }; revenue: number; orders: number }[];
}

// ─── Cart ─────────────────────────────────────────────────────────────────────
export interface CartItem {
  product?: Product;
  combo?: Combo;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isComboItem: boolean;
}
