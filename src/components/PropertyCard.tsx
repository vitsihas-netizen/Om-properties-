import { Heart } from 'lucide-react';
import type { Property } from '../shared/types';
import { formatINRCompact } from '../shared/validation';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: Property;
  isLiked: boolean;
  onSelect: (property: Property) => void;
  onToggleLike: (propertyId: string) => void;
}

export function PropertyCard({
  property,
  isLiked,
  onSelect,
  onToggleLike,
}: PropertyCardProps) {
  return (
    <article className="group relative flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(property)}
        aria-label={`View ${property.title}`}
        className="w-full text-left cursor-pointer focus-visible:outline-offset-4"
      >
        <div className="relative overflow-hidden bg-[#ECE9E2] dark:bg-[#1B1F25] aspect-[4/3]">
          <SafeImage
            src={property.imageUrl}
            alt={`${property.title} in ${property.neighborhood}, Jodhpur`}
            fallbackLabel={property.title}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          {property.status === 'sold' && (
            <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#141619]/85 text-white text-[12px] font-semibold tracking-[0.02em]">
              Sold
            </span>
          )}
        </div>

        {/* Strict 2-line metadata diet (Miller's Law + visual price chunking) */}
        <div className="pt-3.5 pb-1">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-[17px] sm:text-[18px] leading-[1.3] font-semibold tracking-[-0.01em] text-[#141619] dark:text-[#F0EDE6] group-hover:text-[#1B365D] dark:group-hover:text-[#8BB0E8] transition-colors truncate">
              {property.title}
            </h3>
            <span className="text-[16px] font-semibold text-[#141619] dark:text-[#F0EDE6] tabular-nums shrink-0">
              {formatINRCompact(property.price)}
            </span>
          </div>

          <p className="mt-1 text-[13px] leading-[1.4] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums truncate">
            {property.neighborhood} · {property.bedrooms} Bed · {property.areaSqFt.toLocaleString('en-IN')} sq ft
          </p>
        </div>
      </button>

      {/* Endowment-effect wishlist button anchored top-right (44x44px Fitts's Law target) */}
      <button
        type="button"
        onClick={() => onToggleLike(property.id)}
        aria-label={isLiked ? `Unsave ${property.title}` : `Save ${property.title}`}
        aria-pressed={isLiked}
        className={`absolute top-3 right-3 inline-flex items-center justify-center w-11 h-11 transition-colors duration-200 cursor-pointer ${
          isLiked
            ? 'bg-[#1B365D] dark:bg-[#355E9B] text-white'
            : 'bg-[#F9F8F6]/90 dark:bg-[#14171C]/85 text-[#141619] dark:text-[#F0EDE6] hover:bg-white dark:hover:bg-[#1E222A]'
        }`}
      >
        <Heart
          className={`w-[18px] h-[18px] stroke-[1.6] ${isLiked ? 'fill-current' : ''}`}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}
