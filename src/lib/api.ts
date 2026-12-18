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

let inMemoryAuthToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryAuthToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryAuthToken}`);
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
