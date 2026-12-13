import { useState } from 'react';
import { Check } from 'lucide-react';
import type { ClientConfig, FlatType } from '../config/clientConfig';
import { formatCurrency } from '../utils/propertyLogic';
import { FloorPlan3DCanvas } from './FloorPlan3DCanvas';

interface FloorPlansSectionProps {
  config: ClientConfig;
  onSelectPlanEnquiry: (planType: FlatType) => void;
}

export function FloorPlansSection({ config, onSelectPlanEnquiry }: FloorPlansSectionProps) {
  const [activeTab, setActiveTab] = useState<FlatType>('2BHK');
  const activeSpec =
    config.floorPlans.find((p) => p.id === activeTab) ?? config.floorPlans[0];

  return (
    <section
      id="floor-plans"
      className="scroll-mt-20 py-20 sm:py-28 bg-[#F2EFE9] border-b border-[#1C1B19]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#946F2A] tracking-wide mb-2">
              Architectural Layouts · Interactive 3D Cutaways
            </p>
            <h2
              className="font-serif-display text-3xl sm:text-5xl font-medium text-[#1C1B19] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Floor Plans
            </h2>
          </div>

          {/* 2BHK / 3BHK accessible tab switcher */}
          <div
            role="tablist"
            aria-label="Floor plan configurations"
            className="inline-flex items-center p-1 bg-[#FAF8F4] border border-[#1C1B19]/12 self-start md:self-auto"
          >
            {config.floorPlans.map((plan) => {
              const isSelected = plan.id === activeTab;
              return (
                <button
                  key={plan.id}
                  id={`tab-${plan.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`panel-${plan.id}`}
                  onClick={() => setActiveTab(plan.id)}
                  className={`px-6 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#1C1B19] text-[#FAF8F4]'
                      : 'text-[#5E5A53] hover:text-[#1C1B19]'
                  }`}
                >
                  {plan.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cutaway 3D Viewport + Architectural Spec Sheet */}
        <div
          id={`panel-${activeSpec.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeSpec.id}`}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          <div className="lg:col-span-7">
            <FloorPlan3DCanvas config={config} planType={activeSpec.id} />
          </div>

          <div className="lg:col-span-5 bg-[#FAF8F4] border border-[#1C1B19]/12 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#5E5A53] tabular-nums">{activeSpec.subtitle}</p>
              <h3 className="mt-1.5 font-serif-display text-3xl font-medium text-[#1C1B19]">
                {activeSpec.title}
              </h3>
              <p className="mt-3 text-sm text-[#5E5A53] leading-relaxed">
                {activeSpec.description}
              </p>

              {/* Key Area & Price Metrics */}
              <div className="mt-6 py-5 border-y border-[#1C1B19]/10 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-[#5E5A53]">Super Area</p>
                  <p className="mt-1 text-base font-semibold text-[#1C1B19] tabular-nums">
                    {activeSpec.superAreaSqFt.toLocaleString(config.brand.currencyLocale)} sq.ft
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5E5A53]">Carpet Area</p>
                  <p className="mt-1 text-base font-semibold text-[#1C1B19] tabular-nums">
                    {activeSpec.carpetAreaSqFt.toLocaleString(config.brand.currencyLocale)} sq.ft
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5E5A53]">From</p>
                  <p className="mt-1 text-base font-semibold text-[#946F2A] tabular-nums">
                    {formatCurrency(
                      activeSpec.startingPrice,
                      config.brand.currencySymbol,
                      config.brand.currencyLocale,
                    )}
                  </p>
                </div>
              </div>

              {/* Room Dimensions Table */}
              <div className="mt-6">
                <h4 className="text-xs font-semibold text-[#1C1B19] tracking-wide mb-3">
                  Room Dimensions
                </h4>
                <dl className="divide-y divide-[#1C1B19]/8 text-sm">
                  {activeSpec.dimensions.map((item) => (
                    <div key={item.room} className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-[#5E5A53]">{item.room}</dt>
                      <dd className="font-medium text-[#1C1B19] tabular-nums">{item.size}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Spatial Highlights */}
              <ul className="mt-6 space-y-2 text-sm text-[#5E5A53]">
                {activeSpec.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 text-[#946F2A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 pt-5 border-t border-[#1C1B19]/10">
              <button
                type="button"
                onClick={() => onSelectPlanEnquiry(activeSpec.id)}
                className="w-full py-3.5 px-5 bg-[#1C1B19] hover:bg-[#946F2A] text-[#FAF8F4] text-sm font-semibold transition-colors cursor-pointer"
              >
                Request {activeSpec.id} Brochure &amp; Price Sheet
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
