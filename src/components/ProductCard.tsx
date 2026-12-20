import React from 'react';
import type { Product } from '../types/store';
import { StoreImage } from './StoreImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  showBadge?: boolean;
  imageAspectRatio?: string;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const formatInr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  showBadge = false,
  imageAspectRatio = 'aspect-[3/4]',
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
}) => {
  return (
    <article className="h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-all duration-state-change group">
      {/* Single Image Box */}
      <div className={`relative ${imageAspectRatio} w-full overflow-hidden bg-champagne-tint/30 shrink-0`}>
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`View details for ${product.name}`}
          className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <StoreImage
            src={product.image}
            alt={product.alt}
            className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
          />
        </button>

        {showBadge && product.badge && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-variant/95 text-light-on-surface-variant font-label text-label-sm backdrop-blur-xs shadow-xs pointer-events-none">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={`absolute top-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-lowest/95 transition-colors duration-state-change shadow-xs cursor-pointer ${
            isWishlisted ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
          }`}
        >
          <span
            className="material-symbols-outlined text-[17px]"
            style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>
      </div>

      {/* Content Area */}
      <div className="p-3 sm:p-4 flex flex-col gap-1.5 flex-1 justify-between">
        {(() => {
          const brandText = (product.brand ?? '').trim();
          const nameText = (product.name ?? '').trim();
          const showBrand =
            Boolean(brandText) &&
            brandText.toLowerCase() !== nameText.toLowerCase();

          return showBrand ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider truncate">
                  {brandText}
                </span>
                <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface tabular-nums shrink-0">
                  <span
                    className="material-symbols-outlined text-[14px] text-gold-star"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    star
                  </span>
                  {(product.rating ?? 4.8).toFixed(1)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="text-left cursor-pointer group/title"
              >
                <h3 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface line-clamp-2 leading-tight group-hover/title:text-light-primary transition-colors tracking-wide">
                  {nameText || 'Beauty Product'}
                </h3>
              </button>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="text-left cursor-pointer group/title flex-1 min-w-0"
              >
                <h3 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface line-clamp-2 leading-tight group-hover/title:text-light-primary transition-colors tracking-wide">
                  {nameText || 'Beauty Product'}
                </h3>
              </button>
              <span className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-on-surface tabular-nums shrink-0 pt-0.5">
                <span
                  className="material-symbols-outlined text-[14px] text-gold-star"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                {(product.rating ?? 4.8).toFixed(1)}
              </span>
            </div>
          );
        })()}

        <div className="pt-2 flex flex-col gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface tabular-nums">
              {formatInr(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-body text-body-xs text-light-on-surface-variant line-through tabular-nums">
                {formatInr(product.originalPrice)}
              </span>
            )}
          </div>

          <footer>
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary py-2 px-3 font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-light-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                shopping_bag
              </span>
              <span>Add to Cart</span>
            </button>
          </footer>
        </div>
      </div>
    </article>
  );
};
