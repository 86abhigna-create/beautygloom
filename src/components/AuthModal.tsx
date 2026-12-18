import React, { useEffect, useState } from 'react';
import type { OrderRecord, UserAccount } from '../types/store';
import { formatInr } from './ProductCard';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  user: UserAccount | null;
  orders: OrderRecord[];
  onClose: () => void;
  onLogin: (user: UserAccount) => void;
  onLogout: () => void;
  onOpenOrdersReturns?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  user,
  orders,
  onClose,
  onLogin,
  onLogout,
  onOpenOrdersReturns,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onLogin({
      name: mode === 'signup' && name.trim() ? name.trim() : email.split('@')[0],
      email: email.trim(),
      phone: phone.trim() || undefined,
    });
    setName('');
    setEmail('');
    setPhone('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Beauty Bloom Account"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-light-surface border border-light-outline-variant/60 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-gutter-lg py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                spa
              </span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {user ? 'Your Beauty Bloom Account' : mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
          </div>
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

        <div className="p-gutter-lg">
          {user ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="rounded-lg bg-champagne-tint p-gutter-md flex items-center justify-between gap-3">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">{user.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-1.5 font-label text-label-md text-light-on-surface hover:text-light-error cursor-pointer"
                >
                  Sign Out
                </button>
              </div>

              {onOpenOrdersReturns && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrdersReturns();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary py-2.5 px-4 font-label text-label-md font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    local_shipping
                  </span>
                  <span>View Orders, Track Delivery &amp; Returns</span>
                </button>
              )}

              <div>
                <h3 className="font-label text-label-md text-light-on-surface uppercase tracking-wider mb-2">
                  Recent Orders ({orders.length})
                </h3>
                {orders.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    You have not placed any orders yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                    {orders.map((order) => (
                      <div
                        key={order.orderId}
                        className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-3 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-body-sm text-light-primary font-semibold">
                            {order.orderId}
                          </span>
                          <span className="font-label text-label-md tabular-nums">
                            {formatInr(order.total)}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {order.createdAt} · {order.items.length}{' '}
                          {order.items.length === 1 ? 'item' : 'items'} · {order.paymentMethod}
                        </p>
                        <p className="font-label text-label-sm text-light-tertiary">{order.status}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container-low mb-gutter-md">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`rounded-full py-2 font-label text-label-md transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`rounded-full py-2 font-label text-label-md transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
                {mode === 'signup' && (
                  <div className="flex flex-col gap-1">
                    <label htmlFor="auth-name" className="font-label text-label-md text-light-on-surface">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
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

                <button
                  type="submit"
                  className="mt-1 w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  {mode === 'login' ? 'Sign In to Beauty Bloom' : 'Create Beauty Bloom Account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
