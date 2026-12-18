import React, { useMemo, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { CategoryId, Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface ShopCatalogViewProps {
  selectedCategory: CategoryId | 'all';
  initialFilterTag?: 'bestsellers' | 'new' | null;
  wishlistIds: string[];
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onBackHome: () => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'rating' | 'price-asc' | 'price-desc';

export const ShopCatalogView: React.FC<ShopCatalogViewProps> = ({
  selectedCategory,
  initialFilterTag = null,
  wishlistIds,
  onSelectCategory,
  onBackHome,
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
}) => {
  const { categories: CATEGORIES, products: PRODUCTS } = useCatalog();
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [tagFilter, setTagFilter] = useState<'bestsellers' | 'new' | null>(initialFilterTag);

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === selectedCategory);

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (tagFilter === 'bestsellers') {
      list = list.filter((p) => p.bestseller);
    } else if (tagFilter === 'new') {
      list = list.filter((p) => p.newArrival);
    }

    if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [PRODUCTS, selectedCategory, sortBy, tagFilter]);

  return (
    <section className="py-section-sm lg:py-section bg-light-surface min-h-[70vh]">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant mb-gutter-md">
          <button
            type="button"
            onClick={onBackHome}
            className="hover:text-light-primary transition-colors cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface font-medium">
            {activeCategoryMeta ? activeCategoryMeta.name : 'All Formulations'}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant/50 mb-gutter-lg">
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
              {tagFilter === 'bestsellers'
                ? 'Community Best Sellers'
                : activeCategoryMeta
                  ? activeCategoryMeta.name
                  : 'All Beauty Bloom Formulations'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-2xl">
              {activeCategoryMeta
                ? activeCategoryMeta.description
                : 'Clean, dermatologically tested skincare, botanical haircare, and weightless colour rituals crafted for everyday confidence.'}
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <label htmlFor="catalog-sort" className="font-label text-label-md text-light-on-surface-variant">
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-light-on-surface focus:outline-none focus:border-light-primary cursor-pointer"
            >
              <option value="featured">Curated Order</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-xl">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setTagFilter(null);
                onSelectCategory('all');
              }}
              className={`rounded-full px-gutter-md py-2 font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all' && !tagFilter
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant'
              }`}
            >
              All ({PRODUCTS.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setTagFilter(null);
                  onSelectCategory(cat.id);
                }}
                className={`rounded-full px-gutter-md py-2 font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.id && !tagFilter
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant'
                }`}
              >
                {cat.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setTagFilter((prev) => (prev === 'bestsellers' ? null : 'bestsellers'));
              }}
              className={`rounded-full px-gutter-md py-2 font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                tagFilter === 'bestsellers'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-champagne-tint text-light-on-surface hover:bg-light-surface-variant'
              }`}
            >
              Best Sellers
            </button>
          </div>

          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'formulation' : 'formulations'}
          </span>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 p-12 text-center flex flex-col items-center gap-gutter-md">
            <span className="material-symbols-outlined text-[36px] text-light-primary" aria-hidden="true">
              spa
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No formulations match this filter
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Explore our complete apothecary collection across skincare, haircare, and colour.
            </p>
            <button
              type="button"
              onClick={() => {
                setTagFilter(null);
                onSelectCategory('all');
              }}
              className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-2.5 font-label text-label-lg cursor-pointer"
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-lg items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showBadge
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
