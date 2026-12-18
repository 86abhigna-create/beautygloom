import React from 'react';
import type { CategoryId } from '../types/store';

interface DailyRitualSectionProps {
  onSelectCategory: (category: CategoryId) => void;
}

const RITUAL_STEPS = [
  {
    step: '01',
    icon: 'water_drop',
    title: 'Balance & Clarify',
    description:
      'Target enlarged pores and regulate midday sebum with pure Niacinamide and clarifying botanical infusions.',
    category: 'skincare' as CategoryId,
    linkText: 'Explore Serums',
  },
  {
    step: '02',
    icon: 'spa',
    title: 'Barrier Hydration',
    description:
      'Seal in deep, oil-free moisture with fermented rice water and Vitamin C sorbets designed for tropical humidity.',
    category: 'skincare' as CategoryId,
    linkText: 'Explore Moisturizers',
  },
  {
    step: '03',
    icon: 'wb_sunny',
    title: 'Invisible Shield',
    description:
      'Protect against UV exposure with zero white cast and finish with lightweight, pore-blurring mineral shades.',
    category: 'makeup' as CategoryId,
    linkText: 'Explore Protection',
  },
];

export const DailyRitualSection: React.FC<DailyRitualSectionProps> = ({ onSelectCategory }) => {
  return (
    <section className="py-8 lg:py-12 bg-gradient-to-b from-light-surface via-[#FAF6F2] to-light-surface">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
              Mindful Apothecary
            </span>
            <h2 className="font-brand text-headline-md sm:text-headline-lg font-bold text-light-on-surface mt-1 text-balance">
              The Beauty Bloom Daily Ritual
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1.5 text-pretty">
              Every formula is purposefully crafted to bring effortless ease, calm hydration, and a healthy glow to your everyday routine.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onSelectCategory('skincare')}
              className="px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary hover:text-light-primary font-label text-label-md transition-colors cursor-pointer"
            >
              Skincare
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('haircare')}
              className="px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary hover:text-light-primary font-label text-label-md transition-colors cursor-pointer"
            >
              Haircare
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('makeup')}
              className="px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary hover:text-light-primary font-label text-label-md transition-colors cursor-pointer"
            >
              Makeup
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          {RITUAL_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-white border border-light-outline-variant/50 p-6 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-body-sm font-semibold text-light-secondary/80">
                    Step {item.step}
                  </span>
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FAF3EE] text-light-primary"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </span>
                </div>
                <h3 className="font-title text-title-md font-semibold text-light-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-2 text-pretty leading-relaxed">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline mt-5 self-start cursor-pointer"
              >
                <span>{item.linkText}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
