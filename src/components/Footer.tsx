import React from 'react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId, InfoModalTopic } from '../types/store';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
  onScrollWhySkinora: () => void;
  onOpenInfoModal: (topic: InfoModalTopic) => void;
  onShareToast: (msg: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onScrollWhySkinora,
  onOpenInfoModal,
  onShareToast,
}) => {
  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        onShareToast('Store link copied to clipboard');
        return;
      } catch {
        // Fallback below
      }
    }
    onShareToast('Beauty Bloom — Discover Your Natural Glow');
  };

  return (
    <footer
      id="footer"
      className="bg-light-surface-container text-light-on-surface border-t border-light-outline-variant/50"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl py-section-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-xl pb-gutter-xl border-b border-light-outline-variant/50">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  spa
                </span>
              </span>
              <span className="font-brand text-2xl font-bold tracking-tight text-light-on-surface">Beauty Bloom</span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-xs text-pretty">
              Your Beauty, Your Confidence. Clean, modern skincare, haircare, and cosmetics crafted
              for everyday radiance.
            </p>
            <div className="flex items-center gap-gutter-sm pt-1">
              <button
                type="button"
                onClick={() => onShareToast('Following @beautybloom on Instagram')}
                aria-label="Beauty Bloom on Instagram"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface hover:text-light-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  photo_camera
                </span>
              </button>
              <button
                type="button"
                onClick={() => onShareToast('Beauty Bloom Rituals channel opening soon')}
                aria-label="Beauty Bloom on YouTube"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface hover:text-light-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  smart_display
                </span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share Beauty Bloom"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface hover:text-light-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  share
                </span>
              </button>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-light-on-surface">Shop</h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-light-primary transition-colors cursor-pointer text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand & Help */}
          <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-light-on-surface">Company &amp; Support</h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={onScrollWhySkinora}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('contact')}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('faqs')}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  FAQs
                </button>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-light-on-surface">Policies</h3>
            <ul className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('privacy')}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('terms')}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  Terms and Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('shipping')}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  Shipping Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('returns')}
                  className="hover:text-light-primary transition-colors cursor-pointer text-left"
                >
                  Return Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
          <p>© 2026 Beauty Bloom Pvt. Ltd. All rights reserved.</p>
          <p>Carefully crafted for radiant everyday rituals.</p>
        </div>
      </div>
    </footer>
  );
};
