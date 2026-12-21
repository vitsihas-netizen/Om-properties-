import { useState } from 'react';
import { Landmark } from 'lucide-react';
import { isSafeImageUrl } from '../shared/validation';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const canRender = isSafeImageUrl(src) && failedSrc !== src;

  if (!canRender) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ECE9E2] via-[#E4E0D8] to-[#D8D3C8] dark:from-[#1B1F25] dark:via-[#16191E] dark:to-[#121519] text-[#5E646C] dark:text-[#A3A8B0] p-6 text-center ${className}`}
      >
        <Landmark className="w-6 h-6 mb-2 stroke-[1.25] text-[#1B365D]/60 dark:text-[#8BB0E8]/70" aria-hidden="true" />
        <span className="font-display text-lg tracking-wide text-[#141619]/80 dark:text-[#F0EDE6]/85">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
