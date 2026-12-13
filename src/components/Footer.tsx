import type { ClientConfig } from '../config/clientConfig';

interface FooterProps {
  config: ClientConfig;
}

export function Footer({ config }: FooterProps) {
  return (
    <footer className="bg-[#1C1B19] text-[#FAF8F4] border-t border-[#FAF8F4]/12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10 pb-10 border-b border-[#FAF8F4]/12">
          <div className="max-w-md">
            <p className="font-serif-display text-2xl font-semibold text-[#FAF8F4]">
              {config.brand.name}
            </p>
            <p className="mt-2 text-sm text-[#FAF8F4]/68 leading-relaxed">
              {config.brand.address}
            </p>
            <p className="mt-1 text-xs text-[#FAF8F4]/50">
              Developed by {config.brand.developer} · {config.brand.possession}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-[#FAF8F4]/78"
          >
            <a href="#residences" className="hover:text-[#FAF8F4] transition-colors">
              Residences
            </a>
            <a href="#floor-plans" className="hover:text-[#FAF8F4] transition-colors">
              Floor Plans
            </a>
            <a href="#room-tour" className="hover:text-[#FAF8F4] transition-colors">
              Interiors
            </a>
            <a href="#amenities" className="hover:text-[#FAF8F4] transition-colors">
              Amenities
            </a>
            <a href="#location" className="hover:text-[#FAF8F4] transition-colors">
              Location
            </a>
            <a href="#enquiry" className="hover:text-[#FAF8F4] transition-colors">
              Enquire
            </a>
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#FAF8F4]/50">
          <p>
            © {new Date().getFullYear()} {config.brand.name}. Architectural showcase demonstration.
          </p>
          <p className="tabular-nums">Reference {config.brand.reraId}</p>
        </div>
      </div>
    </footer>
  );
}
