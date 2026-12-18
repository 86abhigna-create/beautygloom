import React from 'react';
import { useCatalog } from '../context/CatalogContext';
import type { CategoryId } from '../types/store';
import { StoreImage } from './StoreImage';

interface CategoryGridProps {
  onSelectCategory: (category: CategoryId | 'all') => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory }) => {
  const { categories: CATEGORIES } = useCatalog();
  return (
    <section id="categories" className="py-4 lg:py-6 bg-light-surface">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface text-balance">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline cursor-pointer self-start sm:self-auto"
          >
            <span>View all</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-stretch">
          {CATEGORIES.map((category, idx) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className={`group relative h-48 sm:h-52 md:h-56 lg:h-64 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-state-change cursor-pointer block ${
                idx === CATEGORIES.length - 1 ? 'col-span-2 sm:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <StoreImage
                src={category.image}
                alt={category.alt}
                className="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-3.5 sm:p-4 text-left">
                <h3 className="font-title text-body-md sm:text-title-md font-semibold text-white">
                  {category.name}
                </h3>
                <p className="font-body text-body-xs text-white/80">
                  {category.countLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
