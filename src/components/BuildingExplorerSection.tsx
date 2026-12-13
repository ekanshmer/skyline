import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Maximize2, MessageCircle, XCircle } from 'lucide-react';
import type { ClientConfig, FlatType, FlatUnit } from '../config/clientConfig';
import {
  buildWhatsAppUrl,
  filterFlats,
  formatCurrency,
  getAvailabilitySummary,
  type FlatFilter,
} from '../utils/propertyLogic';
import { Tower3DCanvas } from './Tower3DCanvas';

interface BuildingExplorerSectionProps {
  config: ClientConfig;
  selectedFlatId: string;
  onSelectFlat: (flatId: string) => void;
  onEnquireFlat: (flat: FlatUnit) => void;
}

const FILTERS: Array<{ id: FlatFilter; label: string }> = [
  { id: 'all', label: 'All Units' },
  { id: 'available', label: 'Available' },
  { id: '2BHK', label: '2BHK' },
  { id: '3BHK', label: '3BHK' },
];

export function BuildingExplorerSection({
  config,
  selectedFlatId,
  onSelectFlat,
  onEnquireFlat,
}: BuildingExplorerSectionProps) {
  const [activeFilter, setActiveFilter] = useState<FlatFilter>('all');

  const flats = config.building.flats;
  const summary = useMemo(() => getAvailabilitySummary(flats), [flats]);
  const filteredFlats = useMemo(
    () => filterFlats(flats, activeFilter),
    [flats, activeFilter],
  );

  const selectedFlat = useMemo(
    () => flats.find((f) => f.id === selectedFlatId) ?? flats[0],
    [flats, selectedFlatId],
  );

  const whatsAppHref = useMemo(
    () =>
      buildWhatsAppUrl(
        config.contact.whatsappNumber,
        config.brand.name,
        selectedFlat,
        config.brand.currencySymbol,
        config.brand.currencyLocale,
      ),
    [config, selectedFlat],
  );

  const isAvailable = selectedFlat.status === 'available';

  return (
    <section
      id="residences"
      className="scroll-mt-20 py-20 sm:py-28 bg-[#FAF8F4] border-b border-[#1C1B19]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading & Filter Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#946F2A] tracking-wide mb-2">
              {config.building.towerName} · {summary.available} of {summary.total} Available
            </p>
            <h2
              className="font-serif-display text-3xl sm:text-5xl font-medium text-[#1C1B19] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Interactive 3D Tower Explorer
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5E5A53] leading-relaxed">
              {config.building.subtitle}
            </p>
          </div>

          {/* Filter segmented control */}
          <div
            role="group"
            aria-label="Filter residences by availability or layout"
            className="inline-flex items-center gap-1 p-1 bg-[#F2EFE9] border border-[#1C1B19]/10 self-start lg:self-auto overflow-x-auto max-w-full"
          >
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeFilter === f.id
                    ? 'bg-[#1C1B19] text-[#FAF8F4]'
                    : 'text-[#5E5A53] hover:text-[#1C1B19]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 3D Tower + Flat Inspection Panel Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 columns: Unobstructed 3D Interactive Tower */}
          <div className="lg:col-span-7">
            <Tower3DCanvas
              config={config}
              flats={flats}
              activeFilter={activeFilter}
              selectedFlatId={selectedFlat.id}
              onSelectFlat={onSelectFlat}
            />
          </div>

          {/* Right 5 columns: Flat Inspection Panel */}
          <aside
            aria-label="Selected residence details"
            className="lg:col-span-5 flex flex-col justify-between bg-[#F2EFE9] border border-[#1C1B19]/12 p-6 sm:p-8"
          >
            <div>
              {/* Flat Header & Availability Status */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#1C1B19]/12">
                <div>
                  <p className="text-xs text-[#5E5A53] tabular-nums">
                    Floor {String(selectedFlat.floor).padStart(2, '0')} · {selectedFlat.wing} Wing
                  </p>
                  <h3 className="mt-1 font-serif-display text-3xl sm:text-4xl font-semibold text-[#1C1B19] tabular-nums">
                    Flat {selectedFlat.flatNumber}
                  </h3>
                </div>

                <div
                  data-testid="flat-availability-status"
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 pt-1 ${
                    isAvailable ? 'text-[#1E7A4D]' : 'text-[#B83B3B]'
                  }`}
                >
                  {isAvailable ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{isAvailable ? 'Available' : 'Sold'}</span>
                </div>
              </div>

              {/* Price & Core Specification Grid */}
              <div className="py-6 border-b border-[#1C1B19]/12 grid grid-cols-2 gap-y-5 gap-x-6">
                <div>
                  <p className="text-xs text-[#5E5A53]">Configuration</p>
                  <p className="mt-1 text-lg font-semibold text-[#1C1B19]">
                    {selectedFlat.type}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5E5A53]">Super Area</p>
                  <p className="mt-1 text-lg font-semibold text-[#1C1B19] tabular-nums">
                    {selectedFlat.areaSqFt.toLocaleString(config.brand.currencyLocale)} sq.ft
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5E5A53]">Guide Price</p>
                  <p className="mt-1 text-2xl font-serif-display font-semibold text-[#1C1B19] tabular-nums">
                    {formatCurrency(
                      selectedFlat.price,
                      config.brand.currencySymbol,
                      config.brand.currencyLocale,
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5E5A53]">Orientation</p>
                  <p className="mt-1 text-sm font-medium text-[#1C1B19] flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#946F2A] shrink-0" aria-hidden="true" />
                    <span>{selectedFlat.facing}</span>
                  </p>
                </div>
              </div>

              {/* Room Breakdown & Highlight */}
              <div className="py-5 border-b border-[#1C1B19]/12">
                <p className="text-xs text-[#5E5A53] tabular-nums">
                  {selectedFlat.bedrooms} Bedrooms · {selectedFlat.bathrooms} Bathrooms ·{' '}
                  {selectedFlat.balconies} Balconies · {selectedFlat.parkingSlots} Valet{' '}
                  {selectedFlat.parkingSlots === 1 ? 'Bay' : 'Bays'}
                </p>
                <p className="mt-2.5 text-sm text-[#1C1B19] leading-relaxed">
                  {selectedFlat.highlight}.
                </p>
              </div>

              {/* Primary WhatsApp CTA & Secondary Enquiry Trigger */}
              <div className="pt-6 flex flex-col gap-3">
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 bg-[#1C1B19] hover:bg-[#946F2A] text-[#FAF8F4] text-sm font-semibold transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68D40]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Ask on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => onEnquireFlat(selectedFlat)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#1C1B19]/25 hover:border-[#1C1B19] text-sm font-medium text-[#1C1B19] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isAvailable
                      ? `Reserve viewing for Flat ${selectedFlat.flatNumber}`
                      : `Join waitlist for ${selectedFlat.type}`}
                  </span>
                </button>
              </div>
            </div>

            {/* Compact Interactive Unit Directory (accessible mirror of 3D tower clicks) */}
            <div className="mt-7 pt-5 border-t border-[#1C1B19]/12">
              <div className="flex items-center justify-between text-xs text-[#5E5A53] mb-3">
                <span className="font-medium text-[#1C1B19]">Select a flat directly</span>
                <span className="tabular-nums">{filteredFlats.length} units shown</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 max-h-[144px] overflow-y-auto pr-1">
                {filteredFlats.map((unit) => {
                  const selected = unit.id === selectedFlat.id;
                  const avail = unit.status === 'available';
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => onSelectFlat(unit.id)}
                      aria-label={`Select Flat ${unit.flatNumber}, ${unit.type}, ${
                        avail ? 'Available' : 'Sold'
                      }`}
                      aria-pressed={selected}
                      className={`px-2 py-2 text-xs font-medium tabular-nums border transition-colors cursor-pointer flex items-center justify-between gap-1 ${
                        selected
                          ? 'bg-[#1C1B19] text-[#FAF8F4] border-[#1C1B19]'
                          : 'bg-[#FAF8F4] text-[#1C1B19] border-[#1C1B19]/12 hover:border-[#B68D40]'
                      }`}
                    >
                      <span>{unit.flatNumber}</span>
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 shrink-0 ${
                          avail ? 'bg-[#1E7A4D]' : 'bg-[#B83B3B]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export type { FlatType };
