import type { ClientConfig } from '../config/clientConfig';

interface AmenitiesSectionProps {
  config: ClientConfig;
}

export function AmenitiesSection({ config }: AmenitiesSectionProps) {
  return (
    <section id="amenities" className="scroll-mt-20 py-20 sm:py-28 bg-[#1C1B19] text-[#FAF8F4]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium text-[#D8B46C] tracking-wide mb-2">
            Private Club &amp; Hospitality · Residents Only
          </p>
          <h2
            className="font-serif-display text-3xl sm:text-5xl font-medium text-[#FAF8F4] leading-[1.1]"
            style={{ textWrap: 'balance' }}
          >
            Curated Amenities
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#FAF8F4]/72 leading-relaxed">
            Three dedicated levels of wellness, landscaped sanctuary, and quiet entertaining crafted exclusively for our thirty-two households.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-[#FAF8F4]/14">
          {config.amenities.map((amenity) => (
            <article
              key={amenity.id}
              className="py-8 md:pr-8 border-b border-[#FAF8F4]/14 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <span className="font-serif-display text-2xl text-[#D8B46C] tabular-nums">
                    {amenity.index}.
                  </span>
                  <span className="text-xs text-[#FAF8F4]/55">{amenity.level}</span>
                </div>
                <h3 className="font-serif-display text-2xl sm:text-[26px] font-medium text-[#FAF8F4] leading-snug">
                  {amenity.title}
                </h3>
                <p className="mt-3 text-sm text-[#FAF8F4]/80 leading-relaxed">
                  {amenity.summary}
                </p>
              </div>
              <p className="mt-5 pt-4 border-t border-[#FAF8F4]/10 text-xs text-[#FAF8F4]/58 leading-relaxed">
                {amenity.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
