import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import { randomInt } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  addProductAdmin,
  checkStorageStatus,
  createAdminToken,
  createOrderRecord,
  createSessionToken,
  createUser,
  deleteContactMessageAdmin,
  deleteProductAdmin,
  findOrderForUser,
  findUserByEmail,
  findUserById,
  getAllOrdersAdmin,
  getCatalogData,
  getContactMessagesAdmin,
  getNewsletterSubscribersAdmin,
  getOrdersForUser,
  getStoreMetricsAdmin,
  getUserState,
  hashPassword,
  saveContactMessage,
  saveNewsletterSubscriber,
  saveUserState,
  syncCustomerToSupabaseAuth,
  syncLocalStoreToSupabase,
  toPublicOrder,
  toPublicUser,
  trySupabaseAuthPasswordSignIn,
  updateOrderCancel,
  updateOrderReturn,
  updateOrderStatusAdmin,
  updateOrderReturnStatusAdmin,
  updateProductAdmin,
  verifyAdminToken,
  verifyPassword,
  verifySessionToken,
  type StoredOrderRecord,
  type StoredUserRecord,
} from './server/storage.ts';
import type {
  CartItem,
  OrderCancelInfo,
  OrderRecord,
  OrderReturnInfo,
  Product,
} from './src/types/store.ts';

interface AuthenticatedRequest extends Request {
  authUser?: StoredUserRecord;
}

const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 79;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN_REGEX = /^[0-9]{6}$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function sanitizeCartItems(raw: unknown, products: Product[]): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const valid: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    if (typeof item.productId !== 'string' || typeof item.variantLabel !== 'string') continue;
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) continue;
    const matchedVariant =
      product.variants.find((v) => v.label === item.variantLabel)?.label ??
      product.variants[0]?.label ??
      item.variantLabel;
    valid.push({
      productId: product.id,
      variantLabel: matchedVariant,
      quantity: qty,
    });
  }
  return valid;
}

function sanitizeWishlistIds(raw: unknown, products: Product[]): string[] {
  if (!Array.isArray(raw)) return [];
  const validSet = new Set(products.map((p) => p.id));
  const out = new Set<string>();
  for (const entry of raw) {
    if (typeof entry === 'string' && validSet.has(entry)) {
      out.add(entry);
    }
  }
  return Array.from(out);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

async function resolveOptionalAuthUser(req: Request): Promise<StoredUserRecord | null> {
  const token = extractBearerToken(req);
  if (!token) return null;
  const claims = verifySessionToken(token);
  if (!claims) return null;
  return findUserById(claims.userId);
}

async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Please sign in to access your account.' });
    return;
  }
  const claims = verifySessionToken(token);
  if (!claims) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  try {
    const user = await findUserById(claims.userId);
    if (!user) {
      res.status(401).json({ error: 'Account session is invalid. Please sign in again.' });
      return;
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(500).json({ error: 'Unable to verify session right now.' });
  }
}

function isOwnerEmail(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const configuredEmails = (
    process.env.OWNER_EMAIL || 'neravatiabhigna29@gmail.com,owner@beautybloom.com'
  )
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return configuredEmails.includes(normalizedEmail);
}

function isOwnerCredentials(email: string, password: string): boolean {
  const expectedPasscode = process.env.OWNER_PASSCODE?.trim() || 'bloom2026';
  return isOwnerEmail(email) && password.trim() === expectedPasscode;
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Customer';
  const cleaned = local
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, ' ')
    .trim();
  if (!cleaned) return 'Beauty Bloom Member';
  return cleaned
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired owner session.' });
    return;
  }
  next();
}


