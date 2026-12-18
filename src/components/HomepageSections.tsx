import React, { useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { subscribeNewsletter } from '../lib/api';
import type { CategoryId, Product } from '../types/store';
import { ProductCard, formatInr } from './ProductCard';
import { SkinTypeRoutineSection } from './SkinTypeRoutineSection';
import { StoreImage } from './StoreImage';

interface HomepageSectionsProps {
  wishlistIds: string[];
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
  onBrowseAllProducts: () => void;
  onBrowseBestSellers: () => void;
  onNewsletterSubscribed: (email: string) => void;
}

const VALUE_PILLARS = [
  {
    icon: 'verified',
    title: 'Quality Beauty Products',
    description: 'Clean, cruelty-free, and dermatologically tested formulas.',
    badgeClass: 'bg-[#FCE7EB] text-[#813A49]',
  },
  {
    icon: 'lock',
    title: 'Easy & Secure Shopping',
    description: 'Encrypted UPI, card, and cash-on-delivery checkout.',
    badgeClass: 'bg-[#E7F2EB] text-[#175C33]',
  },
  {
    icon: 'science',
    title: 'Authentic Information',
    description: 'Full ingredient percentages and clear how-to-use guidance.',
    badgeClass: 'bg-[#FBF0DE] text-[#8A5A19]',
  },
  {
    icon: 'local_shipping',
    title: 'Convenient Delivery',
    description: 'Plastic-neutral packaging delivered across 18,000+ PIN codes.',
    badgeClass: 'bg-[#F3E8DE] text-[#775749]',
  },
  {
    icon: 'support_agent',
    title: 'Customer Support',
    description: 'Dedicated skincare advisors available 7 days a week.',
    badgeClass: 'bg-[#EFE7F4] text-[#614275]',
  },
];

export const HomepageSections: React.FC<HomepageSectionsProps> = ({
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
  onSelectCategory,
  onBrowseAllProducts: _onBrowseAllProducts,
  onBrowseBestSellers,
  onNewsletterSubscribed,
}) => {
  const {
    categories: CATEGORIES,
    products: PRODUCTS,
    reviews: CUSTOMER_REVIEWS,
    faqs: FAQS,
  } = useCatalog();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [faqQuery, setFaqQuery] = useState('');

  const bestsellerProducts = PRODUCTS.filter((p) => p.bestseller);
  const newArrivals = PRODUCTS.filter((p) => p.newArrival);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || subscribing) return;
    setNewsletterError(null);
    setSubscribing(true);
    try {
      await subscribeNewsletter(trimmed);
      setSubscribed(true);
      onNewsletterSubscribed(trimmed);
      setEmail('');
    } catch (err) {
      setNewsletterError(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <>
      {/* 4. Best Sellers */}
      <section id="bestsellers" className="pt-2 pb-6 lg:pt-3 lg:pb-8 bg-light-surface">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-3 flex flex-col gap-2 lg:sticky lg:top-28">
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Best Sellers
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Our most repurchased daily rituals—loved for visible hydration, zero white cast, and
                silk-soft finishes.
              </p>
              <button
                type="button"
                onClick={onBrowseBestSellers}
                className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline pt-1 cursor-pointer self-start"
              >
                <span>Shop all best sellers</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>

            <div className="lg:col-span-9 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-md items-stretch">
              {bestsellerProducts.map((product) => (
                <ProductCard
                  key={`bestseller-${product.id}`}
                  product={product}
                  showBadge
                  isWishlisted={wishlistIds.includes(product.id)}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  onSelectProduct={onSelectProduct}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Skin Type Routines & Recommended Products */}
      <SkinTypeRoutineSection
        wishlistIds={wishlistIds}
        onAddToCart={onAddToCart}
        onToggleWishlist={onToggleWishlist}
        onSelectProduct={onSelectProduct}
      />

      {/* Category Product Showcases (Skincare, Haircare, Makeup, Body Care, Beauty Essentials) */}
      {CATEGORIES.map((category) => {
        const categoryProducts = PRODUCTS.filter((p) => p.category === category.id);
        if (categoryProducts.length === 0) return null;

        return (
          <React.Fragment key={`home-cat-wrap-${category.id}`}>
            <section
              id={`home-category-${category.id}`}
              className="py-6 lg:py-8 bg-light-surface"
            >
              <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
                  <div className="lg:col-span-3 flex flex-col gap-gutter-sm lg:sticky lg:top-28">
                    <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                      {category.name}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {category.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(category.id)}
                      className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline pt-1 cursor-pointer self-start whitespace-nowrap"
                    >
                      <span>Shop {category.name}</span>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </div>

                  <div className="lg:col-span-9 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-md items-stretch">
                    {categoryProducts.map((product) => (
                      <ProductCard
                        key={`home-${category.id}-${product.id}`}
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
            </section>

            {category.id === 'haircare' && (
              <section className="my-3 lg:my-6 max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
                <div className="rounded-2xl bg-gradient-to-br from-[#FAF5F1] via-[#F4ECE4] to-[#EFE2D6] p-6 sm:p-10 border border-light-outline-variant/40 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xs">
                  <div className="max-w-xl">
                    <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                      The Formulation Standard
                    </span>
                    <h3 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface mt-1 text-balance">
                      Rooted in Botanicals. Backed by Pure Science.
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant mt-2 text-pretty leading-relaxed">
                      Every Beauty Bloom formula is crafted free from parabens, mineral oils, and synthetic dyes. We disclose full active percentages for rituals you can trust every single day.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0">
                    <div className="bg-white/85 backdrop-blur-xs rounded-xl p-3.5 border border-light-outline-variant/30 shadow-2xs">
                      <p className="font-title text-body-sm font-semibold text-light-on-surface">Fermented Rice</p>
                      <p className="font-body text-body-xs text-light-on-surface-variant mt-0.5">Calms & brightens tone</p>
                    </div>
                    <div className="bg-white/85 backdrop-blur-xs rounded-xl p-3.5 border border-light-outline-variant/30 shadow-2xs">
                      <p className="font-title text-body-sm font-semibold text-light-on-surface">Rosemary Infusion</p>
                      <p className="font-body text-body-xs text-light-on-surface-variant mt-0.5">Revitalizes scalp & strands</p>
                    </div>
                    <div className="bg-white/85 backdrop-blur-xs rounded-xl p-3.5 border border-light-outline-variant/30 shadow-2xs">
                      <p className="font-title text-body-sm font-semibold text-light-on-surface">10% Niacinamide</p>
                      <p className="font-body text-body-xs text-light-on-surface-variant mt-0.5">Minimizes visible pores</p>
                    </div>
                    <div className="bg-white/85 backdrop-blur-xs rounded-xl p-3.5 border border-light-outline-variant/30 shadow-2xs">
                      <p className="font-title text-body-sm font-semibold text-light-on-surface">Triple Vitamin C</p>
                      <p className="font-body text-body-xs text-light-on-surface-variant mt-0.5">Protects radiant moisture</p>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </React.Fragment>
        );
      })}

      {/* 6. New Arrivals (Horizontal Editorial Cards in ONE single clean box) */}
      {newArrivals.length > 0 && (
        <section id="new-arrivals" className="py-8 lg:py-10 bg-light-surface">
          <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
              <div>
                <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                  New Arrivals
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Freshly crafted additions to the Beauty Bloom apothecary.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
              {newArrivals.map((product) => (
                <article
                  key={`arrival-${product.id}`}
                  className="h-full rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 overflow-hidden grid grid-cols-1 sm:grid-cols-12 gap-0 items-stretch hover:shadow-md transition-shadow"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`View details for ${product.name}`}
                    className="sm:col-span-5 h-44 sm:h-full min-h-[160px] w-full overflow-hidden block cursor-pointer group bg-champagne-tint/30 shrink-0 relative"
                  >
                    <StoreImage
                      src={product.image}
                      alt={product.alt}
                      className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
                    />
                  </button>
                  <div className="sm:col-span-7 flex flex-col justify-between p-4 sm:p-5 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-sm">
                          New Arrival
                        </span>
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface tabular-nums">
                          <span
                            className="material-symbols-outlined text-[14px] text-gold-star"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            star
                          </span>
                          {product.rating.toFixed(1)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left cursor-pointer group"
                      >
                        <h3 className="font-caveat text-2xl sm:text-[28px] font-bold text-light-on-surface mt-1 group-hover:text-light-primary transition-colors leading-tight">
                          {product.name}
                        </h3>
                      </button>
                      <p className="font-body text-body-sm text-light-on-surface-variant text-pretty line-clamp-2">
                        {product.shortDescription}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-gutter-md pt-1">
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
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md transition-colors hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          shopping_bag
                        </span>
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Why Choose Beauty Bloom? */}
      <section
        id="why-beauty-bloom"
        className="py-8 lg:py-12 bg-gradient-to-br from-[#EDF3EE] via-[#E5EFE8] to-[#DCE8E0] border-y border-light-outline-variant/40"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="max-w-xl mb-gutter-xl">
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Why Choose Beauty Bloom?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-balance">
              Every bottle and order is backed by transparency and care.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
            {VALUE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="flex flex-col gap-gutter-sm rounded-xl bg-white border border-light-outline-variant/40 shadow-sm p-gutter-md"
              >
                <span
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-full ${pillar.badgeClass}`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {pillar.icon}
                  </span>
                </span>
                <h3 className="font-title text-title-md text-light-on-surface">{pillar.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Customer Reviews */}
      <section className="py-8 lg:py-12 bg-gradient-to-br from-[#F3ECF8] via-[#FAF0EC] to-[#FDF6E9]">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Loved by Our Community
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Real routines, real results from verified Beauty Bloom shoppers.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {CUSTOMER_REVIEWS.map((review) => {
              const linkedProduct = PRODUCTS.find((p) => p.id === review.productId);
              return (
                <article
                  key={review.id}
                  className="h-full rounded-lg bg-white p-gutter-lg border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md"
                >
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {review.author}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Verified Buyer · {review.location}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-light-on-surface font-label text-label-md tabular-nums">
                      <span
                        className="material-symbols-outlined text-[16px] text-gold-star"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        star
                      </span>
                      {review.rating}
                    </span>
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty flex-1">
                    {review.quote}
                  </p>
                  {linkedProduct ? (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(linkedProduct)}
                      className="font-label text-label-md text-light-secondary hover:text-light-primary text-left cursor-pointer transition-colors"
                    >
                      Purchased: {review.purchasedItem}
                    </button>
                  ) : (
                    <p className="font-label text-label-md text-light-secondary">
                      Purchased: {review.purchasedItem}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-10 lg:py-14 bg-gradient-to-br from-[#F8F5F1] via-[#F1ECE6] to-[#E8E0D5] border-t border-light-outline-variant/40">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-xl">
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Frequently Asked Questions
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-balance">
                Everything you need to know about our formulations, delivery, and guarantees.
              </p>
            </div>

            <div className="w-full md:w-80 relative">
              <label htmlFor="faq-search" className="sr-only">
                Search questions
              </label>
              <span
                className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="faq-search"
                type="text"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded-full border border-light-outline-variant bg-white/90 pl-10 pr-4 py-2.5 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary shadow-xs"
              />
            </div>
          </div>

          {(() => {
            const filteredFaqs = FAQS.filter(
              (f) =>
                f.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
                f.a.toLowerCase().includes(faqQuery.toLowerCase()),
            );

            if (filteredFaqs.length === 0) {
              return (
                <div className="rounded-xl bg-white/80 border border-light-outline-variant/60 p-12 text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No matching questions found. Reach out to our skincare advisors anytime at care@beautybloom.in.
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                {filteredFaqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white/90 border border-light-outline-variant/60 p-6 flex flex-col gap-2 shadow-xs"
                  >
                    <h3 className="font-title text-title-md text-light-on-surface font-semibold">
                      {faq.q}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </section>

      {/* 9. Newsletter Section */}
      <section className="py-8 lg:py-12 bg-blush-tint border-t border-light-outline-variant/40">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Join the Beauty Bloom Journal
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Receive seasonal skincare notes, new formulation previews, and 10% off your first ritual.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-2 w-full max-w-md flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <span>{subscribing ? 'Subscribing...' : 'Subscribe'}</span>
            </button>
          </form>
          {newsletterError && (
            <p className="font-label text-label-md text-light-error" role="alert">
              {newsletterError}
            </p>
          )}
          {subscribed && (
            <p className="font-label text-label-md text-light-tertiary" role="status">
              Thank you for subscribing to Beauty Bloom. Use code{' '}
              <span className="font-mono font-semibold">BLOOM10</span> at checkout for 10% off.
            </p>
          )}
        </div>
      </section>
    </>
  );
};
