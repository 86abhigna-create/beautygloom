import React, { useState } from 'react';
import type { CategoryId, UserAccount } from '../types/store';

interface NavbarProps {
  activeView: 'home' | 'shop';
  activeCategory: CategoryId | 'all';
  cartCount: number;
  wishlistCount?: number;
  ordersCount?: number;
  user?: UserAccount | null;
  onNavigateHome: () => void;
  onNavigateShop: (category?: CategoryId | 'all') => void;
  onScrollSection: (sectionId: string) => void;
  onOpenSearch: () => void;
  onOpenWishlist?: () => void;
  onOpenCart: () => void;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
  onOpenContact: () => void;
  onOpenOrdersReturns?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  activeCategory,
  cartCount,
  ordersCount = 0,
  user,
  onNavigateHome,
  onNavigateShop,
  onScrollSection,
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
  onOpenContact,
  onOpenOrdersReturns,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  const navLinkClass = (isActive: boolean) =>
    `font-label text-label-lg transition-colors duration-state-change py-1 whitespace-nowrap shrink-0 cursor-pointer ${
      isActive
        ? 'text-light-primary border-b-2 border-light-primary'
        : 'text-light-on-surface hover:text-light-primary'
    }`;

  return (
    <>
      {/* Primary Navigation Bar */}
      <header
        className={`sticky top-0 z-40 bg-gradient-to-r from-[#FCF9F6] via-[#FFF4F6] to-[#FCF9F6] ${
          mobileMenuOpen ? 'shadow-sm' : 'border-b border-light-outline-variant/60'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-lg">
          {/* Brand Logo */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              id="mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close side menu' : 'Open side menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(onNavigateHome)}
              className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer group"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#813A49] via-[#C24565] to-[#DF7B57] text-white shadow-sm ring-2 ring-[#F5DDDF] group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  spa
                </span>
              </span>
              <span className="font-brand text-[25px] sm:text-[29px] leading-none tracking-normal whitespace-nowrap flex items-baseline gap-1.5">
                <span className="bg-gradient-to-r from-[#6D1D3A] via-[#A83259] to-[#C94A6A] bg-clip-text text-transparent">
                  Beauty
                </span>
                <span className="bg-gradient-to-r from-[#C94A6A] via-[#DE6A5E] to-[#C58B2B] bg-clip-text text-transparent">
                  Bloom
                </span>
              </span>
            </button>
          </div>

          {/* Center Navigation Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => handleLinkClick(onNavigateHome)}
              className={navLinkClass(activeView === 'home')}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(() => onNavigateShop('all'))}
              className={navLinkClass(activeView === 'shop' && activeCategory === 'all')}
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(() => onNavigateShop('skincare'))}
              className={navLinkClass(activeView === 'shop' && activeCategory === 'skincare')}
            >
              Skincare
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(() => onNavigateShop('haircare'))}
              className={navLinkClass(activeView === 'shop' && activeCategory === 'haircare')}
            >
              Haircare
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(() => onNavigateShop('makeup'))}
              className={navLinkClass(activeView === 'shop' && activeCategory === 'makeup')}
            >
              Makeup
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(() => onScrollSection('why-beauty-bloom'))}
              className={navLinkClass(false)}
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(onOpenContact)}
              className={navLinkClass(false)}
            >
              Contact Us
            </button>
            {user && onOpenOrdersReturns && (
              <button
                type="button"
                onClick={() => handleLinkClick(onOpenOrdersReturns)}
                className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-light-primary hover:text-light-primary-container py-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  local_shipping
                </span>
                <span>Orders &amp; Returns</span>
              </button>
            )}
          </nav>

          {/* Right Utility Actions (Clean: Search + Shopping bag) */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              aria-label="Search products"
              onClick={onOpenSearch}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                search
              </span>
            </button>

            <button
              type="button"
              aria-label={`Shopping bag (${cartCount} items)`}
              onClick={onOpenCart}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Side Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 flex bg-black/40"
            role="dialog"
            aria-modal="true"
            aria-label="Side navigation menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="w-72 max-w-[85vw] bg-light-surface h-full shadow-2xl border-r border-light-outline-variant/60 flex flex-col justify-between overflow-y-auto px-6 py-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-light-outline-variant/50">
                  <span className="font-brand text-2xl bg-gradient-to-r from-[#6D1D3A] via-[#C24565] to-[#C58B2B] bg-clip-text text-transparent">
                    Beauty Bloom
                  </span>
                  <button
                    type="button"
                    aria-label="Close side menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                <nav aria-label="Side navigation" className="flex flex-col gap-1.5 items-stretch">
                  <button
                    type="button"
                    onClick={() => handleLinkClick(onNavigateHome)}
                    className={`text-left font-label text-label-lg py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                      activeView === 'home'
                        ? 'text-light-primary bg-blush-tint/50 font-semibold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(() => onNavigateShop('all'))}
                    className={`text-left font-label text-label-lg py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                      activeView === 'shop' && activeCategory === 'all'
                        ? 'text-light-primary bg-blush-tint/50 font-semibold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Shop
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(() => onNavigateShop('skincare'))}
                    className={`text-left font-label text-label-lg py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                      activeView === 'shop' && activeCategory === 'skincare'
                        ? 'text-light-primary bg-blush-tint/50 font-semibold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Skincare
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(() => onNavigateShop('haircare'))}
                    className={`text-left font-label text-label-lg py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                      activeView === 'shop' && activeCategory === 'haircare'
                        ? 'text-light-primary bg-blush-tint/50 font-semibold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Haircare
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(() => onNavigateShop('makeup'))}
                    className={`text-left font-label text-label-lg py-2 px-3 rounded-lg cursor-pointer transition-colors ${
                      activeView === 'shop' && activeCategory === 'makeup'
                        ? 'text-light-primary bg-blush-tint/50 font-semibold'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Makeup
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(() => onScrollSection('why-beauty-bloom'))}
                    className="text-left font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low py-2 px-3 rounded-lg cursor-pointer transition-colors"
                  >
                    About Us
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(onOpenContact)}
                    className="text-left font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low py-2 px-3 rounded-lg cursor-pointer transition-colors"
                  >
                    Contact Us
                  </button>

                  {user && onOpenOrdersReturns && (
                    <button
                      type="button"
                      onClick={() => handleLinkClick(onOpenOrdersReturns)}
                      className="mt-1 flex items-center justify-between gap-2 text-left font-label text-label-lg text-light-primary font-semibold py-2.5 px-3 rounded-lg bg-blush-tint/70 border border-light-primary/20 hover:bg-blush-tint transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          local_shipping
                        </span>
                        <span>Orders, Tracking &amp; Returns</span>
                      </span>
                      {ordersCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary text-label-sm tabular-nums">
                          {ordersCount}
                        </span>
                      )}
                    </button>
                  )}
                </nav>
              </div>

              {onOpenAuth && (
                <div className="pt-4 mt-4 border-t border-light-outline-variant/50">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => handleLinkClick(() => onOpenAuth('login'))}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        person
                      </span>
                      <span className="truncate">{user.name}</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleLinkClick(() => onOpenAuth('login'))}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border border-light-primary bg-light-surface-container-lowest px-3 py-2 font-label text-label-md text-light-primary hover:bg-blush-tint/50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          person
                        </span>
                        <span>Sign In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(() => onOpenAuth('signup'))}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg bg-light-primary text-light-on-primary px-3 py-2 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          person_add
                        </span>
                        <span>Sign Up</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </header>
    </>
  );
};
