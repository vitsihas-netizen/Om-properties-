import { ArrowUpRight } from 'lucide-react';
import { JODHPUR_DISTRICTS } from '../data/seed';
import type { Property } from '../shared/types';

interface NeighborhoodsSectionProps {
  properties: Property[];
  onSelectDistrict: (district: string) => void;
}

export function NeighborhoodsSection({ properties, onSelectDistrict }: NeighborhoodsSectionProps) {
  return (
    <section
      id="neighborhoods"
      className="py-16 md:py-24 bg-[#F2F0EC] dark:bg-[#15181C] border-t border-[#E4E0D8] dark:border-[#262B33] transition-colors duration-200"
    >
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        <div className="mb-10">
          <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0] mb-1.5">
            Locations
          </p>
          <h2 className="font-display text-[36px] md:text-[44px] leading-[1.08] font-medium text-[#141619] dark:text-[#F0EDE6]">
            Jodhpur Areas
          </h2>
        </div>

        <div className="border-t border-[#D8D3C8] dark:border-[#2A2F37]">
          {JODHPUR_DISTRICTS.map((district, idx) => {
            const count = properties.filter(
              (p) => p.neighborhood.toLowerCase() === district.filterKey.toLowerCase() && p.status !== 'draft'
            ).length;
            return (
              <button
                key={district.name}
                type="button"
                onClick={() => onSelectDistrict(district.filterKey)}
                className="group w-full text-left py-5 border-b border-[#D8D3C8] dark:border-[#2A2F37] grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 items-baseline hover:bg-[#ECE9E2]/60 dark:hover:bg-[#1C2026]/80 transition-colors duration-200 px-3 cursor-pointer"
              >
                <span className="md:col-span-1 text-[12px] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="md:col-span-3 text-[18px] font-semibold tracking-[-0.01em] leading-snug text-[#141619] dark:text-[#F0EDE6] group-hover:text-[#1B365D] dark:group-hover:text-[#8BB0E8] transition-colors">
                  {district.name}
                </span>
                <span className="md:col-span-6 text-[14px] text-[#5E646C] dark:text-[#A3A8B0]">
                  {district.note}
                </span>
                <span className="md:col-span-2 flex items-center md:justify-end gap-2 text-[13px] font-semibold text-[#141619] dark:text-[#F0EDE6] whitespace-nowrap">
                  <span className="tabular-nums">
                    {count} {count === 1 ? 'Home' : 'Homes'}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 stroke-[1.5] text-[#1B365D] dark:text-[#8BB0E8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
