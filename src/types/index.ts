export type Language = 'en' | 'bn';

export type UserRole = 'customer' | 'seller' | 'admin';

export type StoreStatus = 'active' | 'pending' | 'suspended' | 'rejected';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type DeliveryMethodId =
  | 'dhaka_standard'
  | 'dhaka_express'
  | 'outside_dhaka'
  | 'store_pickup';

export type PaymentMethodId = 'cod' | 'bkash' | 'nagad' | 'card';

export type MarketplaceTab = 'home' | 'stores' | 'orders' | 'wishlist';

export type SellerTab =
  | 'overview'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'analytics'
  | 'profile';

export type AdminTab =
  | 'overview'
  | 'stores'
  | 'orders'
  | 'products'
  | 'users'
  | 'cms'
  | 'commissions'
  | 'activity';

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
}

export interface Store {
  id: string;
  slug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  category: string;
  ownerName: string;
  email: string;
  phone: string;
  address: LocalizedText;
  city: string;
  deliveryEstimate: LocalizedText;
  accentColor: string;
  heroImage: string;
  status: StoreStatus;
  rating: number;
  joinedDate: string;
}

export interface ProductVariant {
  label: LocalizedText;
  options: string[];
}

export interface Product {
  id: string;
  storeId: string;
  categoryId: string;
  sku: string;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  compareAtPrice?: number;
  stock: number;
  lowStockThreshold: number;
  images: string[];
  featured: boolean;
  rating: number;
  reviewCount: number;
  variant?: ProductVariant;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified: boolean;
}

export interface CartItem {
  productId: string;
  storeId: string;
  quantity: number;
  selectedOption?: string;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  division: string;
  area: string;
  street: string;
  note?: string;
}

export interface OrderItem {
  productId: string;
  productName: LocalizedText;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  selectedOption?: string;
}

export interface Order {
  id: string;
  parentOrderGroupId: string;
  storeId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: DeliveryAddress;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  commissionAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaLabel: LocalizedText;
  targetCategoryId?: string;
  image: string;
  active: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  city: string;
  ordersCount: number;
  status: 'active' | 'suspended';
  joinedDate: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: UserRole;
  action: LocalizedText;
  timestamp: string;
  storeId?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}
