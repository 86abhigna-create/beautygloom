import React, { useEffect, useMemo, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { CartItem, OrderRecord, UserAccount } from '../types/store';
import { formatInr } from './ProductCard';
import { StoreImage } from './StoreImage';

export interface CheckoutSubmission {
  items: CartItem[];
  promoCode?: string | null;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pinCode: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
}

interface CartDrawerProps {
  open: boolean;
  initialStep?: 'bag' | 'checkout';
  items: CartItem[];
  user: UserAccount | null;
  isAuthenticated?: boolean;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantLabel: string, delta: number) => void;
  onRemoveItem: (productId: string, variantLabel: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (payload: CheckoutSubmission) => Promise<OrderRecord>;
  onBrowseShop: () => void;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
}

const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 79;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  initialStep = 'bag',
  items,
  user,
  isAuthenticated = Boolean(user),
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onBrowseShop,
  onOpenAuth,
}) => {
  const { products: PRODUCTS, promoCodes: PROMO_CODES } = useCatalog();
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>(initialStep);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setCheckoutError(null);
    }
  }, [open, initialStep]);

  // Checkout fields
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const resolvedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.label === item.variantLabel) ?? product.variants[0];
        return {
          ...item,
          product,
          unitPrice: variant.price,
          lineTotal: variant.price * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [PRODUCTS, items]);

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const promoMeta = appliedPromo ? PROMO_CODES[appliedPromo] : null;
  const discount = promoMeta ? Math.round((subtotal * promoMeta.discountPercent) / 100) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const grandTotal = afterDiscount + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('Try BLOOM10 or GLOW20 for seasonal savings.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedItems.length === 0 || placingOrder) return;

    setCheckoutError(null);
    setPlacingOrder(true);
    try {
      const record = await onPlaceOrder({
        items: resolvedItems.map((i) => ({
          productId: i.productId,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
        })),
        promoCode: appliedPromo,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        pinCode: pinCode.trim(),
        paymentMethod,
      });

      setLastOrder(record);
      onClearCart();
      setStep('confirmed');
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to confirm order. Please try again.',
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md bg-light-surface h-full flex flex-col shadow-2xl border-l border-light-outline-variant/60"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-gutter-lg py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-light-surface-container-low text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
            )}
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {step === 'bag'
                ? 'Your Shopping Bag'
                : step === 'checkout'
                  ? 'Express Checkout'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Free shipping banner */}
        {step === 'bag' && resolvedItems.length > 0 && (
          <div className="px-gutter-lg py-2.5 bg-champagne-tint border-b border-light-outline-variant/40">
            <p className="font-label text-label-md text-light-on-surface text-center">
              {remainingForFreeShipping === 0
                ? 'You have unlocked complimentary pan-India shipping'
                : `Add ${formatInr(remainingForFreeShipping)} more for complimentary shipping`}
            </p>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-light-outline-variant/40 overflow-hidden">
              <div
                className="h-full bg-light-primary transition-all duration-300 rounded-full"
                style={{
                  width: `${Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-gutter-lg py-gutter-md">
          {step === 'confirmed' && lastOrder ? (
            <div className="py-6 flex flex-col gap-gutter-md">
              <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/50 p-gutter-lg text-center flex flex-col items-center gap-2">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-tertiary/10 text-light-tertiary mb-1">
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    check_circle
                  </span>
                </span>
                <span className="font-mono text-body-sm text-light-secondary">{lastOrder.orderId}</span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Thank you, {lastOrder.customerName}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {lastOrder.status}. A confirmation has been recorded for {lastOrder.city} (
                  {lastOrder.pinCode}).
                </p>
              </div>

              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-gutter-md flex flex-col gap-2">
                <h4 className="font-label text-label-md text-light-on-surface uppercase tracking-wider">
                  Receipt Summary
                </h4>
                <ul className="divide-y divide-light-outline-variant/40">
                  {lastOrder.items.map((item) => (
                    <li
                      key={`${item.name}-${item.variantLabel}`}
                      className="py-2 flex items-center justify-between gap-2 text-body-sm"
                    >
                      <span className="text-light-on-surface">
                        {item.name} ({item.variantLabel}) × {item.quantity}
                      </span>
                      <span className="font-label tabular-nums text-light-on-surface">
                        {formatInr(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-light-outline-variant/50 pt-2 flex items-center justify-between font-label text-label-lg text-light-on-surface">
                  <span>Total ({lastOrder.paymentMethod})</span>
                  <span className="tabular-nums">{formatInr(lastOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Continue Exploring Beauty Bloom
              </button>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-gutter-md py-12">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-champagne-tint text-light-primary">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  shopping_bag
                </span>
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {!isAuthenticated ? 'Sign in to add products to your bag' : 'Your bag is currently empty'}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
                {!isAuthenticated
                  ? 'Please sign in, create an account, or sign in as owner to add formulations to your shopping bag.'
                  : 'Discover clean, dermatologically tested serums, sunscreens, and colour rituals.'}
              </p>
              {!isAuthenticated && onOpenAuth ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth('login');
                    }}
                    className="rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth('signup');
                    }}
                    className="rounded-full border border-light-primary text-light-primary bg-light-surface-container-lowest px-6 py-2.5 font-label text-label-lg hover:bg-blush-tint/50 transition-colors cursor-pointer"
                  >
                    Sign Up
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBrowseShop();
                  }}
                  className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  Browse Formulations
                </button>
              )}
            </div>
          ) : step === 'bag' ? (
            <div className="flex flex-col gap-gutter-md">
              {resolvedItems.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="flex gap-gutter-md pb-gutter-md border-b border-light-outline-variant/40"
                >
                  <div className="w-20 h-24 rounded-md bg-champagne-tint overflow-hidden shrink-0">
                    <StoreImage
                      src={item.product.image}
                      alt={item.product.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface leading-tight">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId, item.variantLabel)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {item.variantLabel}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => onUpdateQuantity(item.productId, item.variantLabel, -1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <span className="w-7 text-center font-label text-label-md tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => onUpdateQuantity(item.productId, item.variantLabel, 1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        {formatInr(item.lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo code */}
              <form onSubmit={handleApplyPromo} className="pt-1 flex flex-col gap-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError('');
                    }}
                    placeholder="Promo code (e.g. BLOOM10)"
                    className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <button
                    type="submit"
                    className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-label text-label-md text-light-on-surface hover:bg-light-surface-variant transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p className="font-body text-body-sm text-light-secondary">{promoError}</p>
                )}
                {promoMeta && (
                  <div className="flex items-center justify-between font-label text-label-md text-light-tertiary">
                    <span>Applied: {appliedPromo} ({promoMeta.label})</span>
                    <button
                      type="button"
                      onClick={() => setAppliedPromo(null)}
                      className="underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>
            </div>
          ) : (
            /* Checkout Form */
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <label htmlFor="chk-name" className="font-label text-label-md text-light-on-surface">
                  Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ananya Deshmukh"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="chk-phone" className="font-label text-label-md text-light-on-surface">
                  Mobile Number
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  pattern="[0-9+\-\s]{10,15}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="chk-address" className="font-label text-label-md text-light-on-surface">
                  Delivery Address
                </label>
                <textarea
                  id="chk-address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat 402, Rosewood Residency, Bandra West"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="chk-city" className="font-label text-label-md text-light-on-surface">
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="chk-pin" className="font-label text-label-md text-light-on-surface">
                    PIN Code
                  </label>
                  <input
                    id="chk-pin"
                    type="text"
                    required
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="400050"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <span className="font-label text-label-md text-light-on-surface">Payment Method</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['UPI', 'Card', 'COD'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-lg py-2.5 px-2 border font-label text-label-md transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'border-light-primary bg-light-surface-variant text-light-on-surface'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                      }`}
                    >
                      {method === 'COD' ? 'Cash on Delivery' : method}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {step !== 'confirmed' && resolvedItems.length > 0 && (
          <div className="p-gutter-lg border-t border-light-outline-variant/50 bg-light-surface-container-lowest flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 text-body-sm">
              <div className="flex justify-between text-light-on-surface-variant">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-light-tertiary">
                  <span>Promo Savings ({appliedPromo})</span>
                  <span className="tabular-nums">−{formatInr(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-light-on-surface-variant">
                <span>Pan-India Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Complimentary' : formatInr(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant/40 font-label text-label-lg text-light-on-surface">
                <span>Total</span>
                <span className="tabular-nums">{formatInr(grandTotal)}</span>
              </div>
            </div>

            {step === 'checkout' && checkoutError && (
              <p
                role="alert"
                className="rounded-lg bg-light-error-container/40 border border-light-error/30 px-3 py-2 font-body text-body-sm text-light-error"
              >
                {checkoutError}
              </p>
            )}

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Proceed to Checkout · {formatInr(grandTotal)}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={placingOrder}
                className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer"
              >
                {placingOrder ? 'Confirming Order...' : `Confirm Order · ${formatInr(grandTotal)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
