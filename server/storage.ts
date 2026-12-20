import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  createHmac,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  CATEGORIES as DEFAULT_CATEGORIES,
  CUSTOMER_REVIEWS as DEFAULT_REVIEWS,
  FAQS as DEFAULT_FAQS,
  PRODUCTS as DEFAULT_PRODUCTS,
  PROMO_CODES as DEFAULT_PROMO_CODES,
} from '../src/data/catalog.ts';
import type {
  CartItem,
  CategoryId,
  CategoryItem,
  CustomerReview,
  OrderCancelInfo,
  OrderRecord,
  OrderReturnInfo,
  Product,
  UserAccount,
} from '../src/types/store.ts';

export interface FaqItem {
  q: string;
  a: string;
}

export interface PromoCodeMeta {
  discountPercent: number;
  label: string;
}

export interface CatalogPayload {
  categories: CategoryItem[];
  products: Product[];
  reviews: CustomerReview[];
  faqs: FaqItem[];
  promoCodes: Record<string, PromoCodeMeta>;
}

const scrypt = promisify(scryptCallback);

export interface StoredUserRecord {
  id: string;
  email: string;
  name: string;
  phone?: string;
  passwordHash: string;
  createdAt: string;
}

export interface StoredOrderRecord extends OrderRecord {
  userId?: string | null;
  customerEmail?: string | null;
  createdAtIso: string;
}

export interface UserStatePayload {
  cart: CartItem[];
  wishlist: string[];
}

export interface ContactSubmission {
  name: string;
  email: string;
  message: string;
}

interface LocalStoreData {
  users: StoredUserRecord[];
  userStates: Record<string, UserStatePayload>;
  orders: StoredOrderRecord[];
  contactMessages: Array<ContactSubmission & { id: string; createdAt: string }>;
  newsletterSubscribers: Array<{ email: string; createdAt: string }>;
  customProducts?: Product[];
  deletedProductIds?: string[];
}

const LOCAL_STORE_DIR = path.resolve(process.cwd(), '.data');
const LOCAL_STORE_FILE = path.join(LOCAL_STORE_DIR, 'store.json');

let supabaseClient: SupabaseClient | null = null;
let ephemeralSessionSecret: Buffer | null = null;

function getSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) {
    return Buffer.from(configured, 'utf8');
  }
  const seed =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.APPLET_ID?.trim();
  if (seed) {
    return createHmac('sha256', 'beauty-bloom-session-v1').update(seed).digest();
  }
  if (!ephemeralSessionSecret) {
    ephemeralSessionSecret = randomBytes(32);
  }
  return ephemeralSessionSecret;
}

let loggedSupabaseWarning = false;

function normalizeSupabaseUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim().replace(/^['"]|['"]$/g, '');
  if (!trimmed || /^(my_|your_|placeholder|https?:\/\/example)/i.test(trimmed)) {
    return null;
  }

  const dashboardMatch = trimmed.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
  if (dashboardMatch?.[1]) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }

  const dbHostMatch = trimmed.match(/db\.([a-z0-9]+)\.supabase\.co/i);
  if (dbHostMatch?.[1]) {
    return `https://${dbHostMatch[1]}.supabase.co`;
  }

  let candidate = trimmed;
  if (/^[a-z0-9]{10,40}$/i.test(candidate)) {
    candidate = `https://${candidate}.supabase.co`;
  } else if (!/^https?:\/\//i.test(candidate) && candidate.includes('.')) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (/^[a-z0-9-]+\.supabase$/i.test(parsed.hostname)) {
      return `${parsed.protocol}//${parsed.hostname}.co`;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function getSupabase(): SupabaseClient | null {
  const rawUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();

  const candidates = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SECRET_KEY,
    process.env.SUPABASE_KEY,
    process.env.SUPABASE_ANON_KEY,
  ]
    .map((k) => (k ? k.trim().replace(/^['"]|['"]$/g, '') : ''))
    .filter((k): k is string => Boolean(k) && !/^(my_|your_|placeholder)/i.test(k));

  // Prefer service_role or secret key (sb_secret_ or eyJ) over publishable key
  const rawKey =
    candidates.find((k) => k.startsWith('sb_secret_') || k.startsWith('eyJ')) ||
    candidates[0] ||
    '';

  if (!rawUrl || !rawKey) {
    return null;
  }

  const validUrl = normalizeSupabaseUrl(rawUrl);
  if (!validUrl) {
    if (!loggedSupabaseWarning) {
      loggedSupabaseWarning = true;
      console.warn('Supabase URL secret is not a valid project URL; using local server storage.');
    }
    return null;
  }

  if (!supabaseClient) {
    try {
      supabaseClient = createClient(validUrl, rawKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
    } catch {
      return null;
    }
  }
  return supabaseClient;
}

function getConfiguredSupabaseKeyRole(): 'secret' | 'service_role' | 'publishable' | 'anon' | 'unknown' | 'none' {
  const candidates = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SECRET_KEY,
    process.env.SUPABASE_KEY,
    process.env.SUPABASE_ANON_KEY,
  ]
    .map((k) => (k ? k.trim().replace(/^['"]|['"]$/g, '') : ''))
    .filter((k): k is string => Boolean(k) && !/^(my_|your_|placeholder)/i.test(k));

  const rawKey =
    candidates.find((k) => k.startsWith('sb_secret_') || k.startsWith('eyJ')) ||
    candidates[0] ||
    '';

  if (!rawKey) return 'none';
  if (rawKey.startsWith('sb_secret_')) return 'secret';
  if (rawKey.startsWith('sb_publishable_')) return 'publishable';
  if (rawKey.startsWith('eyJ')) {
    try {
      const parts = rawKey.split('.');
      if (parts.length >= 2) {
        const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
          role?: unknown;
        };
        if (claims.role === 'service_role') return 'service_role';
        if (claims.role === 'anon') return 'anon';
      }
    } catch {
      return 'unknown';
    }
  }
  return 'unknown';
}

export async function checkStorageStatus(): Promise<{
  storage: 'supabase' | 'local';
  tablesReady: boolean;
  keyRole?: string;
  configuredHost?: string;
  categoriesCount?: number;
  productsCount?: number;
  usersCount?: number;
  validHashUsers?: number;
  authUsersCount?: number;
  ordersCount?: number;
  messagesCount?: number;
  subscribersCount?: number;
  warning?: string;
  error?: string;
  errorCause?: string;
}> {
  const sb = getSupabase();
  if (!sb) {
    return { storage: 'local', tablesReady: false };
  }
  const rawUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const normalizedUrl = normalizeSupabaseUrl(rawUrl);
  const configuredHost = normalizedUrl ? new URL(normalizedUrl).hostname : undefined;
  const keyRole = getConfiguredSupabaseKeyRole();
  try {
    const [prodRes, catRes, userRes, orderRes, msgRes, subRes, authRes] = await Promise.all([
      sb.from('bb_products').select('id', { count: 'exact', head: true }),
      sb.from('bb_categories').select('id', { count: 'exact', head: true }),
      sb.from('bb_users').select('id, password_hash', { count: 'exact' }),
      sb.from('bb_orders').select('id', { count: 'exact', head: true }),
      sb.from('bb_contact_messages').select('id', { count: 'exact', head: true }),
      sb.from('bb_newsletter_subscribers').select('id', { count: 'exact', head: true }),
      sb.auth.admin.listUsers({ perPage: 10 }).catch(() => ({ data: { users: [] } })),
    ]);
    if (prodRes.error || catRes.error) {
      const errObj = prodRes.error || catRes.error;
      return {
        storage: 'supabase',
        tablesReady: false,
        keyRole,
        configuredHost,
        error: errObj?.message,
        errorCause: errObj?.details || errObj?.hint || undefined,
      };
    }
    const validHashUsers = (userRes.data ?? []).filter(
      (r) => typeof r.password_hash === 'string' && r.password_hash.includes(':'),
    ).length;
    const isPublicKey = keyRole === 'publishable' || keyRole === 'anon';
    return {
      storage: 'supabase',
      tablesReady: true,
      keyRole,
      configuredHost,
      categoriesCount: catRes.count ?? 0,
      productsCount: prodRes.count ?? 0,
      usersCount: userRes.count ?? 0,
      validHashUsers,
      authUsersCount: authRes?.data?.users?.length ?? 0,
      ordersCount: orderRes.count ?? 0,
      messagesCount: msgRes.count ?? 0,
      subscribersCount: subRes.count ?? 0,
      warning: isPublicKey
        ? 'Configured Supabase key is a publishable/anon key. Replace SUPABASE_SERVICE_ROLE_KEY in Secrets with your Supabase Secret key (sb_secret_... or service_role) so server writes bypass RLS.'
        : undefined,
    };
  } catch (err) {
    const cause =
      err instanceof Error && 'cause' in err && err.cause && typeof err.cause === 'object'
        ? JSON.stringify(err.cause)
        : undefined;
    return {
      storage: 'supabase',
      tablesReady: false,
      keyRole,
      configuredHost,
      error: err instanceof Error ? err.message : 'Connection failed',
      errorCause: cause,
    };
  }
}

let localStoreSynced = false;

export async function syncLocalStoreToSupabase(): Promise<void> {
  if (localStoreSynced) return;
  const sb = getSupabase();
  if (!sb) return;

  const seeded = await ensureCatalogSeeded(sb);
  if (!seeded) return;

  const store = await readLocalStore();
  const hasData =
    store.users.length > 0 ||
    store.orders.length > 0 ||
    store.contactMessages.length > 0 ||
    store.newsletterSubscribers.length > 0;

  if (!hasData) {
    localStoreSynced = true;
    return;
  }

  try {
    const userIdMap = new Map<string, string>();
    for (const u of store.users) {
      const email = u.email.trim().toLowerCase();
      const { data: existing } = await sb
        .from('bb_users')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (existing?.id) {
        userIdMap.set(u.id, existing.id);
      } else {
        const { data: inserted, error: userErr } = await sb
          .from('bb_users')
          .insert({
            id: u.id,
            email,
            name: u.name,
            phone: u.phone || null,
            password_hash: u.passwordHash,
            created_at: u.createdAt,
          })
          .select('id')
          .single();
        if (userErr) {
          console.warn('Local-to-Supabase user sync skipped:', userErr.message);
          return;
        }
        userIdMap.set(u.id, inserted.id);
      }

      const mappedId = userIdMap.get(u.id);
      const localState = store.userStates[u.id];
      if (mappedId && localState) {
        await sb.from('bb_user_states').upsert(
          {
            user_id: mappedId,
            cart: localState.cart,
            wishlist: localState.wishlist,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' },
        );
      }
    }

    for (const o of store.orders) {
      const mappedUserId = o.userId ? (userIdMap.get(o.userId) ?? o.userId) : null;
      const { error: orderErr } = await sb.from('bb_orders').upsert(
        {
          order_id: o.orderId,
          user_id: mappedUserId,
          customer_email: o.customerEmail ?? null,
          customer_name: o.customerName,
          phone: o.phone,
          address: o.address,
          city: o.city,
          pin_code: o.pinCode,
          payment_method: o.paymentMethod,
          items: o.items,
          subtotal: o.subtotal,
          discount: o.discount,
          shipping: o.shipping,
          total: o.total,
          status: o.status,
          tracking_number: o.trackingNumber ?? `TRK-${o.orderId}`,
          tracking_step: o.trackingStep ?? 2,
          estimated_delivery: o.estimatedDelivery ?? '',
          return_info: o.returnInfo ?? null,
          cancel_info: o.cancelInfo ?? null,
          created_at_label: o.createdAt,
          created_at: o.createdAtIso || new Date().toISOString(),
        },
        { onConflict: 'order_id' },
      );
      if (orderErr) {
        console.warn('Local-to-Supabase order sync skipped:', orderErr.message);
        return;
      }
    }

    for (const m of store.contactMessages) {
      const { error: msgErr } = await sb.from('bb_contact_messages').upsert(
        {
          id: m.id,
          name: m.name,
          email: m.email,
          message: m.message,
          created_at: m.createdAt || new Date().toISOString(),
        },
        { onConflict: 'id' },
      );
      if (msgErr) {
        console.warn('Local-to-Supabase message sync skipped:', msgErr.message);
        return;
      }
    }

    for (const s of store.newsletterSubscribers) {
      const { error: subErr } = await sb.from('bb_newsletter_subscribers').upsert(
        {
          email: s.email.trim().toLowerCase(),
          created_at: s.createdAt || new Date().toISOString(),
        },
        { onConflict: 'email' },
      );
      if (subErr) {
        console.warn('Local-to-Supabase subscriber sync skipped:', subErr.message);
        return;
      }
    }

    await writeLocalStore({
      users: [],
      userStates: {},
      orders: [],
      contactMessages: [],
      newsletterSubscribers: [],
      customProducts: [],
      deletedProductIds: [],
    });
    localStoreSynced = true;
  } catch (err) {
    console.warn(
      'Local-to-Supabase sync deferred:',
      err instanceof Error ? err.message : 'Unknown error',
    );
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const expected = Buffer.from(expectedHex, 'hex');
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(expected, derived);
}

export function createSessionToken(user: { id: string; email: string }): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { userId: string; email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  const expectedSig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      email?: unknown;
      exp?: unknown;
    };
    if (
      typeof decoded.sub !== 'string' ||
      typeof decoded.email !== 'string' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Date.now()
    ) {
      return null;
    }
    return { userId: decoded.sub, email: decoded.email };
  } catch {
    return null;
  }
}

export function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }),
  ).toString('base64url');
  const sig = createHmac('sha256', getSessionSecret()).update(`admin:${payload}`).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return false;

  const expectedSig = createHmac('sha256', getSessionSecret()).update(`admin:${payload}`).digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: unknown;
      exp?: unknown;
    };
    return decoded.role === 'owner' && typeof decoded.exp === 'number' && decoded.exp >= Date.now();
  } catch {
    return false;
  }
}


async function readLocalStore(): Promise<LocalStoreData> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      userStates: parsed.userStates && typeof parsed.userStates === 'object' ? parsed.userStates : {},
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
        ? parsed.newsletterSubscribers
        : [],
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
      deletedProductIds: Array.isArray(parsed.deletedProductIds) ? parsed.deletedProductIds : [],
    };
  } catch {
    return {
      users: [],
      userStates: {},
      orders: [],
      contactMessages: [],
      newsletterSubscribers: [],
      customProducts: [],
      deletedProductIds: [],
    };
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(LOCAL_STORE_DIR, { recursive: true });
  await fs.writeFile(LOCAL_STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function mapSupabaseOrder(row: Record<string, unknown>): StoredOrderRecord {
  return {
    orderId: String(row.order_id),
    userId: typeof row.user_id === 'string' ? row.user_id : null,
    customerEmail: typeof row.customer_email === 'string' ? row.customer_email : null,
    createdAt: String(row.created_at_label),
    createdAtIso: String(row.created_at ?? new Date().toISOString()),
    items: Array.isArray(row.items) ? (row.items as OrderRecord['items']) : [],
    subtotal: Number(row.subtotal ?? 0),
    discount: Number(row.discount ?? 0),
    shipping: Number(row.shipping ?? 0),
    total: Number(row.total ?? 0),
    paymentMethod: (row.payment_method as OrderRecord['paymentMethod']) ?? 'UPI',
    customerName: String(row.customer_name ?? ''),
    phone: String(row.phone ?? ''),
    address: String(row.address ?? ''),
    pinCode: String(row.pin_code ?? ''),
    city: String(row.city ?? ''),
    status: String(row.status ?? ''),
    trackingNumber: String(row.tracking_number ?? ''),
    trackingStep: (Number(row.tracking_step ?? 2) as 1 | 2 | 3 | 4),
    estimatedDelivery: String(row.estimated_delivery ?? ''),
    returnInfo: (row.return_info as OrderReturnInfo | null) ?? undefined,
    cancelInfo: (row.cancel_info as OrderCancelInfo | null) ?? undefined,
  };
}

export function toPublicUser(user: StoredUserRecord): UserAccount {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
  };
}

export function toPublicOrder(order: StoredOrderRecord): OrderRecord {
  const { userId: _uid, customerEmail: _email, createdAtIso: _iso, ...publicOrder } = order;
  return publicOrder;
}

export async function findUserByEmail(email: string): Promise<StoredUserRecord | null> {
  const normalized = email.trim().toLowerCase();
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_users')
      .select('id, email, name, phone, password_hash, created_at')
      .ilike('email', normalized)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Supabase findUserByEmail error:', error);
      throw new Error('Unable to access user records. Please try again.');
    }
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      phone: data.phone ?? undefined,
      passwordHash: data.password_hash,
      createdAt: data.created_at,
    };
  }

  const store = await readLocalStore();
  return store.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(userId: string): Promise<StoredUserRecord | null> {
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_users')
      .select('id, email, name, phone, password_hash, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Supabase findUserById error:', error);
      throw new Error('Unable to verify account session. Please try again.');
    }
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      phone: data.phone ?? undefined,
      passwordHash: data.password_hash,
      createdAt: data.created_at,
    };
  }

  const store = await readLocalStore();
  return store.users.find((u) => u.id === userId) ?? null;
}

