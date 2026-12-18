import React, { useEffect, useState } from 'react';
import { IMAGES } from '../data/catalog';
import { StoreImage } from './StoreImage';

interface HeroSlide {
  src: string;
  mobileSrc?: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    src: IMAGES.heroGlowDesktop,
    mobileSrc: IMAGES.heroGlowMobile,
    alt: 'Beauty Bloom — Glow Naturally',
  },
  {
    src: IMAGES.heroFacesDesktop,
    mobileSrc: IMAGES.heroFacesMobile,
    alt: 'Beauty Bloom — Faces Canada Luxury Beauty Collection',
  },
  {
    src: IMAGES.hero,
    alt: 'Beauty Bloom — Pastel Pink Beauty Product Collage',
  },
  {
    src: IMAGES.heroSlide2,
    alt: 'Beauty Bloom — Glamorous Rose-Kissed Beauty Flat Lay',
  },
];

interface HeroProps {
  onShopNow?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onShopNow }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || HERO_SLIDES.length <= 1) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const goToPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section className="bg-light-surface-container-low pt-0 pb-0">
      <div className="w-full px-0">
        <div
          className="w-full relative rounded-none overflow-hidden shadow-sm h-[76vh] sm:h-auto sm:aspect-video max-h-[calc(100vh-4rem)] bg-light-surface-container-low group"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label="Featured beauty collections"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.src}
              className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-out ${
                idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
              aria-hidden={idx !== activeIndex}
            >
              {slide.mobileSrc ? (
                <>
                  <StoreImage
                    src={slide.mobileSrc}
                    alt={slide.alt}
                    eager={idx === 0}
                    className="w-full h-full object-cover object-center block sm:hidden"
                  />
                  <StoreImage
                    src={slide.src}
                    alt={slide.alt}
                    eager={idx === 0}
                    className="w-full h-full object-cover object-center hidden sm:block"
                  />
                </>
              ) : (
                <StoreImage
                  src={slide.src}
                  alt={slide.alt}
                  eager={idx === 0}
                  className="w-full h-full object-cover object-center block"
                />
              )}

              {idx === 0 && onShopNow && (
                <button
                  type="button"
                  onClick={onShopNow}
                  aria-label="Shop Now — Explore Beauty Bloom products"
                  className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
                />
              )}
            </div>
          ))}

          {/* Left / Right Side Arrows */}
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white text-light-on-surface shadow-md backdrop-blur-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-[22px] sm:text-[24px]" aria-hidden="true">
              chevron_left
            </span>
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white text-light-on-surface shadow-md backdrop-blur-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-[22px] sm:text-[24px]" aria-hidden="true">
              chevron_right
            </span>
          </button>

          {/* Slide Indicators */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-black/25 backdrop-blur-xs">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.alt}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show slide ${idx + 1} of ${HERO_SLIDES.length}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-white' : 'w-2 bg-white/60 hover:bg-white/90'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
