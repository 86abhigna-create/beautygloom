import React from 'react';
import type { UserAccount } from '../types/store';

interface BottomNavProps {
  activeView: 'home' | 'shop';
  wishlistCount: number;
  user: UserAccount | null;
  onNavigateHome: () => void;
  onNavigateShop: () => void;
  onOpenWishlist: () => void;
  onOpenAuth: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  wishlistCount,
  user,
  onNavigateHome,
  onNavigateShop,
  onOpenWishlist,
  onOpenAuth,
}) => {
  const itemClass = (isActive: boolean) =>
    `relative inline-flex flex-col items-center justify-center gap-0.5 min-h-[48px] px-2 rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
      isActive
        ? 'text-light-primary'
        : 'text-light-on-surface-variant hover:text-light-primary'
    }`;

  return (
    <nav
      aria-label="Bottom navigation"
      className="sticky bottom-0 z-30 bg-light-surface/95 backdrop-blur-md border-t border-light-outline-variant/60"
    >
      <div className="max-w-[640px] mx-auto px-gutter-md h-[60px] grid grid-cols-4 items-center gap-gutter-xs">
        <button
          type="button"
          onClick={onNavigateHome}
          aria-current={activeView === 'home' ? 'page' : undefined}
          className={itemClass(activeView === 'home')}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            home
          </span>
          <span className="font-label text-label-sm sm:text-label-md">Home</span>
        </button>

        <button
          type="button"
          onClick={onNavigateShop}
          aria-current={activeView === 'shop' ? 'page' : undefined}
          className={itemClass(activeView === 'shop')}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            storefront
          </span>
          <span className="font-label text-label-sm sm:text-label-md">Shop</span>
        </button>

        <button
          type="button"
          onClick={onOpenWishlist}
          aria-label={`Wishlist (${wishlistCount} saved)`}
          className={itemClass(false)}
        >
          <span className="relative inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              favorite
            </span>
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-2 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] leading-none tabular-nums">
                {wishlistCount}
              </span>
            )}
          </span>
          <span className="font-label text-label-sm sm:text-label-md">Wishlist</span>
        </button>

        <button
          type="button"
          onClick={onOpenAuth}
          aria-label={user ? `Account: ${user.name}` : 'Sign In'}
          className={itemClass(false)}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            person
          </span>
          <span className="font-label text-label-sm sm:text-label-md truncate max-w-[72px] sm:max-w-[110px]">
            {user ? user.name.split(' ')[0] : 'Sign In'}
          </span>
        </button>
      </div>
    </nav>
  );
};