export async function createUser(input: {
  email: string;
  name: string;
  phone?: string;
  passwordHash: string;
  initialState?: UserStatePayload;
}): Promise<StoredUserRecord> {
  const normalized = input.email.trim().toLowerCase();
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_users')
      .insert({
        email: normalized,
        name: input.name.trim(),
        phone: input.phone?.trim() || null,
        password_hash: input.passwordHash,
      })
      .select('id, email, name, phone, password_hash, created_at')
      .single();

    if (error) {
      console.error('Supabase createUser error:', error);
      throw new Error('Unable to create account right now. Please try again.');
    }

    const state = input.initialState ?? { cart: [], wishlist: [] };
    const { error: stateError } = await sb.from('bb_user_states').upsert(
      {
        user_id: data.id,
        cart: state.cart,
        wishlist: state.wishlist,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    );
    if (stateError) {
      console.error('Supabase init state error:', stateError);
    }

    return {
      id: data.id,
      email: data.email,
      name: data.name,
      phone: data.phone ?? undefined,
      passwordHash: data.password_hash,
      createdAt: data.created_at,
    };
  }

  const store = await readLocalStore();
  const record: StoredUserRecord = {
    id: randomUUID(),
    email: normalized,
    name: input.name.trim(),
    phone: input.phone?.trim() || undefined,
    passwordHash: input.passwordHash,
    createdAt: new Date().toISOString(),
  };
  store.users.push(record);
  store.userStates[record.id] = input.initialState ?? { cart: [], wishlist: [] };
  await writeLocalStore(store);
  return record;
}