async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', async (_req, res) => {
    const status = await checkStorageStatus();
    res.json({ ok: true, ...status });
  });

  // Live Storefront Catalog (auto-seeds & reads from Supabase)
  app.get('/api/catalog', async (_req, res) => {
    try {
      const catalog = await getCatalogData();
      res.json(catalog);
    } catch (error) {
      console.error('Catalog route error:', error);
      res.status(500).json({ error: 'Unable to load storefront catalog.' });
    }
  });

  app.get('/api/products', async (req, res) => {
    try {
      const catalog = await getCatalogData();
      let items = catalog.products;
      const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const bestseller = req.query.bestseller === 'true';

      if (category && category !== 'all') {
        items = items.filter((p) => p.category === category);
      }
      if (bestseller) {
        items = items.filter((p) => p.bestseller);
      }
      if (search) {
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(search) ||
            p.brand.toLowerCase().includes(search) ||
            p.shortDescription.toLowerCase().includes(search),
        );
      }

      res.json({ products: items });
    } catch (error) {
      console.error('Products route error:', error);
      res.status(500).json({ error: 'Unable to load products.' });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const catalog = await getCatalogData();
      const product = catalog.products.find((p) => p.id === req.params.id);
      if (!product) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product });
    } catch (error) {
      console.error('Product detail route error:', error);
      res.status(500).json({ error: 'Unable to load product.' });
    }
  });

  // Sign up
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const rawName = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const phone = typeof body.phone === 'string' ? body.phone.trim() : undefined;

      if (isOwnerCredentials(email, password)) {
        const adminToken = createAdminToken();
        res.json({
          isOwner: true,
          adminToken,
          token: '',
          user: { name: 'Beauty Bloom Owner', email },
          cart: [],
          wishlist: [],
          orders: [],
        });
        return;
      }

      if (isOwnerEmail(email)) {
        res.status(401).json({ error: 'Incorrect password. Please try again.' });
        return;
      }

      if (!EMAIL_REGEX.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }
      if (rawName.length > 80) {
        res.status(400).json({ error: 'Full name must be 80 characters or fewer.' });
        return;
      }
      if (phone) {
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 6 || digits.length > 16) {
          res.status(400).json({ error: 'Please enter a valid mobile number.' });
          return;
        }
      }

      const displayName = rawName || deriveNameFromEmail(email);
      const existing = await findUserByEmail(email);
      if (existing) {
        const passwordValid = await verifyPassword(password, existing.passwordHash);
        if (passwordValid) {
          await syncCustomerToSupabaseAuth({
            email: existing.email,
            password,
            name: existing.name,
            phone: existing.phone,
          });
          const [state, orders] = await Promise.all([
            getUserState(existing.id),
            getOrdersForUser(existing.id),
          ]);
          const token = createSessionToken({ id: existing.id, email: existing.email });
          res.json({
            token,
            user: toPublicUser(existing),
            cart: state.cart,
            wishlist: state.wishlist,
            orders: orders.map(toPublicOrder),
          });
          return;
        }
        res.status(409).json({
          error: 'An account with this email already exists. Please sign in with its password.',
        });
        return;
      }

      const sbAuthUser = await trySupabaseAuthPasswordSignIn(email, password);
      const passwordHash = await hashPassword(password);
      const catalog = await getCatalogData();
      const initialCart = sanitizeCartItems(body.cart, catalog.products);
      const initialWishlist = sanitizeWishlistIds(body.wishlist, catalog.products);

      const user = await createUser({
        email: sbAuthUser?.email ?? email,
        name: rawName || sbAuthUser?.name || displayName,
        phone: phone || sbAuthUser?.phone,
        passwordHash,
        initialState: {
          cart: initialCart,
          wishlist: initialWishlist,
        },
      });
      await syncCustomerToSupabaseAuth({
        email: user.email,
        password,
        name: user.name,
        phone: user.phone,
      });

      const token = createSessionToken({ id: user.id, email: user.email });
      res.status(201).json({
        token,
        user: toPublicUser(user),
        cart: initialCart,
        wishlist: initialWishlist,
        orders: [],
      });
    } catch (error) {
      console.error('Signup route error:', error);
      const message = error instanceof Error ? error.message : 'Unable to create account.';
      res.status(500).json({ error: message });
    }
  });

  // Sign in
  app.post('/api/auth/login', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!EMAIL_REGEX.test(email) || !password) {
        res.status(400).json({ error: 'Please provide both email and password.' });
        return;
      }

      if (isOwnerCredentials(email, password)) {
        const adminToken = createAdminToken();
        res.json({
          isOwner: true,
          adminToken,
          token: '',
          user: { name: 'Beauty Bloom Owner', email },
          cart: [],
          wishlist: [],
          orders: [],
        });
        return;
      }

      let user = await findUserByEmail(email);
      if (!user) {
        const sbAuthUser = await trySupabaseAuthPasswordSignIn(email, password);
        if (sbAuthUser) {
          const passwordHash = await hashPassword(password);
          user = await createUser({
            email: sbAuthUser.email,
            name: sbAuthUser.name,
            phone: sbAuthUser.phone,
            passwordHash,
            initialState: { cart: [], wishlist: [] },
          });
        } else {
          if (isOwnerEmail(email)) {
            res.status(401).json({ error: 'Incorrect password. Please try again.' });
            return;
          }
          if (password.length < 6 || password.length > 128) {
            res.status(400).json({ error: 'Password must be at least 6 characters.' });
            return;
          }
          const displayName = deriveNameFromEmail(email);
          const passwordHash = await hashPassword(password);
          user = await createUser({
            email,
            name: displayName,
            passwordHash,
            initialState: { cart: [], wishlist: [] },
          });
          await syncCustomerToSupabaseAuth({ email, password, name: displayName });
        }
      } else {
        const passwordValid = await verifyPassword(password, user.passwordHash);
        if (!passwordValid) {
          res.status(401).json({ error: 'Incorrect password. Please try again.' });
          return;
        }
        void syncCustomerToSupabaseAuth({
          email: user.email,
          password,
          name: user.name,
          phone: user.phone,
        });
      }

      const [state, orders] = await Promise.all([
        getUserState(user.id),
        getOrdersForUser(user.id),
      ]);
      const token = createSessionToken({ id: user.id, email: user.email });

      res.json({
        token,
        user: toPublicUser(user),
        cart: state.cart,
        wishlist: state.wishlist,
        orders: orders.map(toPublicOrder),
      });
    } catch (error) {
      console.error('Login route error:', error);
      const message = error instanceof Error ? error.message : 'Unable to sign in.';
      res.status(500).json({ error: message });
    }
  });

  // Fetch authenticated account + cart + wishlist + orders
  app.get('/api/account', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const [state, orders] = await Promise.all([
        getUserState(user.id),
        getOrdersForUser(user.id),
      ]);
      res.json({
        user: toPublicUser(user),
        cart: state.cart,
        wishlist: state.wishlist,
        orders: orders.map(toPublicOrder),
      });
    } catch (error) {
      console.error('Account fetch error:', error);
      res.status(500).json({ error: 'Unable to load account details.' });
    }
  });

  // Persist cart & wishlist state
  app.put('/api/account/state', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const body = req.body as Record<string, unknown>;
      const catalog = await getCatalogData();
      const cart = sanitizeCartItems(body.cart, catalog.products);
      const wishlist = sanitizeWishlistIds(body.wishlist, catalog.products);
      const saved = await saveUserState(user.id, { cart, wishlist });
      res.json(saved);
    } catch (error) {
      console.error('Save state error:', error);
      res.status(500).json({ error: 'Unable to save bag and wishlist updates.' });
    }
  });

  // List user orders
  app.get('/api/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const orders = await getOrdersForUser(req.authUser!.id);
      res.json({ orders: orders.map(toPublicOrder) });
    } catch (error) {
      console.error('Fetch orders error:', error);
      res.status(500).json({ error: 'Unable to fetch orders.' });
    }
  });

  // Create order (server-side authoritative pricing & tracking generation)
  app.post('/api/orders', async (req, res) => {
    try {
      const authUser = await resolveOptionalAuthUser(req);
      const body = req.body as Record<string, unknown>;
      const catalog = await getCatalogData();

      const rawItems = sanitizeCartItems(body.items, catalog.products);
      if (rawItems.length === 0) {
        res.status(400).json({ error: 'Your bag is empty or contains invalid items.' });
        return;
      }

      const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
      const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const address = typeof body.address === 'string' ? body.address.trim() : '';
      const city = typeof body.city === 'string' ? body.city.trim() : '';
      const pinCode = typeof body.pinCode === 'string' ? body.pinCode.trim() : '';
      const paymentMethod = body.paymentMethod;
      const promoCode =
        typeof body.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';

      if (!customerName || customerName.length > 100) {
        res.status(400).json({ error: 'Please provide a valid full name.' });
        return;
      }
      if (!PHONE_REGEX.test(phone)) {
        res.status(400).json({ error: 'Please provide a valid mobile number.' });
        return;
      }
      if (!address || address.length > 300 || !city || city.length > 80) {
        res.status(400).json({ error: 'Please provide a valid delivery address and city.' });
        return;
      }
      if (!PIN_REGEX.test(pinCode)) {
        res.status(400).json({ error: 'Please enter a valid 6-digit PIN code.' });
        return;
      }
      if (paymentMethod !== 'UPI' && paymentMethod !== 'Card' && paymentMethod !== 'COD') {
        res.status(400).json({ error: 'Please select a valid payment method.' });
        return;
      }

      const resolvedItems: OrderRecord['items'] = rawItems.map((entry) => {
        const product = catalog.products.find((p) => p.id === entry.productId)!;
        const variant =
          product.variants.find((v) => v.label === entry.variantLabel) ?? product.variants[0];
        return {
          name: product.name,
          variantLabel: variant.label,
          quantity: entry.quantity,
          price: variant.price,
          image: product.image,
        };
      });

      const subtotal = resolvedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const promoMeta =
        promoCode && catalog.promoCodes[promoCode] ? catalog.promoCodes[promoCode] : null;
      const discount = promoMeta ? Math.round((subtotal * promoMeta.discountPercent) / 100) : 0;
      const afterDiscount = Math.max(0, subtotal - discount);
      const shipping =
        afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0
          ? 0
          : STANDARD_SHIPPING_FEE;
      const total = afterDiscount + shipping;

      const orderId = `BLM-${randomInt(100000, 999999)}`;
      const createdAt = new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const estimatedDelivery = new Date(
        Date.now() + 4 * 24 * 60 * 60 * 1000,
      ).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      const orderRecord: StoredOrderRecord = {
        orderId,
        userId: authUser?.id ?? null,
        customerEmail: authUser?.email ?? null,
        createdAt,
        createdAtIso: new Date().toISOString(),
        items: resolvedItems,
        subtotal,
        discount,
        shipping,
        total,
        paymentMethod,
        customerName,
        phone,
        address,
        pinCode,
        city,
        status: 'Confirmed — Preparing Ritual Parcel',
        trackingNumber: `TRK-${orderId}`,
        trackingStep: 2,
        estimatedDelivery,
      };

      const saved = await createOrderRecord(orderRecord);
      res.status(201).json({ order: toPublicOrder(saved) });
    } catch (error) {
      console.error('Create order error:', error);
      res.status(500).json({ error: 'Unable to place your order. Please try again.' });
    }
  });

  // Request product return (authenticated & owner-verified)
  app.post('/api/orders/:orderId/return', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const orderId = String(req.params.orderId ?? '').trim();
      const order = await findOrderForUser(user.id, orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found for this account.' });
        return;
      }
      if (order.cancelInfo) {
        res.status(409).json({ error: 'Cancelled orders cannot be returned.' });
        return;
      }
      if (order.returnInfo) {
        res.status(409).json({ error: 'A return request has already been submitted for this order.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
      const comments = typeof body.comments === 'string' ? body.comments.trim() : undefined;
      const requestedItems = Array.isArray(body.returnedItems)
        ? body.returnedItems.filter((x): x is string => typeof x === 'string')
        : [];

      const orderItemNames = new Set(order.items.map((i) => i.name));
      const validItems = Array.from(new Set(requestedItems)).filter((name) =>
        orderItemNames.has(name),
      );
      if (!reason || validItems.length === 0) {
        res.status(400).json({ error: 'Please select at least one product and a return reason.' });
        return;
      }

      const computedRefund = order.items
        .filter((item) => validItems.includes(item.name))
        .reduce((sum, item) => sum + item.price * item.quantity, 0);

      const returnInfo: OrderReturnInfo = {
        requestedAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        reason: reason.slice(0, 200),
        comments: comments ? comments.slice(0, 500) : undefined,
        returnedItems: validItems,
        status: 'Pickup Scheduled',
        refundAmount: computedRefund > 0 ? computedRefund : order.total,
      };

      const updated = await updateOrderReturn(user.id, orderId, returnInfo);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      res.json({ order: toPublicOrder(updated) });
    } catch (error) {
      console.error('Return order error:', error);
      res.status(500).json({ error: 'Unable to submit return request.' });
    }
  });

  // Cancel ordered products (authenticated & owner-verified)
  app.post('/api/orders/:orderId/cancel', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const orderId = String(req.params.orderId ?? '').trim();
      const order = await findOrderForUser(user.id, orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found for this account.' });
        return;
      }
      if (order.returnInfo) {
        res.status(409).json({ error: 'Orders with an active return cannot be cancelled.' });
        return;
      }
      if (order.cancelInfo) {
        res.status(409).json({ error: 'Products in this order are already cancelled.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
      const requestedItems = Array.isArray(body.cancelledItems)
        ? body.cancelledItems.filter((x): x is string => typeof x === 'string')
        : [];

      const orderItemNames = new Set(order.items.map((i) => i.name));
      const validItems = Array.from(new Set(requestedItems)).filter((name) =>
        orderItemNames.has(name),
      );
      if (!reason || validItems.length === 0) {
        res.status(400).json({ error: 'Please select at least one product and a cancellation reason.' });
        return;
      }

      const computedRefund = order.items
        .filter((item) => validItems.includes(item.name))
        .reduce((sum, item) => sum + item.price * item.quantity, 0);

      const cancelInfo: OrderCancelInfo = {
        cancelledAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        reason: reason.slice(0, 200),
        cancelledItems: validItems,
        refundAmount: computedRefund > 0 ? computedRefund : order.total,
      };

      const updated = await updateOrderCancel(user.id, orderId, cancelInfo);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      res.json({ order: toPublicOrder(updated) });
    } catch (error) {
      console.error('Cancel order error:', error);
      res.status(500).json({ error: 'Unable to cancel order products.' });
    }
  });

  // Contact form submission
  app.post('/api/contact', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (!name || !EMAIL_REGEX.test(email) || !message) {
        res.status(400).json({ error: 'Please provide your name, email, and message.' });
        return;
      }

      await saveContactMessage({
        name: name.slice(0, 100),
        email,
        message: message.slice(0, 2000),
      });
      res.status(201).json({ ok: true });
    } catch (error) {
      console.error('Contact route error:', error);
      res.status(500).json({ error: 'Unable to send message right now.' });
    }
  });

  // Newsletter subscription
  app.post('/api/newsletter', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!EMAIL_REGEX.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      await saveNewsletterSubscriber(email);
      res.status(201).json({ ok: true });
    } catch (error) {
      console.error('Newsletter route error:', error);
      res.status(500).json({ error: 'Unable to subscribe right now.' });
    }
  });

  // ==========================================
  // Owner & Admin Dashboard API Routes
  // ==========================================

  // Owner login
  app.post('/api/admin/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    const expected = process.env.OWNER_PASSCODE?.trim() || 'bloom2026';
    if (!passcode || passcode !== expected) {
      res.status(401).json({ error: 'Incorrect owner passcode. Please enter the valid boutique key.' });
      return;
    }
    const token = createAdminToken();
    res.json({ token, role: 'owner' });
  });

  // Store metrics & analytics
  app.get('/api/admin/metrics', requireAdmin, async (_req, res) => {
    try {
      const metrics = await getStoreMetricsAdmin();
      res.json(metrics);
    } catch (error) {
      console.error('Admin metrics error:', error);
      res.status(500).json({ error: 'Failed to retrieve store metrics.' });
    }
  });

  // Manage orders
  app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
    try {
      const orders = await getAllOrdersAdmin();
      res.json({ orders: orders.map(toPublicOrder) });
    } catch (error) {
      console.error('Admin orders error:', error);
      res.status(500).json({ error: 'Failed to retrieve orders.' });
    }
  });

  app.patch('/api/admin/orders/:orderId/status', requireAdmin, async (req, res) => {
    try {
      const orderId = String(req.params.orderId || '').trim();
      const body = req.body as Record<string, unknown>;
      const status = typeof body.status === 'string' ? body.status.trim() : '';
      if (!status) {
        res.status(400).json({ error: 'Status is required.' });
        return;
      }
      const trackingStep =
        typeof body.trackingStep === 'number' && [1, 2, 3, 4].includes(body.trackingStep)
          ? (body.trackingStep as 1 | 2 | 3 | 4)
          : undefined;
      const trackingNumber =
        typeof body.trackingNumber === 'string' ? body.trackingNumber.trim() : undefined;
      const estimatedDelivery =
        typeof body.estimatedDelivery === 'string' ? body.estimatedDelivery.trim() : undefined;

      const updated = await updateOrderStatusAdmin(orderId, {
        status,
        trackingStep,
        trackingNumber,
        estimatedDelivery,
      });

      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: toPublicOrder(updated) });
    } catch (error) {
      console.error('Admin update order error:', error);
      res.status(500).json({ error: 'Failed to update order status.' });
    }
  });

  app.patch('/api/admin/orders/:orderId/return', requireAdmin, async (req, res) => {
    try {
      const orderId = String(req.params.orderId || '').trim();
      const body = req.body as Record<string, unknown>;
      const returnStatus = typeof body.returnStatus === 'string' ? body.returnStatus.trim() : '';
      if (!returnStatus) {
        res.status(400).json({ error: 'Return status is required.' });
        return;
      }
      const updated = await updateOrderReturnStatusAdmin(orderId, returnStatus);
      if (!updated) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({ order: toPublicOrder(updated) });
    } catch (error) {
      console.error('Admin update return error:', error);
      res.status(500).json({ error: 'Failed to update return status.' });
    }
  });

  // Catalog products CRUD
  app.get('/api/admin/products', requireAdmin, async (_req, res) => {
    try {
      const catalog = await getCatalogData();
      res.json({ products: catalog.products, categories: catalog.categories });
    } catch (error) {
      console.error('Admin products error:', error);
      res.status(500).json({ error: 'Failed to retrieve products.' });
    }
  });

  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Partial<Product>;
      if (!body.name || typeof body.price !== 'number' || body.price < 0) {
        res.status(400).json({ error: 'Product name and a valid non-negative price are required.' });
        return;
      }
      const created = await addProductAdmin(body as Product);
      res.status(201).json({ product: created });
    } catch (error) {
      console.error('Admin create product error:', error);
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const updates = req.body as Partial<Product>;
      const updated = await updateProductAdmin(id, updates);
      if (!updated) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ product: updated });
    } catch (error) {
      console.error('Admin update product error:', error);
      res.status(500).json({ error: 'Failed to update product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const success = await deleteProductAdmin(id);
      res.json({ ok: success });
    } catch (error) {
      console.error('Admin delete product error:', error);
      res.status(500).json({ error: 'Failed to delete product.' });
    }
  });

  // Concierge customer inquiries
  app.get('/api/admin/messages', requireAdmin, async (_req, res) => {
    try {
      const messages = await getContactMessagesAdmin();
      res.json({ messages });
    } catch (error) {
      console.error('Admin messages error:', error);
      res.status(500).json({ error: 'Failed to retrieve messages.' });
    }
  });

  app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const success = await deleteContactMessageAdmin(id);
      res.json({ ok: success });
    } catch (error) {
      console.error('Admin delete message error:', error);
      res.status(500).json({ error: 'Failed to delete message.' });
    }
  });

  // VIP subscribers
  app.get('/api/admin/subscribers', requireAdmin, async (_req, res) => {
    try {
      const subscribers = await getNewsletterSubscribersAdmin();
      res.json({ subscribers });
    } catch (error) {
      console.error('Admin subscribers error:', error);
      res.status(500).json({ error: 'Failed to retrieve subscribers.' });
    }
  });

  // Frontend serving (Vite dev middleware in development, static dist/ in production)
  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Beauty Bloom server listening on http://0.0.0.0:${port}`);
    void syncLocalStoreToSupabase();
  });
}

startServer().catch((err) => {
  console.error('Server startup failure:', err);
  process.exit(1);
});
