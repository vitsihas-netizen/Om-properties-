import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Heart, Phone, ShieldCheck, X } from 'lucide-react';
import type { Inquiry, InquiryInput, Property } from '../shared/types';
import { formatINRCompact, validateInquiryInput } from '../shared/validation';
import { SafeImage } from './SafeImage';

interface PropertyDetailModalProps {
  property: Property;
  isLiked: boolean;
  onClose: () => void;
  onToggleLike: (propertyId: string) => void;
  onSubmitInquiry: (input: InquiryInput) => Inquiry;
}

const DESK_PHONE = '+912912648102';

export function PropertyDetailModal({
  property,
  isLiked,
  onClose,
  onToggleLike,
  onSubmitInquiry,
}: PropertyDetailModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedInquiry, setSubmittedInquiry] = useState<Inquiry | null>(null);
  const visitFormRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const scrollToVisitForm = () => {
    visitFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => nameInputRef.current?.focus(), 250);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryInput({
      propertyId: property.id,
      propertyTitle: property.title,
      name,
      phone,
      email: '',
      message: note,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const saved = onSubmitInquiry(validation.value);
    setSubmittedInquiry(saved);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#090B0E]/75 backdrop-blur-[2px] sm:p-6 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col bg-[#F9F8F6] dark:bg-[#15181C] text-[#141619] dark:text-[#F0EDE6] w-full max-w-[1000px] h-[94dvh] sm:h-auto sm:max-h-[92vh] shadow-2xl border-t sm:border border-[#E4E0D8] dark:border-[#2A2F37] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed single-line header — guaranteed zero overlap on mobile */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 md:px-10 py-3 bg-[#F9F8F6]/95 dark:bg-[#15181C]/95 backdrop-blur-sm border-b border-[#E4E0D8] dark:border-[#2A2F37]">
          <p className="flex-1 min-w-0 truncate text-[12px] tracking-[0.03em] text-[#5E646C] dark:text-[#A3A8B0]">
            {property.neighborhood} · {property.category}
            {property.status === 'sold' ? ' · Sold' : ''}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleLike(property.id)}
              aria-pressed={isLiked}
              aria-label={isLiked ? 'Remove from saved' : 'Save property'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isLiked
                  ? 'bg-[#1B365D] dark:bg-[#355E9B] text-white border-[#1B365D] dark:border-[#355E9B]'
                  : 'bg-transparent text-[#141619] dark:text-[#F0EDE6] border-[#CFCAC0] dark:border-[#3A404B] hover:border-[#141619] dark:hover:border-[#F0EDE6]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 stroke-[1.6] shrink-0 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isLiked ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="inline-flex items-center justify-center w-11 h-11 text-[#141619] dark:text-[#F0EDE6] hover:bg-[#ECE9E2] dark:hover:bg-[#22272F] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="aspect-[16/10] sm:aspect-[21/9] w-full bg-[#ECE9E2] dark:bg-[#1B1F25] overflow-hidden">
            <SafeImage
              src={property.imageUrl}
              alt={`${property.title} in ${property.neighborhood}, Jodhpur`}
              fallbackLabel={property.title}
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-5 sm:p-6 md:p-10 pb-8">
            {/* Left info column */}
            <div className="lg:col-span-7">
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="property-detail-title"
                  className="font-display text-[32px] sm:text-[40px] leading-[1.08] font-medium text-[#141619] dark:text-[#F0EDE6]"
                >
                  {property.title}
                </h2>
                <span className="lg:hidden text-[20px] font-semibold leading-none text-[#141619] dark:text-[#F0EDE6] tabular-nums shrink-0">
                  {formatINRCompact(property.price)}
                </span>
              </div>

              {/* Discreet validation cue right beside the title (never noisy on cards) */}
              <p className="mt-2 text-[13px] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums">
                {property.status === 'sold'
                  ? 'Sold'
                  : `${property.likes} buyers saved this home`}
              </p>

              <dl className="mt-6 grid grid-cols-3 border-t border-b border-[#E4E0D8] dark:border-[#2A2F37]">
                <div className="py-3.5 pr-3 border-r border-[#E4E0D8] dark:border-[#2A2F37]">
                  <dt className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Beds</dt>
                  <dd className="mt-0.5 text-[16px] font-semibold text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                    {property.bedrooms}
                  </dd>
                </div>
                <div className="py-3.5 px-3 border-r border-[#E4E0D8] dark:border-[#2A2F37]">
                  <dt className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Baths</dt>
                  <dd className="mt-0.5 text-[16px] font-semibold text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                    {property.bathrooms}
                  </dd>
                </div>
                <div className="py-3.5 pl-3">
                  <dt className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Area</dt>
                  <dd className="mt-0.5 text-[16px] font-semibold text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                    {property.areaSqFt.toLocaleString('en-IN')} sq ft
                  </dd>
                </div>
              </dl>

              <p className="mt-6 text-[15px] leading-[1.65] text-[#353A40] dark:text-[#C8CDD5] max-w-prose">
                {property.description}
              </p>

              {property.amenities.length > 0 && (
                <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-2 text-[14px] text-[#353A40] dark:text-[#C8CDD5]">
                  {property.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="flex items-center gap-2 py-1.5 border-b border-[#E4E0D8]/70 dark:border-[#262B33]"
                    >
                      <Check className="w-3.5 h-3.5 text-[#1B365D] dark:text-[#8BB0E8] stroke-[1.75] shrink-0" aria-hidden="true" />
                      <span className="truncate">{amenity}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Right low-friction 2-field booking card */}
            <div ref={visitFormRef} className="lg:col-span-5">
              <div className="bg-white dark:bg-[#1B1F25] border border-[#E4E0D8] dark:border-[#2D333C] p-5 sm:p-6">
                <div className="hidden lg:flex items-baseline justify-between border-b border-[#E4E0D8] dark:border-[#2A2F37] pb-4 mb-5">
                  <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                    {formatINRCompact(property.price)}
                  </span>
                  <span className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">
                    {property.status === 'sold' ? 'Sold' : 'For Sale'}
                  </span>
                </div>

                {submittedInquiry ? (
                  <div className="py-6">
                    <div className="inline-flex items-center justify-center w-10 h-10 bg-[#1B365D] dark:bg-[#355E9B] text-white mb-4">
                      <Check className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <h3 className="text-[20px] font-semibold text-[#141619] dark:text-[#F0EDE6]">
                      Visit Requested
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.55] text-[#5E646C] dark:text-[#A3A8B0]">
                      We’ll call {submittedInquiry.phone || submittedInquiry.name} shortly to arrange a private viewing.
                    </p>
                    <p className="mt-3 text-[12px] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums">
                      Ref: <span className="text-[#141619] dark:text-[#F0EDE6] font-semibold">{submittedInquiry.referenceCode}</span>
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <h3 className="text-[18px] font-semibold leading-tight text-[#141619] dark:text-[#F0EDE6] lg:hidden mb-1">
                        Private Visit
                      </h3>
                      <p className="text-[13px] text-[#5E646C] dark:text-[#A3A8B0] mb-3">
                        Leave your number — we’ll call to schedule.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="detail-name" className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1">
                        Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="detail-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2.5 text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                      />
                      {errors.name && (
                        <p className="mt-1 text-[12px] text-[#9A3412] dark:text-[#F29E74]">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="detail-phone" className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1">
                        Phone
                      </label>
                      <input
                        id="detail-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98290 00000"
                        className="w-full px-3.5 py-2.5 text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-[12px] text-[#9A3412] dark:text-[#F29E74]">{errors.phone}</p>
                      )}
                    </div>

                    {showNote ? (
                      <div>
                        <label htmlFor="detail-note" className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1">
                          Note (optional)
                        </label>
                        <textarea
                          id="detail-note"
                          rows={2}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Preferred day or question..."
                          className="w-full px-3.5 py-2 text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A] focus:border-[#1B365D] dark:focus:border-[#7EA6E0] resize-none"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowNote(true)}
                        className="py-1.5 text-[13px] text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6] underline underline-offset-4 cursor-pointer"
                      >
                        + Add a note
                      </button>
                    )}

                    <div className="pt-1 flex flex-col gap-2.5">
                      <button
                        type="submit"
                        className="w-full py-3.5 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[14px] font-semibold tracking-[0.01em] hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors cursor-pointer"
                      >
                        Book Private Visit
                      </button>
                      <a
                        href={`tel:${DESK_PHONE}`}
                        className="w-full py-2.5 border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] text-[13px] font-semibold flex items-center justify-center gap-2 hover:border-[#141619] dark:hover:border-[#F0EDE6] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
                        <span>Call Directly</span>
                      </a>
                    </div>

                    {/* Risk-reversal trust marker anchored directly beside action */}
                    <p className="pt-2 flex items-center justify-center gap-1.5 text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">
                      <ShieldCheck className="w-3.5 h-3.5 stroke-[1.6] text-[#1B365D] dark:text-[#8BB0E8]" aria-hidden="true" />
                      <span>Clear title · No spam · Direct owner visit</span>
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky mobile thumb-zone bar */}
        {!submittedInquiry && (
          <div className="lg:hidden shrink-0 flex items-center justify-between gap-4 px-4 py-3 bg-[#F9F8F6] dark:bg-[#15181C] border-t border-[#E4E0D8] dark:border-[#2A2F37]">
            <div>
              <p className="text-[20px] font-semibold leading-none tracking-[-0.01em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                {formatINRCompact(property.price)}
              </p>
              <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0] mt-0.5">
                {property.status === 'sold' ? 'Sold' : 'Clear title'}
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToVisitForm}
              className="px-6 py-3 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[14px] font-semibold tracking-[0.01em] hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors whitespace-nowrap cursor-pointer"
            >
              Book Visit
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