export async function syncCustomerToSupabaseAuth(input: {
  email: string;
  password: string;
  name: string;
  phone?: string;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  try {
    const normalizedEmail = input.email.trim().toLowerCase();
    const { data: existingList } = await sb.auth.admin.listUsers();
    const existingAuthUser = existingList?.users?.find(
      (u) => (u.email || '').toLowerCase() === normalizedEmail,
    );

    if (existingAuthUser) {
      await sb.auth.admin.updateUserById(existingAuthUser.id, {
        password: input.password,
        user_metadata: {
          name: input.name.trim(),
          phone: input.phone?.trim() || undefined,
        },
      });
    } else {
      await sb.auth.admin.createUser({
        email: normalizedEmail,
        password: input.password,
        email_confirm: true,
        user_metadata: {
          name: input.name.trim(),
          phone: input.phone?.trim() || undefined,
        },
      });
    }
  } catch (err) {
    console.warn('Sync customer to Supabase auth warning:', err instanceof Error ? err.message : err);
  }
}

export async function trySupabaseAuthPasswordSignIn(
  email: string,
  password: string,
): Promise<{ email: string; name: string; phone?: string } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  try {
    const { data, error } = await sb.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.user) return null;
    const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
    const rawName = typeof meta.name === 'string' && meta.name.trim()
      ? meta.name.trim()
      : (data.user.email ?? email).split('@')[0];
    const phone = typeof meta.phone === 'string' ? meta.phone.trim() : undefined;
    return {
      email: (data.user.email ?? email).trim().toLowerCase(),
      name: rawName,
      phone,
    };
  } catch {
    return null;
  }
}

export async function getUserState(userId: string): Promise<UserStatePayload> {
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_user_states')
      .select('cart, wishlist')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Supabase getUserState error:', error);
      throw new Error('Unable to load saved bag and wishlist.');
    }
    return {
      cart: Array.isArray(data?.cart) ? (data.cart as CartItem[]) : [],
      wishlist: Array.isArray(data?.wishlist) ? (data.wishlist as string[]) : [],
    };
  }

  const store = await readLocalStore();
  return store.userStates[userId] ?? { cart: [], wishlist: [] };
}

export async function saveUserState(userId: string, state: UserStatePayload): Promise<UserStatePayload> {
  const sb = getSupabase();

  if (sb) {
    const { error } = await sb.from('bb_user_states').upsert(
      {
        user_id: userId,
        cart: state.cart,
        wishlist: state.wishlist,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    );

    if (error) {
      console.error('Supabase saveUserState error:', error);
      throw new Error('Unable to save bag and wishlist updates.');
    }
    return state;
  }

  const store = await readLocalStore();
  store.userStates[userId] = state;
  await writeLocalStore(store);
  return state;
}

export async function getOrdersForUser(userId: string): Promise<StoredOrderRecord[]> {
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase getOrdersForUser error:', error);
      throw new Error('Unable to load order history.');
    }
    return (data ?? []).map((row) => mapSupabaseOrder(row as Record<string, unknown>));
  }

  const store = await readLocalStore();
  return store.orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
}

export async function createOrderRecord(order: StoredOrderRecord): Promise<StoredOrderRecord> {
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_orders')
      .insert({
        order_id: order.orderId,
        user_id: order.userId ?? null,
        customer_email: order.customerEmail ?? null,
        customer_name: order.customerName,
        phone: order.phone,
        address: order.address,
        city: order.city,
        pin_code: order.pinCode,
        payment_method: order.paymentMethod,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        shipping: order.shipping,
        total: order.total,
        status: order.status,
        tracking_number: order.trackingNumber ?? `TRK-${order.orderId}`,
        tracking_step: order.trackingStep ?? 2,
        estimated_delivery: order.estimatedDelivery ?? '',
        created_at_label: order.createdAt,
      })
      .select('*')
      .single();

    if (error) {
      console.error('Supabase createOrderRecord error:', error);
      throw new Error('Unable to record your order. Please try again.');
    }

    if (order.userId) {
      const currentState = await getUserState(order.userId);
      await saveUserState(order.userId, { ...currentState, cart: [] });
    }

    return mapSupabaseOrder(data as Record<string, unknown>);
  }

  const store = await readLocalStore();
  store.orders.unshift(order);
  if (order.userId) {
    const existing = store.userStates[order.userId] ?? { cart: [], wishlist: [] };
    store.userStates[order.userId] = { ...existing, cart: [] };
  }
  await writeLocalStore(store);
  return order;
}

export async function findOrderForUser(
  userId: string,
  orderId: string,
): Promise<StoredOrderRecord | null> {
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_orders')
      .select('*')
      .eq('order_id', orderId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Supabase findOrderForUser error:', error);
      throw new Error('Unable to retrieve order details.');
    }
    return data ? mapSupabaseOrder(data as Record<string, unknown>) : null;
  }

  const store = await readLocalStore();
  return store.orders.find((o) => o.orderId === orderId && o.userId === userId) ?? null;
}

