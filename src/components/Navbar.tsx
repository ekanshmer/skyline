import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { ClientConfig } from '../config/clientConfig';

interface NavbarProps {
  config: ClientConfig;
}

const NAV_LINKS = [
  { href: '#residences', label: 'Residences' },
  { href: '#floor-plans', label: 'Floor Plans' },
  { href: '#room-tour', label: 'Interiors' },
  { href: '#amenities', label: 'Amenities' },
  { href: '#location', label: 'Location' },
];

export function Navbar({ config }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#FAF8F4] border-b border-[#1C1B19]/10 text-[#1C1B19]'
          : 'bg-gradient-to-b from-[#1C1B19]/70 to-transparent text-[#FAF8F4]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-serif-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
        >
          {config.brand.name}
        </a>

        {/* Zone 2: 5 clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap shrink-0 transition-colors duration-200 underline-offset-4 hover:underline ${
                scrolled
                  ? 'text-[#5E5A53] hover:text-[#1C1B19]'
                  : 'text-[#FAF8F4]/90 hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#enquiry"
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40] ${
              scrolled
                ? 'bg-[#1C1B19] text-[#FAF8F4] hover:bg-[#946F2A]'
                : 'bg-[#B68D40] text-[#FAF8F4] hover:bg-[#946F2A]'
            }`}
          >
            Enquire
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#1C1B19]/10 bg-[#FAF8F4] text-[#1C1B19] px-5 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-base font-medium text-[#1C1B19] border-b border-[#1C1B19]/8 last:border-b-0"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#enquiry"
            onClick={() => setMobileOpen(false)}
            className="mt-3 py-3 text-center text-sm font-semibold bg-[#1C1B19] text-[#FAF8F4]"
          >
            Enquire Now
          </a>
        </nav>
      )}
    </header>
  );
}
