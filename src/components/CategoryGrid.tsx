import React from 'react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId } from '../types/store';
import { StoreImage } from './StoreImage';

interface CategoryGridProps {
  onSelectCategory: (category: CategoryId | 'all') => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory }) => {
  return (
    <section id="categories" className="pt-5 pb-6 lg:pt-8 lg:pb-8 bg-light-surface">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
              Shop by Category
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1 text-balance">
              Curated rituals across skin, hair, colour, and daily self-care.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            <span>View all categories</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-gutter-md items-stretch">
          {CATEGORIES.map((category, idx) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className={`group h-full text-left rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-hidden flex flex-col hover:border-light-primary/50 hover:shadow-md transition-all duration-state-change cursor-pointer ${
                idx === CATEGORIES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              {/* Single Image Box (Flush at top, generous showcase height) */}
              <div className="h-52 sm:h-60 lg:h-64 w-full overflow-hidden bg-champagne-tint/30 shrink-0 relative">
                <StoreImage
                  src={category.image}
                  alt={category.alt}
                  className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
                />
              </div>

              <div className="p-3 flex items-center justify-between gap-2 w-full flex-1">
                <div>
                  <h3 className="font-title text-body-md font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                    {category.name}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {category.countLabel}
                  </p>
                </div>
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant group-hover:text-light-primary shrink-0 transition-colors"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
