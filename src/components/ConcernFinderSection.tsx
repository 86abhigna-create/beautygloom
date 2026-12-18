import React, { useMemo, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { CategoryId, Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface ConcernFinderSectionProps {
  wishlistIds: string[];
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
}

type SkinConcernId = 'glow' | 'pores' | 'sun' | 'hair' | 'body';

interface ConcernMeta {
  id: SkinConcernId;
  label: string;
  icon: string;
  headline: string;
  recommendationNote: string;
  category: CategoryId;
  productIds: string[];
}

const CONCERNS: ConcernMeta[] = [
  {
    id: 'pores',
    label: 'Pores & Oil Control',
    icon: 'tune',
    headline: 'Clarifying Pores & Balancing Midday Sebum',
    recommendationNote:
      'Target enlarged pores and regulate sebum without stripping moisture using clinical Niacinamide and soothing fermented rice.',
    category: 'skincare',
    productIds: ['niacinamide-serum', 'plum-niacinamide-gel-cream'],
  },
  {
    id: 'glow',
    label: 'Hydration & Glow',
    icon: 'sparkles',
    headline: 'Restoring Deep Hydration & Dewy Radiance',
    recommendationNote:
      'Replenish thirsty skin with lightweight Sorbet moisture and fermented extracts calibrated for fresh, bouncy skin all day.',
    category: 'skincare',
    productIds: ['dot-and-key-moisturizer', 'plum-niacinamide-gel-cream'],
  },
  {
    id: 'sun',
    label: 'Zero-Cast Sun Shield',
    icon: 'wb_sunny',
    headline: 'Invisible SPF 50 Broad-Spectrum Defense',
    recommendationNote:
      'Formulated with new-generation organic filters that turn completely transparent on all Indian undertones with zero chalkiness.',
    category: 'skincare',
    productIds: ['spf-50-gel-sunscreen', 'maybelline-fit-me-foundation'],
  },
  {
    id: 'hair',
    label: 'Hair Density & Scalp',
    icon: 'psychiatry',
    headline: 'Nourishing Roots & Taming Humid Frizz',
    recommendationNote:
      'Stimulate micro-circulation and strengthen hair shafts with pure Rosemary oil and amino-rich peptide shampoos.',
    category: 'haircare',
    productIds: ['rosemary-oil', 'plum-shampoo', 'loreal-paris-conditioner'],
  },
  {
    id: 'body',
    label: 'Smooth Body Glow',
    icon: 'self_improvement',
    headline: 'Gentle Exfoliation for Bumpy Skin',
    recommendationNote:
      'Buff away rough texture and bumps with Lactic Acid and Ceramides for silky-soft skin from head to toe.',
    category: 'bodycare',
    productIds: ['chemist-at-play-body-wash', 'mamaearth-lip-care'],
  },
];

export const ConcernFinderSection: React.FC<ConcernFinderSectionProps> = ({
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
  onSelectCategory,
}) => {
  const { products: PRODUCTS } = useCatalog();
  const [activeConcernId, setActiveConcernId] = useState<SkinConcernId>('pores');

  const activeConcern = useMemo(
    () => CONCERNS.find((c) => c.id === activeConcernId) ?? CONCERNS[0],
    [activeConcernId],
  );

  const matchedProducts = useMemo(() => {
    return activeConcern.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [PRODUCTS, activeConcern]);

  return (
    <section className="py-8 lg:py-12 bg-white border-y border-light-outline-variant/30">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
              Personalized Guidance
            </span>
            <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface mt-1 text-balance">
              Find Formulations by Skin & Hair Goal
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1.5 text-pretty">
              Select your primary goal to see the recommended formulations calibrated for everyday results.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategory(activeConcern.category)}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline self-start md:self-auto cursor-pointer"
          >
            <span>View all in {activeConcern.label}</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        {/* Concern Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-6">
          {CONCERNS.map((concern) => {
            const isSelected = concern.id === activeConcernId;
            return (
              <button
                key={concern.id}
                type="button"
                onClick={() => setActiveConcernId(concern.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-label-md transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary shadow-xs'
                    : 'bg-[#FAF6F2] hover:bg-light-surface-variant text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {concern.icon}
                </span>
                <span>{concern.label}</span>
              </button>
            );
          })}
        </div>

        {/* Concern Focus Box & Recommended Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#FAF5F0] via-[#F6ECE4] to-[#F0E4D8] p-6 sm:p-7 border border-light-outline-variant/40 flex flex-col justify-between shadow-2xs">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-light-secondary font-label text-label-sm shadow-2xs">
                <span className="material-symbols-outlined text-[15px]">{activeConcern.icon}</span>
                <span>Formulation Guide</span>
              </span>
              <h3 className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface mt-3 text-balance">
                {activeConcern.headline}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant mt-2.5 text-pretty leading-relaxed">
                {activeConcern.recommendationNote}
              </p>
            </div>

            <div className="pt-6 border-t border-light-outline-variant/30 flex items-center justify-between">
              <span className="font-body text-body-xs text-light-on-surface-variant">
                Recommended routine steps
              </span>
              <button
                type="button"
                onClick={() => onSelectCategory(activeConcern.category)}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Shop collection
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 items-stretch">
            {matchedProducts.map((product) => (
              <ProductCard
                key={`concern-${product.id}`}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        </div>

        {/* Purity & Safety Badges */}
        <div className="mt-8 pt-6 border-t border-light-outline-variant/30 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-[20px] text-light-secondary">
              verified
            </span>
            <span className="font-label text-label-md font-semibold text-light-on-surface">
              Dermatologist Tested
            </span>
            <span className="font-body text-body-xs text-light-on-surface-variant">
              Tested safe on sensitive skin
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-[20px] text-light-secondary">
              eco
            </span>
            <span className="font-label text-label-md font-semibold text-light-on-surface">
              Zero Synthetic Dyes
            </span>
            <span className="font-body text-body-xs text-light-on-surface-variant">
              Naturally colored by botanicals
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-[20px] text-light-secondary">
              sanitizer
            </span>
            <span className="font-label text-label-md font-semibold text-light-on-surface">
              Non-Comedogenic
            </span>
            <span className="font-body text-body-xs text-light-on-surface-variant">
              Won&apos;t clog visible pores
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="material-symbols-outlined text-[20px] text-light-secondary">
              autorenew
            </span>
            <span className="font-label text-label-md font-semibold text-light-on-surface">
              Plastic-Neutral Pack
            </span>
            <span className="font-body text-body-xs text-light-on-surface-variant">
              Recyclable glass & aluminium
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
