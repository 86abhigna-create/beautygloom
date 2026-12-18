import React, { useMemo, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface SkinTypeRoutineSectionProps {
  wishlistIds: string[];
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

type SkinTypeId = 'oily' | 'combination' | 'dry' | 'sensitive';

interface RoutineStep {
  phase: string;
  title: string;
  detail: string;
}

interface SkinTypeProfile {
  id: SkinTypeId;
  label: string;
  icon: string;
  tagline: string;
  description: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  activeTabClass: string;
  steps: RoutineStep[];
  productIds: string[];
}

const SKIN_TYPE_PROFILES: SkinTypeProfile[] = [
  {
    id: 'oily',
    label: 'Oily Skin',
    icon: 'water_drop',
    tagline: 'Oil Control & Pore Clarity',
    description:
      'Designed to balance excess midday shine, decongest visible pores, and hydrate lightly without heavy residue.',
    accentBg: 'bg-[#E1F4F3]',
    accentText: 'text-[#0F6E6E]',
    accentBorder: 'border-[#B6E2DF]',
    activeTabClass: 'bg-[#0F6E6E] text-white shadow-sm border-[#0F6E6E]',
    steps: [
      {
        phase: 'Step 1 · Treat',
        title: 'Clarify with Niacinamide Serum',
        detail: 'Apply 2–3 drops onto damp skin morning and night to regulate sebum and refine pores.',
      },
      {
        phase: 'Step 2 · Hydrate',
        title: 'Layer Oil-Free Gel Cream',
        detail: 'Smooth Plum 2% Niacinamide Gel Cream for fresh, breathable moisture with zero greasiness.',
      },
      {
        phase: 'Step 3 · Protect',
        title: 'Finish with Invisible SPF 50',
        detail: 'Lock in your morning ritual with Lightweight SPF 50 Gel Sunscreen for a matte-glow shield.',
      },
    ],
    productIds: [
      'niacinamide-serum',
      'plum-niacinamide-gel-cream',
      'spf-50-gel-sunscreen',
      'maybelline-fit-me-foundation',
    ],
  },
  {
    id: 'combination',
    label: 'Combination Skin',
    icon: 'contrast',
    tagline: 'Balanced T-Zone & Dewy Cheeks',
    description:
      'Calibrated to calm oiliness along the forehead and nose while keeping dry areas bouncy and comfortably hydrated.',
    accentBg: 'bg-[#EAE8FA]',
    accentText: 'text-[#43389F]',
    accentBorder: 'border-[#CCC7F2]',
    activeTabClass: 'bg-[#43389F] text-white shadow-sm border-[#43389F]',
    steps: [
      {
        phase: 'Step 1 · Balance',
        title: 'Targeted Pore & Zone Care',
        detail: 'Pat Niacinamide Serum onto the T-zone to soften shine without over-drying your cheeks.',
      },
      {
        phase: 'Step 2 · Replenish',
        title: 'Sorbet Weightless Moisture',
        detail: 'Apply Dot & Key Vitamin C + E Sorbet Moisturizer for even hydration and bright tone.',
      },
      {
        phase: 'Step 3 · Protect',
        title: 'Breathable Daily Sun Shield',
        detail: 'Use Lightweight SPF 50 Gel Sunscreen across face and neck for seamless zero-cast comfort.',
      },
    ],
    productIds: [
      'dot-and-key-moisturizer',
      'niacinamide-serum',
      'spf-50-gel-sunscreen',
      'plum-niacinamide-gel-cream',
    ],
  },
  {
    id: 'dry',
    label: 'Dry Skin',
    icon: 'spa',
    tagline: 'Deep Moisture & Barrier Comfort',
    description:
      'Nourishing rituals enriched with Vitamin E, Ceramides, and botanical butters to soothe flakiness and restore glow.',
    accentBg: 'bg-[#FCECD9]',
    accentText: 'text-[#9A4E12]',
    accentBorder: 'border-[#F2CFA7]',
    activeTabClass: 'bg-[#9A4E12] text-white shadow-sm border-[#9A4E12]',
    steps: [
      {
        phase: 'Step 1 · Nourish',
        title: 'Quench with Sorbet Hydration',
        detail: 'Massage Dot & Key Moisturizer onto slightly damp skin to seal in lasting Vitamin E comfort.',
      },
      {
        phase: 'Step 2 · Soften',
        title: 'Condition Dry Lips & Body',
        detail: 'Glide Mamaearth Lip Care for all-day softness and cleanse with ceramide-rich Chemist at Play Body Wash.',
      },
      {
        phase: 'Step 3 · Shield',
        title: 'Hydrating UV Defense',
        detail: 'Layer Hyaluronic-infused Lightweight SPF 50 Gel Sunscreen every morning to prevent moisture loss.',
      },
    ],
    productIds: [
      'dot-and-key-moisturizer',
      'mamaearth-lip-care',
      'chemist-at-play-body-wash',
      'spf-50-gel-sunscreen',
    ],
  },
  {
    id: 'sensitive',
    label: 'Sensitive Skin',
    icon: 'verified_user',
    tagline: 'Gentle Calming & Barrier Support',
    description:
      'Dermatologically tested, soothing formulas free from harsh alcohols and synthetic dyes to keep reactive skin calm.',
    accentBg: 'bg-[#F8E4EB]',
    accentText: 'text-[#8B2E4B]',
    accentBorder: 'border-[#ECC2D0]',
    activeTabClass: 'bg-[#8B2E4B] text-white shadow-sm border-[#8B2E4B]',
    steps: [
      {
        phase: 'Step 1 · Soothe',
        title: 'Calm with Rice Water Gel',
        detail: 'Apply Plum Rice Water & 2% Niacinamide Gel Cream to cool redness and support your skin barrier.',
      },
      {
        phase: 'Step 2 · Shield',
        title: 'Non-Irritating Daily SPF 50',
        detail: 'Protect delicate skin with Lightweight SPF 50 Gel Sunscreen formulated with soothing Niacinamide.',
      },
      {
        phase: 'Step 3 · Comfort',
        title: 'Ultra-Gentle Daily Touches',
        detail: 'Nourish lips with Mamaearth plant butters and blend base products softly using the latex-free Makeup Sponge.',
      },
    ],
    productIds: [
      'plum-niacinamide-gel-cream',
      'spf-50-gel-sunscreen',
      'mamaearth-lip-care',
      'makeup-sponge-blender',
    ],
  },
];

export const SkinTypeRoutineSection: React.FC<SkinTypeRoutineSectionProps> = ({
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
}) => {
  const { products: PRODUCTS } = useCatalog();
  const [activeSkinId, setActiveSkinId] = useState<SkinTypeId>('oily');

  const activeProfile = useMemo(
    () => SKIN_TYPE_PROFILES.find((item) => item.id === activeSkinId) ?? SKIN_TYPE_PROFILES[0],
    [activeSkinId],
  );

  const recommendedProducts = useMemo(() => {
    return activeProfile.productIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [PRODUCTS, activeProfile]);

  return (
    <section
      id="skin-type-routines"
      className="py-10 lg:py-14 bg-gradient-to-br from-[#E6F1F5] via-[#EEF5F7] to-[#DFECF2] border-y border-[#C7DCE3]"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-[#155E75] uppercase tracking-wider font-bold">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                dermatology
              </span>
              Skin Type Routine &amp; Product Guide
            </span>
            <h2 className="font-headline text-headline-md sm:text-headline-lg text-[#0F2C38] mt-1 text-balance">
              Routines &amp; Products by Your Skin Type
            </h2>
            <p className="font-body text-body-md text-[#355360] mt-1.5 text-pretty">
              Choose your skin type—Oily, Combination, Dry, or Sensitive—to explore your step-by-step
              daily routine and matching Beauty Bloom essentials.
            </p>
          </div>

          {/* Skin Type Selector Tabs */}
          <div
            role="tablist"
            aria-label="Select your skin type"
            className="flex flex-wrap items-center gap-2"
          >
            {SKIN_TYPE_PROFILES.map((profile) => {
              const isSelected = profile.id === activeSkinId;
              return (
                <button
                  key={profile.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSkinId(profile.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border font-label text-label-md font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? profile.activeTabClass
                      : 'bg-white/90 text-[#1F3F4D] border-[#BDD4DC] hover:bg-white hover:border-[#155E75]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {profile.icon}
                  </span>
                  <span>{profile.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Routine Overview Card + Recommended Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Routine Steps Card */}
          <div className="lg:col-span-4 rounded-2xl bg-white/95 border border-[#C7DCE3] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label text-label-sm font-semibold ${activeProfile.accentBg} ${activeProfile.accentText} ${activeProfile.accentBorder}`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {activeProfile.icon}
                  </span>
                  <span>{activeProfile.label}</span>
                </span>
                <h3 className="font-headline text-headline-sm sm:text-headline-md text-[#0F2C38] mt-2.5">
                  {activeProfile.tagline}
                </h3>
              </div>
            </div>

            <p className="font-body text-body-sm text-[#3E5C69] text-pretty leading-relaxed">
              {activeProfile.description}
            </p>

            <div className="flex flex-col gap-3 pt-2 border-t border-[#DFECF0]">
              {activeProfile.steps.map((step) => (
                <div
                  key={step.phase}
                  className="rounded-xl bg-[#F4F9FB] border border-[#D9EAEF] p-3.5"
                >
                  <span
                    className={`font-label text-label-sm font-bold uppercase tracking-wider ${activeProfile.accentText}`}
                  >
                    {step.phase}
                  </span>
                  <h4 className="font-title text-body-md font-semibold text-[#0F2C38] mt-0.5">
                    {step.title}
                  </h4>
                  <p className="font-body text-body-sm text-[#425E6B] mt-1 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Matching Products Grid */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-title text-title-md font-semibold text-[#0F2C38]">
                Recommended Products for {activeProfile.label}
              </h3>
              <span className="font-label text-label-sm text-[#2A5363]">
                {recommendedProducts.length} curated picks
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-md items-stretch">
              {recommendedProducts.map((product) => (
                <ProductCard
                  key={`skin-${activeProfile.id}-${product.id}`}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  onSelectProduct={onSelectProduct}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
