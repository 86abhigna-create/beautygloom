import React, { useEffect, useState } from 'react';
import type { Product } from '../types/store';
import { formatInr } from './ProductCard';
import { StoreImage } from './StoreImage';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, variantLabel: string, quantity: number) => void;
  onBuyNow: (product: Product, variantLabel: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl bg-light-surface border border-light-outline-variant/60 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/95 text-light-on-surface hover:text-light-primary border border-light-outline-variant/70 shadow-sm cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            close
          </span>
        </button>

        {/* Scrollable Content Area (Image + Product Details) */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {/* Left Column: Product Image in compact square box */}
          <div className="md:w-5/12 p-4 sm:p-6 flex items-center justify-center bg-champagne-tint/30 shrink-0 border-b md:border-b-0 md:border-r border-light-outline-variant/40">
            <div className="relative w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60 aspect-square rounded-xl overflow-hidden bg-white border border-light-outline-variant/60 shadow-xs">
              <StoreImage
                src={product.image}
                alt={product.alt}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-2.5 left-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-variant/95 text-light-on-surface-variant font-label text-label-sm backdrop-blur-xs shadow-xs pointer-events-none">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Scrollable Product Information */}
          <div className="md:w-7/12 md:flex-1 md:min-h-0 md:overflow-y-auto p-4 sm:p-6 flex flex-col gap-3.5 bg-light-surface">
            <div className="flex items-center justify-between gap-gutter-sm pr-10">
              {Boolean(product.brand?.trim()) &&
              (product.brand || '').trim().toLowerCase() !== (product.name || '').trim().toLowerCase() ? (
                <span className="font-label text-label-md text-light-secondary uppercase tracking-wider">
                  {product.brand}
                </span>
              ) : (
                <span />
              )}
              <span className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface tabular-nums">
                <span
                  className="material-symbols-outlined text-[15px] text-gold-star"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                {(product.rating ?? 4.8).toFixed(1)} · {product.reviewCount ?? 0} reviews
              </span>
            </div>

            <h2
              id="pdp-title"
              className="font-caveat text-3xl sm:text-4xl font-bold text-light-on-surface text-balance leading-tight"
            >
              {product.name}
            </h2>

            {/* Price Row */}
            <div className="flex flex-wrap items-baseline gap-gutter-sm">
              <span className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface tabular-nums">
                {formatInr(variant.price)}
              </span>
              {variant.originalPrice && (
                <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums">
                  {formatInr(variant.originalPrice)}
                </span>
              )}
              <span className="font-body text-body-sm text-light-tertiary ml-1">
                Inclusive of all taxes
              </span>
            </div>

            {/* Size / Shade Variant Selector */}
            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label text-label-md text-light-on-surface">
                Select Size / Shade:
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-label text-label-md border transition-colors cursor-pointer ${
                      idx === selectedVariantIdx
                        ? 'border-light-primary bg-light-surface-variant text-light-on-surface font-semibold shadow-xs'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary/60'
                    }`}
                  >
                    {v.swatchHex && (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: v.swatchHex }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {product.fullDescription}
            </p>

            {/* Key Actives Transparency */}
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-gutter-md">
              <h3 className="font-label text-label-md text-light-on-surface uppercase tracking-wider mb-2">
                Active Ingredient Transparency
              </h3>
              <ul className="divide-y divide-light-outline-variant/40">
                {product.keyActives.map((active) => (
                  <li key={active.name} className="py-1.5 flex items-baseline justify-between gap-4">
                    <div>
                      <span className="font-title text-body-md font-semibold text-light-on-surface">
                        {active.name}
                      </span>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {active.benefit}
                      </p>
                    </div>
                    <span className="font-mono text-body-sm text-light-primary shrink-0 tabular-nums">
                      {active.percentage}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* How to Use */}
            <div className="flex flex-col gap-1 pb-2">
              <span className="font-label text-label-md text-light-on-surface">How to Use</span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {product.howToUse}
              </p>
              <p className="font-body text-body-sm text-light-secondary mt-1">
                Suitable for: {product.skinTypes.join(' · ')}
              </p>
            </div>
          </div>
        </div>

        {/* PERMANENTLY PINNED BOTTOM PURCHASE BAR (Always visible on mobile & desktop) */}
        <div className="shrink-0 bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-3 py-3 sm:px-6 sm:py-3.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] z-20 flex flex-col gap-2">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
            {/* Quantity Stepper */}
            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface shrink-0">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-9 sm:w-9 sm:h-10 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  remove
                </span>
              </button>
              <span className="w-7 sm:w-8 text-center font-label text-label-md sm:text-label-lg tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-9 sm:w-9 sm:h-10 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  add
                </span>
              </button>
            </div>

            {/* Wishlist Button on mobile row 1, desktop right */}
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`sm:order-last inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant bg-light-surface cursor-pointer transition-colors shrink-0 ${
                isWishlisted ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px] sm:text-[20px]"
                style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                favorite
              </span>
            </button>

            {/* Add to Bag and Buy Now Buttons */}
            <div className="w-full sm:w-auto sm:flex-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, variant.label, quantity);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-light-primary text-light-primary bg-light-surface hover:bg-light-surface-variant px-3 py-2.5 font-label text-label-md sm:text-label-lg transition-colors cursor-pointer whitespace-nowrap font-medium"
              >
                <span className="material-symbols-outlined text-[17px] sm:text-[18px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span>Add to Bag</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onBuyNow(product, variant.label, quantity);
                  onClose();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container px-3 py-2.5 font-label text-label-md sm:text-label-lg transition-colors cursor-pointer whitespace-nowrap shadow-sm font-semibold"
              >
                <span className="material-symbols-outlined text-[17px] sm:text-[18px]" aria-hidden="true">
                  bolt
                </span>
                <span>Buy Now · {formatInr(variant.price * quantity)}</span>
              </button>
            </div>
          </div>

          {/* Reassurance Micro-Copy */}
          <div className="hidden sm:flex items-center justify-center gap-3 text-xs text-light-on-surface-variant font-body">
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-light-tertiary" aria-hidden="true">
                verified_user
              </span>
              Safe &amp; Encrypted Checkout
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-light-tertiary" aria-hidden="true">
                local_shipping
              </span>
              Complimentary Shipping Above ₹999
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
