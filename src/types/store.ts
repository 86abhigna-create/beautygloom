export type CategoryId =
  | 'skincare'
  | 'haircare'
  | 'makeup'
  | 'bodycare'
  | 'essentials';

export interface CategoryItem {
  id: CategoryId;
  name: string;
  countLabel: string;
  image: string;
  alt: string;
  description: string;
}

export interface ProductVariant {
  label: string;
  price: number;
  originalPrice?: number;
  swatchHex?: string;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  shortName: string;
  category: CategoryId;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  alt: string;
  badge?: 'Best Seller' | 'New Arrival' | 'Curated Set';
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  shortDescription: string;
  fullDescription: string;
  keyActives: { name: string; percentage: string; benefit: string }[];
  skinTypes: string[];
  howToUse: string;
  variants: ProductVariant[];
}

export interface CartItem {
  productId: string;
  variantLabel: string;
  quantity: number;
}

export interface CustomerReview {
  id: string;
  author: string;
  location: string;
  rating: string;
  quote: string;
  purchasedItem: string;
  productId: string;
}

export interface OrderReturnInfo {
  requestedAt: string;
  reason: string;
  comments?: string;
  returnedItems: string[];
  status: 'Return Requested' | 'Pickup Scheduled' | 'Approved' | 'Refund Completed' | 'Declined';
  refundAmount: number;
}

export interface OrderCancelInfo {
  cancelledAt: string;
  reason: string;
  cancelledItems: string[];
  refundAmount: number;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  items: {
    name: string;
    variantLabel: string;
    quantity: number;
    price: number;
    image: string;
  }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  customerName: string;
  phone: string;
  address: string;
  pinCode: string;
  city: string;
  status: string;
  trackingNumber?: string;
  trackingStep?: 1 | 2 | 3 | 4;
  estimatedDelivery?: string;
  returnInfo?: OrderReturnInfo;
  cancelInfo?: OrderCancelInfo;
}

export interface UserAccount {
  name: string;
  email: string;
  phone?: string;
}

export type InfoModalTopic =
  | 'faqs'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'shipping'
  | 'returns'
  | null;
