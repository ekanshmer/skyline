import { useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import type { ClientConfig } from '../config/clientConfig';

interface HeroSectionProps {
  config: ClientConfig;
}

export function HeroSection({ config }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const handleExploreClick = () => {
    const target = document.getElementById('residences');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="top" className="relative w-full">
      {/* Full-screen architectural hero with slow zoom */}
      <div className="relative h-screen min-h-[640px] max-h-[1040px] w-full overflow-hidden bg-[#1C1B19]">
        {!imgError ? (
          <img
            src={config.images.hero}
            alt={`${config.brand.name} exterior architectural view at golden hour`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center animate-hero-zoom"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#2B2926] via-[#1C1B19] to-[#3B3224]"
          />
        )}

        {/* Measured multi-stop scrim guaranteeing >= 4.5:1 legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1C1B19]/90 via-[#1C1B19]/42 to-[#1C1B19]/35"
        />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-8 flex flex-col justify-end pb-14 sm:pb-20 pt-28">
          <div className="max-w-3xl">
            <p className="text-sm sm:text-[15px] font-medium text-[#E6CFA0] tracking-wide mb-4">
              {config.hero.eyebrow}
            </p>
            <h1
              className="font-serif-display text-[#FAF8F4] font-medium leading-[1.06] tracking-tight"
              style={{
                fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)',
                textWrap: 'balance',
              }}
            >
              {config.hero.headline}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#FAF8F4]/85 leading-relaxed max-w-2xl">
              {config.hero.subheadline}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={handleExploreClick}
                className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#B68D40] hover:bg-[#946F2A] text-[#FAF8F4] text-sm font-semibold tracking-wide transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1B19]"
              >
                <span>{config.hero.ctaLabel}</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#floor-plans"
                className="text-sm font-medium text-[#FAF8F4]/90 hover:text-white underline underline-offset-4 transition-colors duration-200 whitespace-nowrap shrink-0 py-2"
              >
                View 2BHK &amp; 3BHK cutaways
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural key figures band directly beneath hero */}
      <div className="bg-[#1C1B19] text-[#FAF8F4] border-t border-[#FAF8F4]/12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {config.hero.metrics.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <span className="text-xs text-[#FAF8F4]/60">{item.label}</span>
              <span className="text-base sm:text-lg font-medium text-[#FAF8F4] tabular-nums">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
