import React, { useState } from 'react';
import type { CategoryId, UserAccount } from '../types/store';

interface NavbarProps {
  activeView: 'home' | 'shop';
  activeCategory: CategoryId | 'all';
  cartCount: number;
  wishlistCount?: number;
  user?: UserAccount | null;
  onNavigateHome: () => void;
  onNavigateShop: (category?: CategoryId | 'all') => void;
  onScrollSection: (sectionId: string) => void;
  onOpenSearch: () => void;
  onOpenWishlist?: () => void;
  onOpenCart: () => void;
  onOpenAuth?: (mode?: 'login' | 'signup') => void;
  onOpenContact: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  activeCategory,
  cartCount,
  user,
  onNavigateHome,
  onNavigateShop,
  onScrollSection,
  onOpenSearch,
  onOpenCart,
  onOpenAuth,
  onOpenContact,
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
        className={`sticky top-0 z-40 bg-light-surface ${
          mobileMenuOpen ? 'shadow-sm' : 'border-b border-light-outline-variant/60'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl h-14 flex items-center justify-between gap-gutter-lg">
          {/* Brand Logo */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              id="mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(onNavigateHome)}
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  spa
                </span>
              </span>
              <span className="font-brand text-[23px] sm:text-2xl font-bold tracking-tight text-light-on-surface">
                Beauty Bloom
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

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant/60 bg-light-surface px-gutter-lg py-gutter-md">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-sm items-start">
              <button
                type="button"
                onClick={() => handleLinkClick(onNavigateHome)}
                className={`font-label text-label-lg py-1.5 cursor-pointer ${
                  activeView === 'home' ? 'text-light-primary' : 'text-light-on-surface'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(() => onNavigateShop('all'))}
                className={`font-label text-label-lg py-1.5 cursor-pointer ${
                  activeView === 'shop' && activeCategory === 'all'
                    ? 'text-light-primary'
                    : 'text-light-on-surface'
                }`}
              >
                Shop
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(() => onNavigateShop('skincare'))}
                className={`font-label text-label-lg py-1.5 cursor-pointer ${
                  activeView === 'shop' && activeCategory === 'skincare'
                    ? 'text-light-primary'
                    : 'text-light-on-surface'
                }`}
              >
                Skincare
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(() => onNavigateShop('haircare'))}
                className={`font-label text-label-lg py-1.5 cursor-pointer ${
                  activeView === 'shop' && activeCategory === 'haircare'
                    ? 'text-light-primary'
                    : 'text-light-on-surface'
                }`}
              >
                Haircare
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(() => onNavigateShop('makeup'))}
                className={`font-label text-label-lg py-1.5 cursor-pointer ${
                  activeView === 'shop' && activeCategory === 'makeup'
                    ? 'text-light-primary'
                    : 'text-light-on-surface'
                }`}
              >
                Makeup
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(() => onScrollSection('why-beauty-bloom'))}
                className="font-label text-label-lg text-light-on-surface py-1.5 cursor-pointer"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(onOpenContact)}
                className="font-label text-label-lg text-light-on-surface py-1.5 cursor-pointer"
              >
                Contact Us
              </button>
              {onOpenAuth && (
                <div className="pt-gutter-sm">
                  {user ? (
                    <button
                      type="button"
                      onClick={() => handleLinkClick(() => onOpenAuth('login'))}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        person
                      </span>
                      <span>{user.name}</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleLinkClick(() => onOpenAuth('login'))}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border border-light-primary bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-primary hover:bg-blush-tint/50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          person
                        </span>
                        <span>Sign In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(() => onOpenAuth('signup'))}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg bg-light-primary text-light-on-primary px-4 py-2 font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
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
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