export async function updateOrderReturn(
  userId: string,
  orderId: string,
  returnInfo: OrderReturnInfo,
): Promise<StoredOrderRecord | null> {
  const status = `Return Requested — ${returnInfo.status}`;
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_orders')
      .update({
        status,
        return_info: returnInfo,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Supabase updateOrderReturn error:', error);
      throw new Error('Unable to save return request.');
    }
    return data ? mapSupabaseOrder(data as Record<string, unknown>) : null;
  }

  const store = await readLocalStore();
  const target = store.orders.find((o) => o.orderId === orderId && o.userId === userId);
  if (!target) return null;
  target.status = status;
  target.returnInfo = returnInfo;
  await writeLocalStore(store);
  return target;
}

export async function updateOrderCancel(
  userId: string,
  orderId: string,
  cancelInfo: OrderCancelInfo,
): Promise<StoredOrderRecord | null> {
  const status = 'Cancelled';
  const sb = getSupabase();

  if (sb) {
    const { data, error } = await sb
      .from('bb_orders')
      .update({
        status,
        cancel_info: cancelInfo,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Supabase updateOrderCancel error:', error);
      throw new Error('Unable to cancel order items.');
    }
    return data ? mapSupabaseOrder(data as Record<string, unknown>) : null;
  }

  const store = await readLocalStore();
  const target = store.orders.find((o) => o.orderId === orderId && o.userId === userId);
  if (!target) return null;
  target.status = status;
  target.cancelInfo = cancelInfo;
  await writeLocalStore(store);
  return target;
}

export async function saveContactMessage(input: ContactSubmission): Promise<void> {
  const sb = getSupabase();

  if (sb) {
    const { error } = await sb.from('bb_contact_messages').insert({
      name: input.name,
      email: input.email,
      message: input.message,
    });
    if (error) {
      console.error('Supabase saveContactMessage error:', error);
      throw new Error('Unable to send message right now.');
    }
    return;
  }

  const store = await readLocalStore();
  store.contactMessages.unshift({
    id: randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  });
  await writeLocalStore(store);
}

export async function saveNewsletterSubscriber(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const sb = getSupabase();

  if (sb) {
    const { error } = await sb
      .from('bb_newsletter_subscribers')
      .upsert({ email: normalized }, { onConflict: 'email' });
    if (error) {
      console.error('Supabase saveNewsletterSubscriber error:', error);
      throw new Error('Unable to complete subscription right now.');
    }
    return;
  }

  const store = await readLocalStore();
  if (!store.newsletterSubscribers.some((s) => s.email === normalized)) {
    store.newsletterSubscribers.push({
      email: normalized,
      createdAt: new Date().toISOString(),
    });
    await writeLocalStore(store);
  }
}

let catalogSeedAttempted = false;

async function buildFallbackCatalog(): Promise<CatalogPayload> {
  const store = await readLocalStore();
  let products = [...DEFAULT_PRODUCTS];
  if (store.deletedProductIds?.length) {
    const deleted = new Set(store.deletedProductIds);
    products = products.filter((p) => !deleted.has(p.id));
  }
  if (store.customProducts?.length) {
    for (const custom of store.customProducts) {
      const normalizedCustom: Product = {
        ...custom,
        brand: typeof custom.brand === 'string' ? custom.brand : '',
        shortName: custom.shortName || custom.name || '',
        alt: custom.alt || custom.name || '',
        rating: typeof custom.rating === 'number' ? custom.rating : 4.9,
        reviewCount: typeof custom.reviewCount === 'number' ? custom.reviewCount : 1,
        shortDescription: custom.shortDescription || '',
        fullDescription: custom.fullDescription || '',
        howToUse: custom.howToUse || '',
        keyActives: Array.isArray(custom.keyActives) ? custom.keyActives : [],
        skinTypes: Array.isArray(custom.skinTypes) ? custom.skinTypes : ['All Skin Types'],
        variants: Array.isArray(custom.variants) && custom.variants.length
          ? custom.variants
          : [{ label: 'Standard', price: custom.price || 0 }],
      };
      const idx = products.findIndex((p) => p.id === normalizedCustom.id);
      if (idx >= 0) {
        products[idx] = normalizedCustom;
      } else {
        products.push(normalizedCustom);
      }
    }
  }
  return {
    categories: DEFAULT_CATEGORIES,
    products,
    reviews: DEFAULT_REVIEWS,
    faqs: DEFAULT_FAQS,
    promoCodes: DEFAULT_PROMO_CODES,
  };
}

function mapSupabaseProduct(row: Record<string, unknown>): Product {
  const badgeRaw = typeof row.badge === 'string' ? row.badge : undefined;
  const badge =
    badgeRaw === 'Best Seller' || badgeRaw === 'New Arrival' || badgeRaw === 'Curated Set'
      ? badgeRaw
      : undefined;

  return {
    id: String(row.id),
    brand: typeof row.brand === 'string' ? row.brand : '',
    name: String(row.name ?? ''),
    shortName: String(row.short_name ?? row.name ?? ''),
    category: String(row.category ?? 'skincare') as CategoryId,
    price: Number(row.price ?? 0),
    originalPrice:
      typeof row.original_price === 'number' ? Number(row.original_price) : undefined,
    rating: Number(row.rating ?? 4.8),
    reviewCount: Number(row.review_count ?? 0),
    image: String(row.image ?? ''),
    alt: String(row.alt ?? ''),
    badge,
    featured: Boolean(row.featured),
    bestseller: Boolean(row.bestseller),
    newArrival: Boolean(row.new_arrival),
    shortDescription: String(row.short_description ?? ''),
    fullDescription: String(row.full_description ?? ''),
    keyActives: Array.isArray(row.key_actives)
      ? (row.key_actives as Product['keyActives'])
      : [],
    skinTypes: Array.isArray(row.skin_types) ? (row.skin_types as string[]) : [],
    howToUse: String(row.how_to_use ?? ''),
    variants: Array.isArray(row.variants) ? (row.variants as Product['variants']) : [],
  };
}

let loggedSeedRlsWarning = false;

async function ensureCatalogSeeded(sb: SupabaseClient): Promise<boolean> {
  if (catalogSeedAttempted) return true;

  try {
    const { count, error: countErr } = await sb
      .from('bb_products')
      .select('id', { count: 'exact', head: true });

    if (countErr) {
      if (!loggedSeedRlsWarning) {
        loggedSeedRlsWarning = true;
        console.warn('Supabase catalog check skipped:', countErr.message);
      }
      return false;
    }

    if ((count ?? 0) === 0) {
      const catRows = DEFAULT_CATEGORIES.map((c, idx) => ({
        id: c.id,
        name: c.name,
        count_label: c.countLabel,
        image: c.image,
        alt: c.alt,
        description: c.description,
        sort_order: idx,
      }));
      const { error: catErr } = await sb
        .from('bb_categories')
        .upsert(catRows, { onConflict: 'id' });
      if (catErr) {
        catalogSeedAttempted = true;
        if (!loggedSeedRlsWarning) {
          loggedSeedRlsWarning = true;
          console.warn(
            'Supabase catalog seeding skipped due to database policy (use SUPABASE_SERVICE_ROLE_KEY secret key to seed Supabase):',
            catErr.message,
          );
        }
        return false;
      }

      const prodRows = DEFAULT_PRODUCTS.map((p, idx) => ({
        id: p.id,
        brand: p.brand,
        name: p.name,
        short_name: p.shortName,
        category: p.category,
        price: p.price,
        original_price: p.originalPrice ?? null,
        rating: p.rating,
        review_count: p.reviewCount,
        image: p.image,
        alt: p.alt,
        badge: p.badge ?? null,
        featured: Boolean(p.featured),
        bestseller: Boolean(p.bestseller),
        new_arrival: Boolean(p.newArrival),
        short_description: p.shortDescription,
        full_description: p.fullDescription,
        key_actives: p.keyActives,
        skin_types: p.skinTypes,
        how_to_use: p.howToUse,
        variants: p.variants,
        stock_qty: 50,
        sort_order: idx,
      }));
      const { error: prodErr } = await sb
        .from('bb_products')
        .upsert(prodRows, { onConflict: 'id' });
      if (prodErr) {
        catalogSeedAttempted = true;
        if (!loggedSeedRlsWarning) {
          loggedSeedRlsWarning = true;
          console.warn('Supabase product seeding skipped:', prodErr.message);
        }
        return false;
      }

      const reviewRows = DEFAULT_REVIEWS.map((r, idx) => ({
        id: r.id,
        author: r.author,
        location: r.location,
        rating: r.rating,
        quote: r.quote,
        purchased_item: r.purchasedItem,
        product_id: r.productId,
        sort_order: idx,
      }));
      await sb.from('bb_reviews').upsert(reviewRows, { onConflict: 'id' });

      const faqRows = DEFAULT_FAQS.map((f, idx) => ({
        question: f.q,
        answer: f.a,
        sort_order: idx,
      }));
      await sb.from('bb_faqs').upsert(faqRows, { onConflict: 'question' });

      const promoRows = Object.entries(DEFAULT_PROMO_CODES).map(([code, meta]) => ({
        code,
        discount_percent: meta.discountPercent,
        label: meta.label,
        active: true,
      }));
      await sb.from('bb_promo_codes').upsert(promoRows, { onConflict: 'code' });
    }

    catalogSeedAttempted = true;
    return true;
  } catch (err) {
    console.error('Supabase catalog seed failure:', err);
    return false;
  }
}

export async function getCatalogData(): Promise<CatalogPayload> {
  try {
    const sb = getSupabase();
    if (!sb) {
      return await buildFallbackCatalog();
    }
    const ready = await ensureCatalogSeeded(sb);
    if (!ready) {
      return await buildFallbackCatalog();
    }

    const [catRes, prodRes, revRes, faqRes, promoRes] = await Promise.all([
      sb.from('bb_categories').select('*').order('sort_order', { ascending: true }),
      sb.from('bb_products').select('*').order('sort_order', { ascending: true }),
      sb.from('bb_reviews').select('*').order('sort_order', { ascending: true }),
      sb.from('bb_faqs').select('*').order('sort_order', { ascending: true }),
      sb.from('bb_promo_codes').select('*').eq('active', true),
    ]);

    if (catRes.error || prodRes.error || !prodRes.data?.length) {
      return await buildFallbackCatalog();
    }

    const categories: CategoryItem[] = (catRes.data ?? []).map((row) => ({
      id: String(row.id) as CategoryId,
      name: String(row.name),
      countLabel: String(row.count_label),
      image: String(row.image),
      alt: String(row.alt),
      description: String(row.description),
    }));

    const products: Product[] = prodRes.data.map((row) =>
      mapSupabaseProduct(row as Record<string, unknown>),
    );

    const reviews: CustomerReview[] =
      !revRes.error && revRes.data?.length
        ? revRes.data.map((row) => ({
            id: String(row.id),
            author: String(row.author),
            location: String(row.location),
            rating: String(row.rating),
            quote: String(row.quote),
            purchasedItem: String(row.purchased_item),
            productId: String(row.product_id),
          }))
        : DEFAULT_REVIEWS;

    const faqs: FaqItem[] =
      !faqRes.error && faqRes.data?.length
        ? faqRes.data.map((row) => ({
            q: String(row.question),
            a: String(row.answer),
          }))
        : DEFAULT_FAQS;

    const promoCodes: Record<string, PromoCodeMeta> = {};
    if (!promoRes.error && promoRes.data?.length) {
      for (const row of promoRes.data) {
        promoCodes[String(row.code).toUpperCase()] = {
          discountPercent: Number(row.discount_percent),
          label: String(row.label),
        };
      }
    } else {
      Object.assign(promoCodes, DEFAULT_PROMO_CODES);
    }

    return {
      categories: categories.length ? categories : DEFAULT_CATEGORIES,
      products,
      reviews,
      faqs,
      promoCodes,
    };
  } catch (err) {
    console.error('Supabase getCatalogData error:', err);
    return await buildFallbackCatalog();
  }
}

export interface StoreMetrics {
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

export async function getAllOrdersAdmin(): Promise<StoredOrderRecord[]> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('bb_orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((row) => mapSupabaseOrder(row as Record<string, unknown>));
      }
    } catch (e) {
      console.error('Supabase getAllOrdersAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  return [...store.orders].sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
}

export async function updateOrderStatusAdmin(
  orderId: string,
  updates: {
    status: string;
    trackingStep?: 1 | 2 | 3 | 4;
    trackingNumber?: string;
    estimatedDelivery?: string;
  },
): Promise<StoredOrderRecord | null> {
  const sb = getSupabase();
  if (sb) {
    try {
      const payload: Record<string, unknown> = {
        status: updates.status,
        updated_at: new Date().toISOString(),
      };
      if (typeof updates.trackingStep === 'number') payload.tracking_step = updates.trackingStep;
      if (updates.trackingNumber) payload.tracking_number = updates.trackingNumber;
      if (updates.estimatedDelivery) payload.estimated_delivery = updates.estimatedDelivery;

      const { data, error } = await sb
        .from('bb_orders')
        .update(payload)
        .eq('order_id', orderId)
        .select('*')
        .maybeSingle();

      if (!error && data) {
        return mapSupabaseOrder(data as Record<string, unknown>);
      }
    } catch (e) {
      console.error('Supabase updateOrderStatusAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  const order = store.orders.find((o) => o.orderId === orderId);
  if (!order) return null;
  order.status = updates.status;
  if (typeof updates.trackingStep === 'number') order.trackingStep = updates.trackingStep;
  if (updates.trackingNumber) order.trackingNumber = updates.trackingNumber;
  if (updates.estimatedDelivery) order.estimatedDelivery = updates.estimatedDelivery;
  await writeLocalStore(store);
  return order;
}

export async function updateOrderReturnStatusAdmin(
  orderId: string,
  returnStatus: string,
): Promise<StoredOrderRecord | null> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data: existing } = await sb
        .from('bb_orders')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();

      if (existing) {
        const mapped = mapSupabaseOrder(existing as Record<string, unknown>);
        const currentReturn: OrderReturnInfo = mapped.returnInfo ?? {
          requestedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
          reason: 'Owner Resolution',
          returnedItems: mapped.items.map((i) => i.name),
          status: 'Pickup Scheduled',
          refundAmount: mapped.total,
        };
        const updatedReturn: OrderReturnInfo = {
          ...currentReturn,
          status: returnStatus as OrderReturnInfo['status'],
        };
        const { data, error } = await sb
          .from('bb_orders')
          .update({
            status: `Return: ${returnStatus}`,
            return_info: updatedReturn,
            updated_at: new Date().toISOString(),
          })
          .eq('order_id', orderId)
          .select('*')
          .maybeSingle();

        if (!error && data) {
          return mapSupabaseOrder(data as Record<string, unknown>);
        }
      }
    } catch (e) {
      console.error('Supabase updateOrderReturnStatusAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  const order = store.orders.find((o) => o.orderId === orderId);
  if (!order) return null;
  const currentReturn: OrderReturnInfo = order.returnInfo ?? {
    requestedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    reason: 'Owner Resolution',
    returnedItems: order.items.map((i) => i.name),
    status: 'Pickup Scheduled',
    refundAmount: order.total,
  };
  order.returnInfo = {
    ...currentReturn,
    status: returnStatus as OrderReturnInfo['status'],
  };
  order.status = `Return: ${returnStatus}`;
  await writeLocalStore(store);
  return order;
}

export async function getStoreMetricsAdmin(): Promise<StoreMetrics> {
  const allOrders = await getAllOrdersAdmin();
  const catalog = await getCatalogData();
  const messages = await getContactMessagesAdmin();
  const subscribers = await getNewsletterSubscribersAdmin();

  let totalCustomers = 0;
  const sb = getSupabase();
  if (sb) {
    const { count, error } = await sb.from('bb_users').select('id', { count: 'exact', head: true });
    if (!error) {
      totalCustomers = count ?? 0;
    } else {
      const store = await readLocalStore();
      totalCustomers = store.users.length;
    }
  } else {
    const store = await readLocalStore();
    totalCustomers = store.users.length;
  }

  const completedOrActive = allOrders.filter((o) => !o.cancelInfo);
  const totalRevenue = completedOrActive.reduce((sum, o) => sum + o.total, 0);
  const averageOrderValue = completedOrActive.length ? Math.round(totalRevenue / completedOrActive.length) : 0;

  const deliveredOrders = allOrders.filter(
    (o) => o.trackingStep === 4 || o.status.toLowerCase().includes('delivered'),
  ).length;
  const cancelledOrders = allOrders.filter((o) => Boolean(o.cancelInfo)).length;
  const returnedOrders = allOrders.filter((o) => Boolean(o.returnInfo)).length;
  const activeOrders = allOrders.length - deliveredOrders - cancelledOrders;

  return {
    totalRevenue,
    totalOrders: allOrders.length,
    activeOrders: Math.max(0, activeOrders),
    deliveredOrders,
    cancelledOrders,
    returnedOrders,
    totalCustomers,
    totalProducts: catalog.products.length,
    totalSubscribers: subscribers.length,
    totalMessages: messages.length,
    averageOrderValue,
  };
}

export async function addProductAdmin(productInput: Product): Promise<Product> {
  const product: Product = {
    ...productInput,
    id: productInput.id?.trim() || `prod_${Date.now()}`,
    brand: typeof productInput.brand === 'string' ? productInput.brand.trim() : '',
    shortName: productInput.shortName?.trim() || productInput.name.trim(),
    alt: productInput.alt?.trim() || productInput.name.trim(),
    rating: productInput.rating || 4.9,
    reviewCount: productInput.reviewCount || 1,
    featured: Boolean(productInput.featured),
    bestseller: Boolean(productInput.bestseller),
    newArrival: Boolean(productInput.newArrival),
    shortDescription: productInput.shortDescription || '',
    fullDescription: productInput.fullDescription || '',
    howToUse: productInput.howToUse || '',
    keyActives: productInput.keyActives || [],
    skinTypes: productInput.skinTypes || ['All Skin Types'],
    variants: productInput.variants?.length
      ? productInput.variants
      : [{ label: 'Standard', price: productInput.price }],
  };

  const sb = getSupabase();
  if (sb) {
    try {
      const row = {
        id: product.id,
        brand: product.brand || 'Beauty Bloom',
        name: product.name,
        short_name: product.shortName,
        category: product.category,
        price: product.price,
        original_price: product.originalPrice ?? null,
        rating: product.rating,
        review_count: product.reviewCount,
        image: product.image,
        alt: product.alt || product.name,
        badge: product.badge || null,
        featured: product.featured,
        bestseller: product.bestseller,
        new_arrival: product.newArrival,
        short_description: product.shortDescription,
        full_description: product.fullDescription,
        key_actives: product.keyActives,
        skin_types: product.skinTypes,
        how_to_use: product.howToUse || '',
        variants: product.variants,
        stock_qty: 50,
        sort_order: 99,
      };
      const { data, error } = await sb.from('bb_products').upsert(row).select('*').single();
      if (!error && data) {
        return mapSupabaseProduct(data as Record<string, unknown>);
      }
    } catch (e) {
      console.error('Supabase addProductAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  const existingCustom = store.customProducts || [];
  store.customProducts = [...existingCustom.filter((p) => p.id !== product.id), product];
  store.deletedProductIds = (store.deletedProductIds || []).filter((id) => id !== product.id);
  await writeLocalStore(store);
  return product;
}

export async function updateProductAdmin(
  productId: string,
  updates: Partial<Product>,
): Promise<Product | null> {
  const sb = getSupabase();
  if (sb) {
    try {
      const payload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (typeof updates.brand === 'string') payload.brand = updates.brand;
      if (typeof updates.name === 'string') payload.name = updates.name;
      if (typeof updates.shortName === 'string') payload.short_name = updates.shortName;
      if (typeof updates.category === 'string') payload.category = updates.category;
      if (typeof updates.price === 'number') payload.price = updates.price;
      if (typeof updates.originalPrice === 'number') payload.original_price = updates.originalPrice;
      if (typeof updates.image === 'string') payload.image = updates.image;
      if (typeof updates.badge === 'string' || updates.badge === null) payload.badge = updates.badge;
      if (typeof updates.featured === 'boolean') payload.featured = updates.featured;
      if (typeof updates.bestseller === 'boolean') payload.bestseller = updates.bestseller;
      if (typeof updates.newArrival === 'boolean') payload.new_arrival = updates.newArrival;
      if (typeof updates.shortDescription === 'string') payload.short_description = updates.shortDescription;
      if (typeof updates.fullDescription === 'string') payload.full_description = updates.fullDescription;
      if (Array.isArray(updates.variants)) payload.variants = updates.variants;
      if (Array.isArray(updates.keyActives)) payload.key_actives = updates.keyActives;
      if (Array.isArray(updates.skinTypes)) payload.skin_types = updates.skinTypes;
      if (typeof updates.howToUse === 'string') payload.how_to_use = updates.howToUse;

      const { data, error } = await sb
        .from('bb_products')
        .update(payload)
        .eq('id', productId)
        .select('*')
        .maybeSingle();

      if (!error && data) {
        return mapSupabaseProduct(data as Record<string, unknown>);
      }
    } catch (e) {
      console.error('Supabase updateProductAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  const catalog = await getCatalogData();
  const existing = catalog.products.find((p) => p.id === productId);
  if (!existing) return null;

  const updated: Product = {
    ...existing,
    ...updates,
    id: productId,
  };

  const customList = (store.customProducts || []).filter((p) => p.id !== productId);
  customList.push(updated);
  store.customProducts = customList;
  await writeLocalStore(store);
  return updated;
}

export async function deleteProductAdmin(productId: string): Promise<boolean> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { error } = await sb.from('bb_products').delete().eq('id', productId);
      if (!error) return true;
    } catch (e) {
      console.error('Supabase deleteProductAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  store.customProducts = (store.customProducts || []).filter((p) => p.id !== productId);
  const deletedSet = new Set(store.deletedProductIds || []);
  deletedSet.add(productId);
  store.deletedProductIds = Array.from(deletedSet);
  await writeLocalStore(store);
  return true;
}

export async function getContactMessagesAdmin(): Promise<
  Array<ContactSubmission & { id: string; createdAt: string }>
> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('bb_contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          email: String(r.email),
          message: String(r.message),
          createdAt: String(r.created_at || new Date().toISOString()),
        }));
      }
    } catch (e) {
      console.error('Supabase getContactMessagesAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  return store.contactMessages;
}

export async function deleteContactMessageAdmin(id: string): Promise<boolean> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { error } = await sb.from('bb_contact_messages').delete().eq('id', id);
      if (!error) return true;
    } catch (e) {
      console.error('Supabase deleteContactMessageAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  store.contactMessages = store.contactMessages.filter((m) => m.id !== id);
  await writeLocalStore(store);
  return true;
}

export async function getNewsletterSubscribersAdmin(): Promise<
  Array<{ email: string; createdAt: string }>
> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('bb_newsletter_subscribers')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((r) => ({
          email: String(r.email),
          createdAt: String(r.created_at || new Date().toISOString()),
        }));
      }
    } catch (e) {
      console.error('Supabase getNewsletterSubscribersAdmin error:', e);
    }
  }

  const store = await readLocalStore();
  return store.newsletterSubscribers;
}

