import { useState, type FormEvent } from 'react';
import { Check, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { Inquiry, InquiryInput, Property } from '../shared/types';
import { validateInquiryInput } from '../shared/validation';
import { SelectField } from './SelectField';

interface ContactSectionProps {
  properties: Property[];
  onSubmitInquiry: (input: InquiryInput) => Inquiry;
}

export function ContactSection({ properties, onSubmitInquiry }: ContactSectionProps) {
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Inquiry | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const matched = properties.find((p) => p.id === selectedPropertyId);
    const result = validateInquiryInput({
      propertyId: matched ? matched.id : null,
      propertyTitle: matched ? matched.title : 'General Inquiry',
      name,
      phone,
      email: '',
      message: note,
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const saved = onSubmitInquiry(result.value);
    setSubmitted(saved);
    setName('');
    setPhone('');
    setNote('');
    setShowNote(false);
    setSelectedPropertyId('');
  };

  return (
    <section
      id="contact"
      className="py-14 md:py-20 bg-[#F9F8F6] dark:bg-[#111316] border-t border-[#E4E0D8] dark:border-[#262B33] transition-colors duration-200"
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[34px] md:text-[42px] leading-[1.08] font-medium text-[#141619] dark:text-[#F0EDE6]">
            Request a callback
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.55] text-[#5E646C] dark:text-[#A3A8B0] max-w-sm">
            Leave your number for a private tour or pricing details.
          </p>

          <dl className="mt-6 space-y-3 text-[14px]">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#1B365D] dark:text-[#8BB0E8] stroke-[1.5] shrink-0" aria-hidden="true" />
              <dd className="text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                <a href="tel:+912912648102" className="hover:underline">+91 291 264 8102</a>
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#1B365D] dark:text-[#8BB0E8] stroke-[1.5] shrink-0" aria-hidden="true" />
              <dd className="text-[#5E646C] dark:text-[#A3A8B0]">Ratanada, Jodhpur</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37] p-6 md:p-8">
            {submitted ? (
              <div className="py-6">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-[#1B365D] dark:bg-[#355E9B] text-white mb-4">
                  <Check className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                </div>
                <h3 className="text-[22px] font-semibold text-[#141619] dark:text-[#F0EDE6]">
                  We’ll call you shortly
                </h3>
                <p className="mt-1.5 text-[14px] text-[#5E646C] dark:text-[#A3A8B0]">
                  Ref: <span className="text-[#141619] dark:text-[#F0EDE6] font-semibold tabular-nums">{submitted.referenceCode}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="mt-5 text-[13px] font-medium text-[#1B365D] dark:text-[#8BB0E8] underline underline-offset-4 cursor-pointer"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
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
                    <label
                      htmlFor="contact-phone"
                      className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                    >
                      Phone
                    </label>
                    <input
                      id="contact-phone"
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
                </div>

                <div>
                  <label
                    htmlFor="contact-property"
                    className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Property (optional)
                  </label>
                  <SelectField
                    id="contact-property"
                    value={selectedPropertyId}
                    onChange={(e) => setSelectedPropertyId(e.target.value)}
                    className="text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                  >
                    <option value="">Any home</option>
                    {properties
                      .filter((p) => p.status !== 'draft')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.neighborhood})
                        </option>
                      ))}
                  </SelectField>
                </div>

                {showNote ? (
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[12px] font-semibold text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                    >
                      Note (optional)
                    </label>
                    <textarea
                      id="contact-message"
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Preferred time to call..."
                      className="w-full px-3.5 py-2.5 text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A] focus:border-[#1B365D] dark:focus:border-[#7EA6E0] resize-none"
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

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    className="px-7 py-3 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[14px] font-semibold tracking-[0.01em] hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors cursor-pointer"
                  >
                    Request Callback
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">
                    <ShieldCheck className="w-3.5 h-3.5 stroke-[1.6] text-[#1B365D] dark:text-[#8BB0E8]" aria-hidden="true" />
                    <span>No spam · Direct owner desk</span>
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
