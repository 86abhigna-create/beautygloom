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
    <section className="py-10 lg:py-14 bg-gradient-to-br from-[#F7EFE6] via-[#F2E4D6] to-[#EAD7C4] border-y border-[#DFC7B0]">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <span className="font-label text-label-sm text-[#8B5229] uppercase tracking-wider font-semibold">
              Mindful Apothecary
            </span>
            <h2 className="font-headline text-headline-md sm:text-headline-lg font-semibold text-[#2C1A0E] mt-1 text-balance">
              The Beauty Bloom Daily Ritual
            </h2>
            <p className="font-body text-body-md text-[#5D412E] mt-1.5 text-pretty">
              Every formula is purposefully crafted to bring effortless ease, calm hydration, and a healthy glow to your everyday routine.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onSelectCategory('skincare')}
              className="px-3.5 py-1.5 rounded-full border border-[#CFAF93] bg-white/85 text-[#3A2416] hover:border-[#8B5229] hover:bg-[#FAF2EA] hover:text-[#704020] font-label text-label-md transition-colors cursor-pointer"
            >
              Skincare
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('haircare')}
              className="px-3.5 py-1.5 rounded-full border border-[#CFAF93] bg-white/85 text-[#3A2416] hover:border-[#8B5229] hover:bg-[#FAF2EA] hover:text-[#704020] font-label text-label-md transition-colors cursor-pointer"
            >
              Haircare
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('makeup')}
              className="px-3.5 py-1.5 rounded-full border border-[#CFAF93] bg-white/85 text-[#3A2416] hover:border-[#8B5229] hover:bg-[#FAF2EA] hover:text-[#704020] font-label text-label-md transition-colors cursor-pointer"
            >
              Makeup
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          {RITUAL_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-white/90 border border-[#DFC7B0] p-6 flex flex-col justify-between shadow-xs hover:border-[#B8845A] hover:shadow-sm transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-body-sm font-semibold text-[#8B5229]">
                    Step {item.step}
                  </span>
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#F3E2D1] to-[#E6CAAE] text-[#704020] ring-1 ring-[#D4AE8B] shadow-2xs"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  </span>
                </div>
                <h3 className="font-title text-title-md font-semibold text-[#2C1A0E]">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-[#5D412E] mt-2 text-pretty leading-relaxed">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-[#8B5229] hover:text-[#683A18] hover:underline mt-5 self-start cursor-pointer transition-colors"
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
