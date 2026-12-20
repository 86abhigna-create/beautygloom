import React, { useEffect, useMemo, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type {
  CartItem,
  OrderRecord,
  Product,
  UserAccount,
} from '../types/store';
import { formatInr } from './ProductCard';
import { StoreImage } from './StoreImage';

export interface AuthSubmitPayload {
  mode: 'login' | 'signup';
  name?: string;
  email: string;
  password: string;
  phone?: string;
}

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  authPrompt?: string | null;
  user: UserAccount | null;
  orders: OrderRecord[];
  wishlistIds: string[];
  cart: CartItem[];
  onClose: () => void;
  onLogin: (payload: AuthSubmitPayload) => Promise<void>;
  onLogout: () => void;
  onRequestReturn: (
    orderId: string,
    returnInfo: { reason: string; comments?: string; returnedItems: string[] },
  ) => Promise<void>;
  onCancelOrder: (
    orderId: string,
    cancelInfo: { reason: string; cancelledItems: string[] },
  ) => Promise<void>;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantLabel?: string, quantity?: number) => void;
  onUpdateCartQuantity: (productId: string, variantLabel: string, delta: number) => void;
  onRemoveCartItem: (productId: string, variantLabel: string) => void;
  onProceedToCheckout: () => void;
  onBrowseShop: () => void;
}

type AccountTab = 'orders' | 'track' | 'returns' | 'cancel' | 'wishlist' | 'bag';

const TRACKING_STAGES = [
  {
    step: 1,
    title: 'Order Confirmed',
    subtitle: 'We have received your Beauty Bloom order.',
    icon: 'check_circle',
  },
  {
    step: 2,
    title: 'Packed with Care',
    subtitle: 'Sealed in plastic-neutral cushioning at our apothecary.',
    icon: 'inventory_2',
  },
  {
    step: 3,
    title: 'Shipped & In Transit',
    subtitle: 'Out with our pan-India beauty courier partner.',
    icon: 'local_shipping',
  },
  {
    step: 4,
    title: 'Delivered',
    subtitle: 'Handed over safely at your delivery address.',
    icon: 'home_pin',
  },
];

