import type {
  CartItem,
  CategoryItem,
  CustomerReview,
  OrderRecord,
  Product,
  UserAccount,
} from '../types/store';

export interface CatalogResponse {
  categories: CategoryItem[];
  products: Product[];
  reviews: CustomerReview[];
  faqs: Array<{ q: string; a: string }>;
  promoCodes: Record<string, { discountPercent: number; label: string }>;
}

export async function fetchCatalog(): Promise<CatalogResponse> {
  return requestJson<CatalogResponse>('/api/catalog');
}

const AUTH_TOKEN_STORAGE_KEY = 'bb_auth_token_v1';

function readStoredAuthToken(): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

let inMemoryAuthToken: string | null = readStoredAuthToken();
let inMemoryAdminToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
  try {
    if (typeof window !== 'undefined') {
      if (token) {
        window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
      } else {
        window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

export function setAdminToken(token: string | null): void {
  inMemoryAdminToken = token;
}

export function getAdminToken(): string | null {
  return inMemoryAdminToken;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const tokenToUse = url.startsWith('/api/admin') ? inMemoryAdminToken : inMemoryAuthToken;
  if (tokenToUse && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${tokenToUse}`);
  }

  const response = await fetch(url, { ...options, headers });
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : 'Request failed. Please try again.';
    throw new Error(errorMsg);
  }

  return payload as T;
}

export interface AuthSessionResponse {
  token: string;
  user: UserAccount;
  cart: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  isOwner?: boolean;
  adminToken?: string;
}

export async function signupAccount(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  cart: CartItem[];
  wishlist: string[];
}): Promise<AuthSessionResponse> {
  return requestJson<AuthSessionResponse>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginAccount(input: {
  email: string;
  password: string;
}): Promise<AuthSessionResponse> {
  return requestJson<AuthSessionResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchAccountSession(): Promise<Omit<AuthSessionResponse, 'token'>> {
  return requestJson<Omit<AuthSessionResponse, 'token'>>('/api/account');
}

export async function saveAccountState(state: {
  cart: CartItem[];
  wishlist: string[];
}): Promise<{ cart: CartItem[]; wishlist: string[] }> {
  return requestJson<{ cart: CartItem[]; wishlist: string[] }>('/api/account/state', {
    method: 'PUT',
    body: JSON.stringify(state),
  });
}

export async function placeOrderRequest(input: {
  items: CartItem[];
  promoCode?: string | null;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pinCode: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
}): Promise<{ order: OrderRecord }> {
  return requestJson<{ order: OrderRecord }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function requestOrderReturn(
  orderId: string,
  input: {
    reason: string;
    comments?: string;
    returnedItems: string[];
  },
): Promise<{ order: OrderRecord }> {
  return requestJson<{ order: OrderRecord }>(
    `/api/orders/${encodeURIComponent(orderId)}/return`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
}

export async function cancelOrderItems(
  orderId: string,
  input: {
    reason: string;
    cancelledItems: string[];
  },
): Promise<{ order: OrderRecord }> {
  return requestJson<{ order: OrderRecord }>(
    `/api/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function subscribeNewsletter(email: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

// ==========================================
// Owner & Admin Portal Client APIs
// ==========================================

export interface AdminMetrics {
  totalRevenue: number;
  totalOrders: number;
  activeOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  returnedOrders: number;
  totalCustomers: number;
  totalProducts: number;
  totalSubscribers: number;
  totalMessages: number;
  averageOrderValue: number;
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface AdminSubscriber {
  email: string;
  createdAt: string;
}

export async function adminLogin(passcode: string): Promise<{ token: string; role: string }> {
  const res = await requestJson<{ token: string; role: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  setAdminToken(res.token);
  return res;
}

export async function fetchAdminMetrics(): Promise<AdminMetrics> {
  return requestJson<AdminMetrics>('/api/admin/metrics');
}

export async function fetchAdminOrders(): Promise<{ orders: OrderRecord[] }> {
  return requestJson<{ orders: OrderRecord[] }>('/api/admin/orders');
}

export async function updateAdminOrderStatus(
  orderId: string,
  payload: {
    status: string;
    trackingStep?: 1 | 2 | 3 | 4;
    trackingNumber?: string;
    estimatedDelivery?: string;
  },
): Promise<{ order: OrderRecord }> {
  return requestJson<{ order: OrderRecord }>(
    `/api/admin/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export async function updateAdminOrderReturn(
  orderId: string,
  returnStatus: string,
): Promise<{ order: OrderRecord }> {
  return requestJson<{ order: OrderRecord }>(
    `/api/admin/orders/${encodeURIComponent(orderId)}/return`,
    {
      method: 'PATCH',
      body: JSON.stringify({ returnStatus }),
    },
  );
}

export async function fetchAdminProducts(): Promise<{
  products: Product[];
  categories: CategoryItem[];
}> {
  return requestJson<{ products: Product[]; categories: CategoryItem[] }>('/api/admin/products');
}

export async function createAdminProduct(payload: Partial<Product>): Promise<{ product: Product }> {
  return requestJson<{ product: Product }>('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(
  id: string,
  payload: Partial<Product>,
): Promise<{ product: Product }> {
  return requestJson<{ product: Product }>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProduct(id: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminMessages(): Promise<{ messages: AdminMessage[] }> {
  return requestJson<{ messages: AdminMessage[] }>('/api/admin/messages');
}

export async function deleteAdminMessage(id: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminSubscribers(): Promise<{ subscribers: AdminSubscriber[] }> {
  return requestJson<{ subscribers: AdminSubscriber[] }>('/api/admin/subscribers');
}

