import { ArrowDown } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onExplore: () => void;
}

export function HeroSection({ onExplore }: HeroSectionProps) {
  return (
    <section id="top" className="bg-[#F9F8F6] dark:bg-[#111316]">
      <div className="relative w-full h-[360px] sm:h-[440px] md:h-[520px] overflow-hidden bg-[#141619]">
        <SafeImage
          src="./src/assets/images/hero_jodhpur_haveli_1797874164143.jpg"
          alt="Sandstone haveli in Jodhpur at dusk"
          fallbackLabel="Om Properties"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D1014]/80 via-[#0D1014]/25 to-[#0D1014]/10"
        />

        <div className="absolute inset-0 flex items-end">
          <div className="max-w-[1320px] w-full mx-auto px-5 sm:px-6 md:px-10 pb-8 sm:pb-12 md:pb-14">
            <div className="max-w-lg">
              <h1
                className="font-display text-white font-medium tracking-[-0.015em] leading-[1.06] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}
              >
                Homes in Jodhpur
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.5] text-white/85">
                Curated havelis and villas for sale.
              </p>
              <button
                type="button"
                onClick={onExplore}
                className="mt-6 inline-flex items-center gap-2.5 px-6 py-3 bg-white dark:bg-[#F0EDE6] text-[#141619] text-[13px] font-medium tracking-[0.03em] hover:bg-[#F2F0EC] dark:hover:bg-white transition-colors duration-200 whitespace-nowrap cursor-pointer"
              >
                <span>Browse Homes</span>
                <ArrowDown className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