const RETURN_REASONS = [
  'Damaged or leaked packaging',
  'Wrong product or shade received',
  'Skin sensitivity or not suitable',
  'Ordered by mistake / changed mind',
];

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Changed my mind / found alternative',
  'Need to change shade or size',
  'Delivery taking longer than expected',
];

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  authPrompt = null,
  user,
  orders,
  wishlistIds,
  cart,
  onClose,
  onLogin,
  onLogout,
  onRequestReturn,
  onCancelOrder,
  onToggleWishlist,
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveCartItem,
  onProceedToCheckout,
  onBrowseShop,
}) => {
  const { products: PRODUCTS } = useCatalog();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [selectedItemNames, setSelectedItemNames] = useState<string[]>([]);
  const [returnReason, setReturnReason] = useState<string>(RETURN_REASONS[0]);
  const [returnComments, setReturnComments] = useState<string>('');
  const [cancelReason, setCancelReason] = useState<string>(CANCEL_REASONS[0]);
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setAuthError(null);
      setActionError(null);
      if (orders.length > 0) {
        const firstOrder = orders[0];
        setSelectedOrderId(firstOrder.orderId);
        setSelectedItemNames(firstOrder.items.map((item) => item.name));
      }
    }
  }, [open, initialMode, orders]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [PRODUCTS, wishlistIds],
  );

  const resolvedCartItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.label === item.variantLabel) ?? product.variants[0];
        return {
          ...item,
          product,
          unitPrice: variant.price,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [PRODUCTS, cart]);

  const bagSubtotal = resolvedCartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const bagTotalCount = resolvedCartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (!open) return null;

  const activeOrder =
    orders.find((o) => o.orderId === selectedOrderId) ?? (orders.length > 0 ? orders[0] : null);

  const handleSubmitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your password.');
      return;
    }
    if (mode === 'signup') {
      if (password.length < 6) {
        setAuthError('Password must be at least 6 characters.');
        return;
      }
      if (!trimmedName && trimmedEmail.toLowerCase() !== 'neravatiabhigna29@gmail.com') {
        setAuthError('Please enter your full name.');
        return;
      }
    }

    setAuthError(null);
    setAuthSubmitting(true);
    try {
      await onLogin({
        mode,
        name: mode === 'signup' ? trimmedName || 'Customer' : undefined,
        email: trimmedEmail,
        password,
        phone: mode === 'signup' && phone.trim() ? phone.trim() : undefined,
      });
      setName('');
      setEmail('');
      setPassword('');
      setPhone('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSelectOrder = (order: OrderRecord, targetTab?: AccountTab) => {
    setSelectedOrderId(order.orderId);
    setSelectedItemNames(order.items.map((item) => item.name));
    setReturnComments('');
    setActionError(null);
    if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  const toggleSelectedItem = (itemName: string) => {
    setSelectedItemNames((prev) =>
      prev.includes(itemName) ? prev.filter((n) => n !== itemName) : [...prev, itemName],
    );
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !activeOrder ||
      activeOrder.returnInfo ||
      activeOrder.cancelInfo ||
      selectedItemNames.length === 0
    ) {
      return;
    }

    setActionError(null);
    setActionSubmitting(true);
    try {
      await onRequestReturn(activeOrder.orderId, {
        reason: returnReason,
        comments: returnComments.trim() || undefined,
        returnedItems: selectedItemNames,
      });
      setReturnComments('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to submit return request.');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleSubmitCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !activeOrder ||
      activeOrder.cancelInfo ||
      activeOrder.returnInfo ||
      selectedItemNames.length === 0
    ) {
      return;
    }

    setActionError(null);
    setActionSubmitting(true);
    try {
      await onCancelOrder(activeOrder.orderId, {
        reason: cancelReason,
        cancelledItems: selectedItemNames,
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to cancel order products.');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleBuyItemAgain = (itemName: string, variantLabel: string) => {
    const matched = PRODUCTS.find((p) => p.name.toLowerCase() === itemName.toLowerCase());
    if (matched) {
      onAddToCart(matched, variantLabel, 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Beauty Bloom Account"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          user ? 'max-w-3xl max-h-[92vh]' : 'max-w-md'
        } flex flex-col rounded-2xl bg-light-surface border border-light-outline-variant/60 shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#813A49] via-[#C24565] to-[#DF7B57] text-white shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {user ? 'person' : 'spa'}
              </span>
            </span>
            <div className="min-w-0">
              <h2 className="font-headline text-headline-sm sm:text-headline-md font-semibold text-light-on-surface truncate">
                {user ? 'My Account' : mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>
              {user && (
                <p className="font-body text-body-xs sm:text-body-sm text-light-primary font-medium truncate">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 font-label text-label-sm sm:text-label-md text-light-on-surface hover:text-light-error hover:border-light-error transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {user ? (
          <>
            {/* Unified Account Tabs: Orders, Track, Returns, Cancel, Wishlist, Bag */}
            <div className="px-4 sm:px-6 py-3 bg-light-surface-container-low border-b border-light-outline-variant/40 shrink-0 overflow-x-auto">
              <div
                role="tablist"
                aria-label="Account sections"
                className="flex items-center gap-2 min-w-max"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'orders'}
                  onClick={() => setActiveTab('orders')}
                  className={`inline-flex items-center gap-1.5 rounded-full py-2 px-3.5 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'orders'
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    inventory_2
                  </span>
                  <span>Orders ({orders.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'track'}
                  onClick={() => setActiveTab('track')}
                  className={`inline-flex items-center gap-1.5 rounded-full py-2 px-3.5 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'track'
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    local_shipping
                  </span>
                  <span>Track Delivery</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'returns'}
                  onClick={() => setActiveTab('returns')}
                  className={`inline-flex items-center gap-1.5 rounded-full py-2 px-3.5 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'returns'
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    assignment_return
                  </span>
                  <span>Returns</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'cancel'}
                  onClick={() => setActiveTab('cancel')}
                  className={`inline-flex items-center gap-1.5 rounded-full py-2 px-3.5 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'cancel'
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    cancel
                  </span>
                  <span>Cancel Product</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'wishlist'}
                  onClick={() => setActiveTab('wishlist')}
                  className={`inline-flex items-center gap-1.5 rounded-full py-2 px-3.5 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'wishlist'
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    favorite
                  </span>
                  <span>Wishlist ({wishlistProducts.length})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'bag'}
                  onClick={() => setActiveTab('bag')}
                  className={`inline-flex items-center gap-1.5 rounded-full py-2 px-3.5 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === 'bag'
                      ? 'bg-light-primary text-light-on-primary shadow-xs'
                      : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    shopping_bag
                  </span>
                  <span>Add to Bag ({bagTotalCount})</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {activeTab === 'orders' && (
                orders.length === 0 ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                        package_2
                      </span>
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      No ordered items yet
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                      Once you place an order, you can view ordered items, track delivery, cancel
                      products, or request returns right here.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onBrowseShop();
                        }}
                        className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                      >
                        Browse Formulations
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('bag')}
                        className="rounded-full border border-light-outline-variant bg-white text-light-on-surface px-6 py-2.5 font-label text-label-md hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                      >
                        View Bag ({bagTotalCount})
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {orders.map((order) => (
                      <article
                        key={order.orderId}
                        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-4 sm:p-5 flex flex-col gap-4 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/40">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-body-sm font-semibold text-light-primary">
                                {order.orderId}
                              </span>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                                  order.cancelInfo
                                    ? 'bg-light-error-container text-light-on-error-container'
                                    : order.returnInfo
                                      ? 'bg-[#FDF0E3] text-[#9A4E12]'
                                      : 'bg-[#E7F2EB] text-[#175C33]'
                                }`}
                              >
                                {order.cancelInfo
                                  ? 'Cancelled'
                                  : order.returnInfo
                                    ? order.returnInfo.status
                                    : order.status}
                              </span>
                            </div>
                            <p className="font-body text-body-xs text-light-on-surface-variant mt-1">
                              Ordered on {order.createdAt} · {order.paymentMethod} · Deliver to{' '}
                              {order.city} ({order.pinCode})
                            </p>
                          </div>
                          <span className="font-title text-title-md font-semibold text-light-on-surface tabular-nums">
                            {formatInr(order.total)}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3">
                          {order.items.map((item, idx) => {
                            const isCancelledItem =
                              order.cancelInfo?.cancelledItems.includes(item.name) ?? false;
                            return (
                              <div
                                key={`${order.orderId}-${idx}`}
                                className="flex items-center gap-3"
                              >
                                <div className="w-14 h-16 rounded-lg bg-champagne-tint overflow-hidden shrink-0 border border-light-outline-variant/40">
                                  <StoreImage
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4
                                      className={`font-caveat text-xl font-bold leading-tight truncate ${
                                        isCancelledItem
                                          ? 'line-through text-light-on-surface-variant'
                                          : 'text-light-on-surface'
                                      }`}
                                    >
                                      {item.name}
                                    </h4>
                                    {isCancelledItem && (
                                      <span className="font-label text-[10px] px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container">
                                        Cancelled
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-body text-body-xs text-light-on-surface-variant">
                                    {item.variantLabel} · Qty {item.quantity} ·{' '}
                                    {formatInr(item.price * item.quantity)}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleBuyItemAgain(item.name, item.variantLabel)}
                                  className="inline-flex items-center gap-1 rounded-full bg-light-primary/10 text-light-primary hover:bg-light-primary hover:text-white px-3 py-1.5 font-label text-label-sm font-semibold transition-colors cursor-pointer shrink-0"
                                >
                                  <span
                                    className="material-symbols-outlined text-[15px]"
                                    aria-hidden="true"
                                  >
                                    add_shopping_cart
                                  </span>
                                  <span>Add to Bag</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant/30">
                          {!order.cancelInfo && (
                            <button
                              type="button"
                              onClick={() => handleSelectOrder(order, 'track')}
                              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                local_shipping
                              </span>
                              <span>Track Delivery</span>
                            </button>
                          )}

                          {!order.cancelInfo && (
                            <button
                              type="button"
                              onClick={() => handleSelectOrder(order, 'returns')}
                              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                assignment_return
                              </span>
                              <span>{order.returnInfo ? 'View Return' : 'Return Product'}</span>
                            </button>
                          )}

                          {!order.returnInfo && (
                            <button
                              type="button"
                              onClick={() => handleSelectOrder(order, 'cancel')}
                              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-error hover:text-light-error transition-colors cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-[16px]"
                                aria-hidden="true"
                              >
                                cancel
                              </span>
                              <span>{order.cancelInfo ? 'Cancelled' : 'Cancel Product'}</span>
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )
              )}

              {activeTab === 'track' && (
                orders.length === 0 || !activeOrder ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                        local_shipping
                      </span>
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      No active deliveries to track
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                      Place an order from your bag or browse products to see live shipment
                      milestones here.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {orders.length > 1 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          Select Order:
                        </span>
                        {orders.map((order) => (
                          <button
                            key={`pick-track-${order.orderId}`}
                            type="button"
                            onClick={() => handleSelectOrder(order)}
                            className={`px-3 py-1 rounded-full font-mono text-body-xs border transition-colors cursor-pointer ${
                              activeOrder.orderId === order.orderId
                                ? 'bg-light-primary text-light-on-primary border-light-primary'
                                : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                            }`}
                          >
                            {order.orderId}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="rounded-xl bg-champagne-tint/65 border border-light-outline-variant/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider font-semibold">
                          Tracking ID: {activeOrder.trackingNumber ?? `TRK-${activeOrder.orderId}`}
                        </span>
                        <h3 className="font-headline text-headline-sm text-light-on-surface mt-0.5">
                          {activeOrder.cancelInfo
                            ? 'Order Cancelled'
                            : activeOrder.returnInfo
                              ? `Return ${activeOrder.returnInfo.status}`
                              : activeOrder.status}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          Destination: {activeOrder.address}, {activeOrder.city} —{' '}
                          {activeOrder.pinCode}
                        </p>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <span className="font-label text-label-sm text-light-on-surface-variant block">
                          {activeOrder.cancelInfo ? 'Cancelled On' : 'Estimated Delivery'}
                        </span>
                        <span className="font-title text-title-md font-semibold text-light-primary">
                          {activeOrder.cancelInfo
                            ? activeOrder.cancelInfo.cancelledAt
                            : (activeOrder.estimatedDelivery ?? 'Within 3–5 business days')}
                        </span>
                      </div>
                    </div>

                    {!activeOrder.cancelInfo && (
                      <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
                        <div className="flex flex-col gap-4">
                          {TRACKING_STAGES.map((stage) => {
                            const currentStep = activeOrder.trackingStep ?? 2;
                            const completed = stage.step <= currentStep;
                            const isCurrent = stage.step === currentStep;
                            return (
                              <div key={stage.step} className="flex items-start gap-3.5">
                                <span
                                  className={`inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 ${
                                    completed
                                      ? 'bg-light-tertiary text-white'
                                      : 'bg-light-surface-container text-light-on-surface-variant'
                                  }`}
                                >
                                  <span
                                    className="material-symbols-outlined text-[18px]"
                                    aria-hidden="true"
                                  >
                                    {stage.icon}
                                  </span>
                                </span>
                                <div className="flex-1 pb-2 border-b border-light-outline-variant/30 last:border-b-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-title text-body-md font-semibold text-light-on-surface">
                                      {stage.title}
                                    </h4>
                                    {isCurrent && (
                                      <span className="px-2 py-0.5 rounded-full bg-light-tertiary/15 text-light-tertiary font-label text-label-sm">
                                        Current Stage
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                                    {stage.subtitle}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}

              {activeTab === 'returns' && (
                orders.length === 0 || !activeOrder ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                        assignment_return
                      </span>
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      No orders available to return
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                      Completed orders can be returned within 15 days with free doorstep pickup.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {orders.length > 1 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          Select Order:
                        </span>
                        {orders.map((order) => (
                          <button
                            key={`pick-return-${order.orderId}`}
                            type="button"
                            onClick={() => handleSelectOrder(order)}
                            className={`px-3 py-1 rounded-full font-mono text-body-xs border transition-colors cursor-pointer ${
                              activeOrder.orderId === order.orderId
                                ? 'bg-light-primary text-light-on-primary border-light-primary'
                                : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                            }`}
                          >
                            {order.orderId}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeOrder.cancelInfo ? (
                      <div className="rounded-xl bg-light-error-container/40 border border-light-error/30 p-5">
                        <p className="font-body text-body-md text-light-on-surface">
                          Order <span className="font-mono font-semibold">{activeOrder.orderId}</span>{' '}
                          has already been cancelled and cannot be returned.
                        </p>
                      </div>
                    ) : activeOrder.returnInfo ? (
                      <div className="rounded-xl bg-[#FDF5ED] border border-[#E7C6A5] p-5 flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-[#9A4E12]">
                          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                            assignment_turned_in
                          </span>
                          <h3 className="font-headline text-headline-sm font-semibold">
                            Return Request Confirmed — {activeOrder.returnInfo.status}
                          </h3>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface">
                          Your return for order{' '}
                          <span className="font-mono font-semibold">{activeOrder.orderId}</span> was
                          submitted on {activeOrder.returnInfo.requestedAt}. Our courier partner
                          will pick up the items within 48 hours.
                        </p>
                        <div className="rounded-lg bg-white/90 border border-[#E7C6A5]/60 p-3.5 text-body-sm font-body flex flex-col gap-1">
                          <p>
                            <span className="font-semibold">Items:</span>{' '}
                            {activeOrder.returnInfo.returnedItems.join(', ')}
                          </p>
                          <p>
                            <span className="font-semibold">Reason:</span>{' '}
                            {activeOrder.returnInfo.reason}
                          </p>
                          <p>
                            <span className="font-semibold">Estimated Refund:</span>{' '}
                            {formatInr(activeOrder.returnInfo.refundAmount)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSubmitReturn}
                        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-4"
                      >
                        <div>
                          <h3 className="font-headline text-headline-sm font-semibold text-light-on-surface">
                            Return Products from Order{' '}
                            <span className="font-mono text-light-primary">
                              {activeOrder.orderId}
                            </span>
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                            Easy 15-day return window · Free doorstep pickup.
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="font-label text-label-md text-light-on-surface">
                            Select products to return
                          </span>
                          {activeOrder.items.map((item, idx) => {
                            const checked = selectedItemNames.includes(item.name);
                            return (
                              <label
                                key={`ret-item-${idx}`}
                                className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                                  checked
                                    ? 'border-light-primary bg-blush-tint/30'
                                    : 'border-light-outline-variant/60 bg-light-surface'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSelectedItem(item.name)}
                                  className="w-4 h-4 accent-light-primary cursor-pointer"
                                />
                                <div className="w-10 h-12 rounded bg-champagne-tint overflow-hidden shrink-0">
                                  <StoreImage
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span className="font-caveat text-xl font-bold text-light-on-surface block leading-tight truncate">
                                    {item.name}
                                  </span>
                                  <span className="font-body text-body-xs text-light-on-surface-variant">
                                    {item.variantLabel} · Qty {item.quantity}
                                  </span>
                                </div>
                                <span className="font-label text-label-md text-light-on-surface tabular-nums">
                                  {formatInr(item.price * item.quantity)}
                                </span>
                              </label>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="account-return-reason"
                            className="font-label text-label-md text-light-on-surface"
                          >
                            Reason for return
                          </label>
                          <select
                            id="account-return-reason"
                            value={returnReason}
                            onChange={(e) => setReturnReason(e.target.value)}
                            className="rounded-lg border border-light-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                          >
                            {RETURN_REASONS.map((reason) => (
                              <option key={reason} value={reason}>
                                {reason}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="account-return-comments"
                            className="font-label text-label-md text-light-on-surface"
                          >
                            Additional details (Optional)
                          </label>
                          <textarea
                            id="account-return-comments"
                            rows={2}
                            value={returnComments}
                            onChange={(e) => setReturnComments(e.target.value)}
                            placeholder="Any pickup instructions or feedback..."
                            className="rounded-lg border border-light-outline-variant bg-white px-3.5 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                          />
                        </div>

                        {actionError && (
                          <p className="rounded-lg bg-light-error-container/40 px-3 py-2 font-body text-body-sm text-light-error">
                            {actionError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={selectedItemNames.length === 0 || actionSubmitting}
                          className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg font-semibold hover:bg-light-primary-container disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          {actionSubmitting ? 'Submitting Return...' : 'Submit Return Request'}
                        </button>
                      </form>
                    )}
                  </div>
                )
              )}

              {activeTab === 'cancel' && (
                orders.length === 0 || !activeOrder ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                        cancel
                      </span>
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      No orders to cancel
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                      Active orders that have not yet been delivered can be cancelled from here.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {orders.length > 1 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          Select Order:
                        </span>
                        {orders.map((order) => (
                          <button
                            key={`pick-cancel-${order.orderId}`}
                            type="button"
                            onClick={() => handleSelectOrder(order)}
                            className={`px-3 py-1 rounded-full font-mono text-body-xs border transition-colors cursor-pointer ${
                              activeOrder.orderId === order.orderId
                                ? 'bg-light-primary text-light-on-primary border-light-primary'
                                : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                            }`}
                          >
                            {order.orderId}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeOrder.returnInfo ? (
                      <div className="rounded-xl bg-[#FDF5ED] border border-[#E7C6A5] p-5">
                        <p className="font-body text-body-md text-light-on-surface">
                          Order <span className="font-mono font-semibold">{activeOrder.orderId}</span>{' '}
                          already has a return request in progress.
                        </p>
                      </div>
                    ) : activeOrder.cancelInfo ? (
                      <div className="rounded-xl bg-light-error-container/35 border border-light-error/35 p-5 flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-light-error">
                          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                            cancel
                          </span>
                          <h3 className="font-headline text-headline-sm font-semibold">
                            Cancellation Confirmed
                          </h3>
                        </div>
                        <p className="font-body text-body-md text-light-on-surface">
                          Cancelled on {activeOrder.cancelInfo.cancelledAt} for order{' '}
                          <span className="font-mono font-semibold">{activeOrder.orderId}</span>.
                        </p>
                        <div className="rounded-lg bg-white/90 border border-light-error/25 p-3.5 text-body-sm font-body flex flex-col gap-1">
                          <p>
                            <span className="font-semibold">Cancelled Products:</span>{' '}
                            {activeOrder.cancelInfo.cancelledItems.join(', ')}
                          </p>
                          <p>
                            <span className="font-semibold">Reason:</span>{' '}
                            {activeOrder.cancelInfo.reason}
                          </p>
                          <p>
                            <span className="font-semibold">Refund Amount:</span>{' '}
                            {formatInr(activeOrder.cancelInfo.refundAmount)} (processed within 3–5
                            business days)
                          </p>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSubmitCancel}
                        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5 flex flex-col gap-4"
                      >
                        <div>
                          <h3 className="font-headline text-headline-sm font-semibold text-light-on-surface">
                            Cancel Products from Order{' '}
                            <span className="font-mono text-light-primary">
                              {activeOrder.orderId}
                            </span>
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                            Instant cancellation before dispatch with full refund for prepaid orders.
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="font-label text-label-md text-light-on-surface">
                            Select products to cancel
                          </span>
                          {activeOrder.items.map((item, idx) => {
                            const checked = selectedItemNames.includes(item.name);
                            return (
                              <label
                                key={`cancel-item-${idx}`}
                                className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                                  checked
                                    ? 'border-light-error bg-light-error-container/25'
                                    : 'border-light-outline-variant/60 bg-light-surface'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSelectedItem(item.name)}
                                  className="w-4 h-4 accent-light-error cursor-pointer"
                                />
                                <div className="w-10 h-12 rounded bg-champagne-tint overflow-hidden shrink-0">
                                  <StoreImage
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span className="font-caveat text-xl font-bold text-light-on-surface block leading-tight truncate">
                                    {item.name}
                                  </span>
                                  <span className="font-body text-body-xs text-light-on-surface-variant">
                                    {item.variantLabel} · Qty {item.quantity}
                                  </span>
                                </div>
                                <span className="font-label text-label-md text-light-on-surface tabular-nums">
                                  {formatInr(item.price * item.quantity)}
                                </span>
                              </label>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="account-cancel-reason"
                            className="font-label text-label-md text-light-on-surface"
                          >
                            Reason for cancellation
                          </label>
                          <select
                            id="account-cancel-reason"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="rounded-lg border border-light-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                          >
                            {CANCEL_REASONS.map((reason) => (
                              <option key={reason} value={reason}>
                                {reason}
                              </option>
                            ))}
                          </select>
                        </div>

                        {actionError && (
                          <p className="rounded-lg bg-light-error-container/40 px-3 py-2 font-body text-body-sm text-light-error">
                            {actionError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={selectedItemNames.length === 0 || actionSubmitting}
                          className="w-full rounded-full bg-light-error text-white py-3 font-label text-label-lg font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                        >
                          {actionSubmitting ? 'Cancelling...' : 'Confirm Product Cancellation'}
                        </button>
                      </form>
                    )}
                  </div>
                )
              )}

              {activeTab === 'wishlist' && (
                wishlistProducts.length === 0 ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                        favorite
                      </span>
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      Your wishlist is empty
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                      Tap the heart icon on any Beauty Bloom product to save your favorites here.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBrowseShop();
                      }}
                      className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                    >
                      Explore Products
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {wishlistProducts.map((product) => (
                      <div
                        key={`acct-wish-${product.id}`}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-3.5 shadow-2xs"
                      >
                        <div className="w-16 h-20 rounded-lg bg-champagne-tint overflow-hidden shrink-0">
                          <StoreImage
                            src={product.image}
                            alt={product.alt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          {Boolean(product.brand?.trim()) &&
                            (product.brand || '').trim().toLowerCase() !==
                              (product.name || '').trim().toLowerCase() && (
                              <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                                {product.brand}
                              </span>
                            )}
                          <h4 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface leading-tight truncate">
                            {product.name}
                          </h4>
                          <p className="font-label text-label-md text-light-on-surface tabular-nums mt-0.5">
                            {formatInr(product.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(product);
                              onToggleWishlist(product.id);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                          >
                            <span
                              className="material-symbols-outlined text-[16px]"
                              aria-hidden="true"
                            >
                              shopping_bag
                            </span>
                            <span>Add to Bag</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            className="rounded-full border border-light-outline-variant px-3 py-2 font-label text-label-sm text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {activeTab === 'bag' && (
                resolvedCartItems.length === 0 ? (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                      <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                        shopping_bag
                      </span>
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      Your bag is empty
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                      Add serums, sunscreens, haircare, or makeup to your bag for fast checkout.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBrowseShop();
                      }}
                      className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                    >
                      Browse Formulations
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3">
                      {resolvedCartItems.map((item) => (
                        <div
                          key={`acct-bag-${item.productId}-${item.variantLabel}`}
                          className="flex items-center gap-3.5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-3.5 shadow-2xs"
                        >
                          <div className="w-16 h-20 rounded-lg bg-champagne-tint overflow-hidden shrink-0">
                            <StoreImage
                              src={item.product.image}
                              alt={item.product.alt}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface leading-tight truncate">
                              {item.product.name}
                            </h4>
                            <p className="font-body text-body-xs text-light-on-surface-variant">
                              {item.variantLabel}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-white">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity of ${item.product.name}`}
                                  onClick={() =>
                                    onUpdateCartQuantity(item.productId, item.variantLabel, -1)
                                  }
                                  className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="px-2 font-label text-label-sm tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase quantity of ${item.product.name}`}
                                  onClick={() =>
                                    onUpdateCartQuantity(item.productId, item.variantLabel, 1)
                                  }
                                  className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveCartItem(item.productId, item.variantLabel)}
                                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-error cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                          <span className="font-label text-label-md font-semibold text-light-on-surface tabular-nums shrink-0">
                            {formatInr(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl bg-champagne-tint/55 border border-light-outline-variant/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          Bag Subtotal ({bagTotalCount} {bagTotalCount === 1 ? 'item' : 'items'})
                        </span>
                        <p className="font-headline text-headline-sm font-semibold text-light-on-surface tabular-nums">
                          {formatInr(bagSubtotal)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onProceedToCheckout();
                        }}
                        className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-md font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </>
        ) : (
          <div className="p-gutter-lg">
            {authPrompt && (
              <div
                role="status"
                className="mb-gutter-md rounded-xl bg-blush-tint/80 border border-light-primary/25 px-3.5 py-2.5 flex items-start gap-2.5"
              >
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  lock_open
                </span>
                <p className="font-body text-body-sm text-light-on-surface leading-snug">
                  {authPrompt}
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container-low mb-gutter-md">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setAuthError(null);
                  setShowPassword(false);
                }}
                className={`rounded-full py-2 font-label text-label-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setAuthError(null);
                  setShowPassword(false);
                }}
                className={`rounded-full py-2 font-label text-label-md transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmitAuth} noValidate className="flex flex-col gap-gutter-md">
              {mode === 'signup' && (
                <div className="flex flex-col gap-1">
                  <label htmlFor="auth-name" className="font-label text-label-md text-light-on-surface">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Riya Kapoor"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label htmlFor="auth-email" className="font-label text-label-md text-light-on-surface">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="auth-password" className="font-label text-label-md text-light-on-surface">
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'signup' ? 6 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Create a password (min 6 chars)' : 'Enter your password'}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest pl-3.5 pr-11 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div className="flex flex-col gap-1">
                  <label htmlFor="auth-phone" className="font-label text-label-md text-light-on-surface">
                    Mobile Number (Optional)
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg bg-light-error-container/40 border border-light-error/30 px-3.5 py-2.5 font-body text-body-sm text-light-error flex flex-col gap-2"
                >
                  <p>{authError}</p>
                  {mode === 'login' && authError.toLowerCase().includes('create account') && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setAuthError(null);
                      }}
                      className="self-start font-label text-label-md text-light-primary underline underline-offset-2 hover:text-light-primary-container cursor-pointer"
                    >
                      Switch to Create Account with this email →
                    </button>
                  )}
                  {mode === 'signup' && authError.toLowerCase().includes('already exists') && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setAuthError(null);
                      }}
                      className="self-start font-label text-label-md text-light-primary underline underline-offset-2 hover:text-light-primary-container cursor-pointer"
                    >
                      Switch to Sign In with this email →
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="mt-1 w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? mode === 'login'
                    ? 'Signing In...'
                    : 'Creating Account...'
                  : mode === 'login'
                    ? 'Sign In to Beauty Bloom'
                    : 'Create Beauty Bloom Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
