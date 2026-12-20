import React, { useEffect } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { Product } from '../types/store';
import { formatInr } from './ProductCard';
import { StoreImage } from './StoreImage';

interface WishlistDrawerProps {
  open: boolean;
  wishlistIds: string[];
  isAuthenticated?: boolean;
  onClose: () => void;
  onRemoveWishlist: (productId: string) => void;
  onMoveToBag: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  open,
  wishlistIds,
  isAuthenticated = false,
  onClose,
  onRemoveWishlist,
  onMoveToBag,
  onSelectProduct,
  onOpenAuth,
}) => {
  const { products: PRODUCTS } = useCatalog();
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-light-surface h-full flex flex-col shadow-2xl border-l border-light-outline-variant/60"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-gutter-lg py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Saved Rituals ({savedProducts.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-gutter-lg py-gutter-md">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-gutter-md py-12">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blush-tint text-light-primary">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  favorite
                </span>
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {!isAuthenticated ? 'Sign in to save your wishlist' : 'No saved formulations yet'}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
                {!isAuthenticated
                  ? 'Please sign in, create an account, or sign in as owner to save Beauty Bloom formulations to your wishlist.'
                  : 'Tap the heart icon on any Beauty Bloom formulation to curate your personal wishlist.'}
              </p>
              {!isAuthenticated && onOpenAuth && (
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
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-gutter-md pb-gutter-md border-b border-light-outline-variant/40"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="w-20 h-24 rounded-md bg-champagne-tint overflow-hidden shrink-0 cursor-pointer"
                  >
                    <StoreImage
                      src={product.image}
                      alt={product.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      {Boolean(product.brand?.trim()) &&
                        (product.brand || '').trim().toLowerCase() !== (product.name || '').trim().toLowerCase() && (
                          <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                            {product.brand}
                          </span>
                        )}
                      <h3 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface leading-tight">
                        {product.name}
                      </h3>
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        {formatInr(product.price)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onMoveToBag(product)}
                        className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                      >
                        Move to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(product.id)}
                        className="rounded-full border border-light-outline-variant px-3 py-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
