import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { CategoryId, Product } from '../types/store';
import { formatInr } from './ProductCard';
import { StoreImage } from './StoreImage';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectProduct,
  onAddToCart,
  onSelectCategory,
}) => {
  const { categories: CATEGORIES, products: PRODUCTS } = useCatalog();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.shortDescription || '').toLowerCase().includes(q) ||
        (p.keyActives || []).some((a) => (a?.name || '').toLowerCase().includes(q)),
    );
  }, [PRODUCTS, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-16 sm:pt-24 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Search Beauty Bloom formulations"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-light-surface border border-light-outline-variant/60 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-gutter-lg py-4 border-b border-light-outline-variant/50 bg-light-surface-container-lowest">
          <span className="material-symbols-outlined text-[22px] text-light-on-surface-variant" aria-hidden="true">
            search
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search serums, ceramides, SPF 50, niacinamide, hair elixir..."
            className="flex-1 bg-transparent font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Quick Category Shortcuts */}
        <div className="px-gutter-lg py-3 bg-light-surface-container-low border-b border-light-outline-variant/40 flex flex-wrap items-center gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider mr-1">
            Explore:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelectCategory(cat.id);
                onClose();
              }}
              className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 px-3 py-1 font-label text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto divide-y divide-light-outline-variant/40">
          {results.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">
                No formulations matched “{query}”. Try searching for “Niacinamide”, “Ceramide”, or “Lip”.
              </p>
            </div>
          ) : (
            results.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-4 px-gutter-lg py-3 hover:bg-light-surface-container-low transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="flex items-center gap-4 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <div className="w-14 h-16 rounded-md bg-champagne-tint overflow-hidden shrink-0">
                    <StoreImage
                      src={product.image}
                      alt={product.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    {Boolean(product.brand?.trim()) &&
                      (product.brand || '').trim().toLowerCase() !== (product.name || '').trim().toLowerCase() && (
                        <p className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                          {product.brand}
                        </p>
                      )}
                    <h4 className="font-caveat text-xl sm:text-[22px] font-bold text-light-on-surface truncate">
                      {product.name}
                    </h4>
                    <span className="font-label text-label-md text-light-on-surface tabular-nums">
                      {formatInr(product.price)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="rounded-full bg-light-primary text-light-on-primary px-4 py-1.5 font-label text-label-md hover:bg-light-primary-container transition-colors shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
