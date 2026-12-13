import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ClientConfig } from '../config/clientConfig';
import { getNextRoomIndex } from '../utils/propertyLogic';

interface RoomTourSectionProps {
  config: ClientConfig;
}

export function RoomTourSection({ config }: RoomTourSectionProps) {
  const rooms = config.roomTour;
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const currentRoom = rooms[activeIndex] ?? rooms[0];

  const handlePrev = () => {
    setActiveIndex((idx) => getNextRoomIndex(idx, rooms.length, 'prev'));
  };

  const handleNext = () => {
    setActiveIndex((idx) => getNextRoomIndex(idx, rooms.length, 'next'));
  };

  return (
    <section
      id="room-tour"
      className="scroll-mt-20 py-20 sm:py-28 bg-[#FAF8F4] border-b border-[#1C1B19]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#946F2A] tracking-wide mb-2">
              Curated Interiors · Materiality &amp; Light
            </p>
            <h2
              className="font-serif-display text-3xl sm:text-5xl font-medium text-[#1C1B19] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Interior Room Tour
            </h2>
          </div>

          {/* Room quick selector buttons */}
          <div
            role="group"
            aria-label="Select room in tour"
            className="flex items-center gap-1 p-1 bg-[#F2EFE9] border border-[#1C1B19]/10 overflow-x-auto max-w-full self-start md:self-auto"
          >
            {rooms.map((room, idx) => (
              <button
                key={room.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  idx === activeIndex
                    ? 'bg-[#1C1B19] text-[#FAF8F4]'
                    : 'text-[#5E5A53] hover:text-[#1C1B19]'
                }`}
              >
                {room.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Room Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Architectural Room Visual */}
          <div className="lg:col-span-8 min-w-0 relative overflow-hidden bg-[#1C1B19] border border-[#1C1B19]/12 h-[280px] sm:h-[420px] lg:h-[520px]">
            {!failedImages[currentRoom.id] ? (
              <img
                key={currentRoom.id}
                src={currentRoom.image}
                alt={currentRoom.imageAlt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [currentRoom.id]: true }))
                }
                className="w-full h-full object-cover object-center transition-opacity duration-300"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#2B2926] to-[#1C1B19] flex flex-col items-center justify-center p-8 text-center text-[#FAF8F4]">
                <p className="font-serif-display text-3xl">{currentRoom.name}</p>
                <p className="mt-2 text-sm text-[#FAF8F4]/70">{currentRoom.subtitle}</p>
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1C1B19]/75 to-transparent"
            />

            <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-end justify-between text-[#FAF8F4]">
              <div>
                <p className="text-xs text-[#E6CFA0] tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(rooms.length).padStart(2, '0')} · {currentRoom.subtitle}
                </p>
                <p className="font-serif-display text-2xl sm:text-3xl font-medium">
                  {currentRoom.name}
                </p>
              </div>
            </div>
          </div>

          {/* Room Description & Prev/Next Controls */}
          <div className="lg:col-span-4 bg-[#F2EFE9] border border-[#1C1B19]/12 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#946F2A] tabular-nums">
                Room {String(activeIndex + 1).padStart(2, '0')} of{' '}
                {String(rooms.length).padStart(2, '0')}
              </p>
              <h3 className="mt-2 font-serif-display text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                {currentRoom.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#5E5A53]">
                {currentRoom.subtitle}
              </p>

              <p className="mt-5 text-sm sm:text-base text-[#1C1B19]/85 leading-relaxed">
                {currentRoom.description}
              </p>

              <dl className="mt-6 pt-5 border-t border-[#1C1B19]/12 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-[#5E5A53]">Typical Proportions</dt>
                  <dd className="mt-1 font-semibold text-[#1C1B19] tabular-nums">
                    {currentRoom.dimensions}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5E5A53]">Signature Finishes</dt>
                  <dd className="mt-1 font-medium text-[#1C1B19]">{currentRoom.finish}</dd>
                </div>
              </dl>
            </div>

            {/* Previous & Next Tour Controls */}
            <div className="mt-8 pt-5 border-t border-[#1C1B19]/12 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous room"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#1C1B19]/25 hover:border-[#1C1B19] hover:bg-[#FAF8F4] text-sm font-semibold text-[#1C1B19] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next room"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#1C1B19] hover:bg-[#946F2A] text-sm font-semibold text-[#FAF8F4] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
