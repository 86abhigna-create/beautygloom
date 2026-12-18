import React, { useEffect, useState } from 'react';
import type { OrderRecord, OrderReturnInfo, UserAccount } from '../types/store';
import { formatInr } from './ProductCard';
import { StoreImage } from './StoreImage';

interface OrdersReturnsModalProps {
  open: boolean;
  user: UserAccount | null;
  orders: OrderRecord[];
  initialTab?: 'orders' | 'track' | 'returns';
  onClose: () => void;
  onRequestReturn: (orderId: string, returnInfo: OrderReturnInfo) => void;
  onBrowseShop: () => void;
  onOpenCart: () => void;
}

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

export const OrdersReturnsModal: React.FC<OrdersReturnsModalProps> = ({
  open,
  user,
  orders,
  initialTab = 'orders',
  onClose,
  onRequestReturn,
  onBrowseShop,
  onOpenCart,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'track' | 'returns'>(initialTab);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [selectedItemNames, setSelectedItemNames] = useState<string[]>([]);
  const [returnReason, setReturnReason] = useState<string>(RETURN_REASONS[0]);
  const [returnComments, setReturnComments] = useState<string>('');

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      if (orders.length > 0) {
        const firstOrder = orders[0];
        setSelectedOrderId(firstOrder.orderId);
        setSelectedItemNames(firstOrder.items.map((item) => item.name));
      }
    }
  }, [open, initialTab, orders]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !user) return null;

  const activeOrder =
    orders.find((o) => o.orderId === selectedOrderId) ?? (orders.length > 0 ? orders[0] : null);

  const handleSelectOrder = (order: OrderRecord, targetTab?: 'orders' | 'track' | 'returns') => {
    setSelectedOrderId(order.orderId);
    setSelectedItemNames(order.items.map((item) => item.name));
    setReturnComments('');
    if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  const toggleReturnItem = (itemName: string) => {
    setSelectedItemNames((prev) =>
      prev.includes(itemName) ? prev.filter((name) => name !== itemName) : [...prev, itemName],
    );
  };

  const handleSubmitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || activeOrder.returnInfo || selectedItemNames.length === 0) return;

    const refundAmount = activeOrder.items
      .filter((item) => selectedItemNames.includes(item.name))
      .reduce((sum, item) => sum + item.price * item.quantity, 0);

    onRequestReturn(activeOrder.orderId, {
      requestedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      reason: returnReason,
      comments: returnComments.trim() || undefined,
      returnedItems: selectedItemNames,
      status: 'Pickup Scheduled',
      refundAmount: refundAmount > 0 ? refundAmount : activeOrder.total,
    });
    setReturnComments('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Orders, Delivery Tracking & Returns"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-light-surface border border-light-outline-variant/60 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary/10 text-light-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                local_shipping
              </span>
            </span>
            <div>
              <h2 className="font-headline text-headline-sm sm:text-headline-md font-semibold text-light-on-surface">
                Orders, Tracking &amp; Returns
              </h2>
              <p className="font-body text-body-xs sm:text-body-sm text-light-on-surface-variant">
                Signed in as {user.name} · {orders.length}{' '}
                {orders.length === 1 ? 'order' : 'orders'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders and returns"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Unified 3-in-1 Tabs */}
        <div className="px-5 sm:px-6 py-3 bg-light-surface-container-low border-b border-light-outline-variant/40 shrink-0">
          <div
            role="tablist"
            aria-label="Order management sections"
            className="grid grid-cols-3 gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-light-primary text-light-on-primary shadow-xs'
                  : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                inventory_2
              </span>
              <span>Ordered Items</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'track'}
              onClick={() => setActiveTab('track')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-light-primary text-light-on-primary shadow-xs'
                  : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                local_shipping
              </span>
              <span>Track Delivery</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'returns'}
              onClick={() => setActiveTab('returns')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 font-label text-label-sm sm:text-label-md font-semibold transition-all cursor-pointer ${
                activeTab === 'returns'
                  ? 'bg-light-primary text-light-on-primary shadow-xs'
                  : 'bg-white text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                assignment_return
              </span>
              <span>Return Products</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {orders.length === 0 ? (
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
                Once you place an order, you can view all ordered items, track live delivery status, and request hassle-free returns right here.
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
                  Browse Products
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="rounded-full border border-light-outline-variant bg-white text-light-on-surface px-6 py-2.5 font-label text-label-md hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                >
                  Open Shopping Bag
                </button>
              </div>
            </div>
          ) : activeTab === 'orders' ? (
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
                            order.returnInfo
                              ? 'bg-[#FDF0E3] text-[#9A4E12]'
                              : 'bg-[#E7F2EB] text-[#175C33]'
                          }`}
                        >
                          {order.returnInfo ? order.returnInfo.status : order.status}
                        </span>
                      </div>
                      <p className="font-body text-body-xs text-light-on-surface-variant mt-1">
                        Ordered on {order.createdAt} · {order.paymentMethod} · Deliver to{' '}
                        {order.city} ({order.pinCode})
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-title text-title-md font-semibold text-light-on-surface tabular-nums">
                        {formatInr(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* Ordered Product Rows */}
                  <div className="flex flex-col gap-3">
                    {order.items.map((item, idx) => (
                      <div key={`${order.orderId}-${idx}`} className="flex items-center gap-3">
                        <div className="w-14 h-16 rounded-lg bg-champagne-tint overflow-hidden shrink-0 border border-light-outline-variant/40">
                          <StoreImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-caveat text-xl font-bold text-light-on-surface leading-tight truncate">
                            {item.name}
                          </h4>
                          <p className="font-body text-body-xs text-light-on-surface-variant">
                            {item.variantLabel} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-label text-label-md text-light-on-surface tabular-nums shrink-0">
                          {formatInr(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Order Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant/30">
                    <button
                      type="button"
                      onClick={() => handleSelectOrder(order, 'track')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        local_shipping
                      </span>
                      <span>Track Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectOrder(order, 'returns')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        assignment_return
                      </span>
                      <span>{order.returnInfo ? 'View Return Status' : 'Return Product'}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : activeTab === 'track' && activeOrder ? (
            <div className="flex flex-col gap-5">
              {/* Order Picker */}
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

              {/* Tracking Summary Banner */}
              <div className="rounded-xl bg-champagne-tint/65 border border-light-outline-variant/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider font-semibold">
                    Tracking ID: {activeOrder.trackingNumber ?? `TRK-${activeOrder.orderId}`}
                  </span>
                  <h3 className="font-headline text-headline-sm text-light-on-surface mt-0.5">
                    {activeOrder.returnInfo
                      ? `Return ${activeOrder.returnInfo.status}`
                      : activeOrder.status}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    Destination: {activeOrder.address}, {activeOrder.city} — {activeOrder.pinCode}
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    Estimated Delivery
                  </span>
                  <span className="font-title text-title-md font-semibold text-light-primary">
                    {activeOrder.estimatedDelivery ?? 'Within 3–5 business days'}
                  </span>
                </div>
              </div>

              {/* Delivery Timeline */}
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
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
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
            </div>
          ) : activeTab === 'returns' && activeOrder ? (
            <div className="flex flex-col gap-5">
              {/* Order Picker */}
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

              {activeOrder.returnInfo ? (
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
                    submitted on {activeOrder.returnInfo.requestedAt}. Our courier partner will pick
                    up the items within 48 hours.
                  </p>
                  <div className="rounded-lg bg-white/90 border border-[#E7C6A5]/60 p-3.5 text-body-sm font-body flex flex-col gap-1">
                    <p>
                      <span className="font-semibold">Items to return:</span>{' '}
                      {activeOrder.returnInfo.returnedItems.join(', ')}
                    </p>
                    <p>
                      <span className="font-semibold">Reason:</span> {activeOrder.returnInfo.reason}
                    </p>
                    <p>
                      <span className="font-semibold">Estimated Refund:</span>{' '}
                      {formatInr(activeOrder.returnInfo.refundAmount)} (to original payment method)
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
                      <span className="font-mono text-light-primary">{activeOrder.orderId}</span>
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                      Easy 15-day return window · Free doorstep pickup.
                    </p>
                  </div>

                  {/* Item Checkboxes */}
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
                            onChange={() => toggleReturnItem(item.name)}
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

                  {/* Reason */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="return-reason"
                      className="font-label text-label-md text-light-on-surface"
                    >
                      Reason for return
                    </label>
                    <select
                      id="return-reason"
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

                  {/* Optional Note */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="return-comments"
                      className="font-label text-label-md text-light-on-surface"
                    >
                      Additional details (Optional)
                    </label>
                    <textarea
                      id="return-comments"
                      rows={2}
                      value={returnComments}
                      onChange={(e) => setReturnComments(e.target.value)}
                      placeholder="Any pickup instructions or feedback..."
                      className="rounded-lg border border-light-outline-variant bg-white px-3.5 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={selectedItemNames.length === 0}
                    className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg font-semibold hover:bg-light-primary-container disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    Submit Return Request
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
