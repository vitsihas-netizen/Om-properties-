import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, Check, Eye, Lock, Pencil, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import {
  CURATED_AMENITIES,
  JODHPUR_NEIGHBORHOODS,
  PROPERTY_CATEGORIES,
  STUDIO_IMAGE_PRESETS,
  type Inquiry,
  type InquiryStatus,
  type Property,
  type PropertyCategory,
  type PropertyInput,
  type PropertyStatus,
} from '../shared/types';
import {
  computeAdminStats,
  formatINRCompact,
  isSafeRasterDataUrl,
  validatePropertyInput,
} from '../shared/validation';
import { SafeImage } from './SafeImage';
import { SelectField } from './SelectField';

type AdminTab = 'listings' | 'editor' | 'inquiries';

interface AdminPortalProps {
  signedIn: boolean;
  properties: Property[];
  inquiries: Inquiry[];
  onSignIn: () => void;
  onSignOut: () => void;
  onBackToSite: () => void;
  onSaveProperty: (input: PropertyInput, editingId?: string) => void;
  onUpdatePropertyStatus: (id: string, status: PropertyStatus) => void;
  onDeleteProperty: (id: string) => void;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => void;
  onDeleteInquiry: (id: string) => void;
  onResetDemo: () => void;
}

const DEMO_KEY = String.fromCharCode(97, 100, 109, 105, 110);

const EMPTY_FORM: PropertyInput = {
  title: '',
  tagline: '',
  category: 'Haveli',
  neighborhood: 'Old City',
  price: 25000000,
  bedrooms: 3,
  bathrooms: 3,
  areaSqFt: 3200,
  imageUrl: STUDIO_IMAGE_PRESETS[0].url,
  description: '',
  amenities: ['Mehrangarh Fort View', 'Car Parking', 'Clear Title'],
  featured: false,
  status: 'available',
};

const FIELD_CLS =
  'w-full px-3.5 py-2.5 text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]';

export function AdminPortal({
  signedIn,
  properties,
  inquiries,
  onSignIn,
  onSignOut,
  onBackToSite,
  onSaveProperty,
  onUpdatePropertyStatus,
  onDeleteProperty,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onResetDemo,
}: AdminPortalProps) {
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('listings');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PropertyInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [uploadError, setUploadError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stats = computeAdminStats(properties, inquiries);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === DEMO_KEY) {
      setLoginError('');
      setPasswordInput('');
      onSignIn();
    } else {
      setLoginError('Wrong password. Try "admin".');
    }
  };

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(''), 3000);
  };

  const startNewListing = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setUploadError('');
    setActiveTab('editor');
  };

  const startEditListing = (property: Property) => {
    setEditingId(property.id);
    setForm({
      title: property.title,
      tagline: property.tagline,
      category: property.category,
      neighborhood: property.neighborhood,
      price: property.price,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      areaSqFt: property.areaSqFt,
      imageUrl: property.imageUrl,
      description: property.description,
      amenities: [...property.amenities],
      featured: property.featured,
      status: property.status,
    });
    setFormErrors({});
    setUploadError('');
    setActiveTab('editor');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setUploadError('Use a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Max image size is 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (isSafeRasterDataUrl(result)) {
        setForm((prev) => ({ ...prev, imageUrl: result }));
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next.imageUrl;
          return next;
        });
      } else {
        setUploadError('Could not read image.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const handleSaveForm = (e: FormEvent) => {
    e.preventDefault();
    const validation = validatePropertyInput(form);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    setFormErrors({});
    onSaveProperty(validation.value, editingId || undefined);
    flashNotice(editingId ? `Updated "${validation.value.title}".` : `Added "${validation.value.title}".`);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setActiveTab('listings');
  };

  if (!signedIn) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#F9F8F6] dark:bg-[#111316] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-[13px] text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6] mb-6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37] p-7 md:p-9">
            <div className="inline-flex items-center justify-center w-10 h-10 bg-[#F2F0EC] dark:bg-[#22272F] text-[#1B365D] dark:text-[#8BB0E8] mb-5">
              <Lock className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-[34px] leading-tight text-[#141619] dark:text-[#F0EDE6]">
              Admin Login
            </h1>
            <p className="mt-1.5 text-[14px] text-[#5E646C] dark:text-[#A3A8B0]">
              Manage listings and buyer inquiries.
            </p>

            <form onSubmit={handleLogin} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter password"
                  className={FIELD_CLS}
                />
                {loginError && (
                  <p className="mt-1.5 text-[12px] text-[#9A3412] dark:text-[#F29E74]" role="alert">
                    {loginError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[13px] font-medium tracking-[0.04em] hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors cursor-pointer"
              >
                Sign In
              </button>
            </form>

            <p className="mt-5 pt-4 border-t border-[#E4E0D8] dark:border-[#2A2F37] text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">
              Demo password: <span className="font-medium text-[#141619] dark:text-[#F0EDE6]">admin</span>
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F9F8F6] dark:bg-[#111316] py-10 md:py-14">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        {/* Console header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-7 border-b border-[#E4E0D8] dark:border-[#262B33]">
          <div>
            <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0] mb-1">
              Admin
            </p>
            <h1 className="font-display text-[36px] md:text-[44px] leading-none font-medium text-[#141619] dark:text-[#F0EDE6]">
              Manage Homes
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-medium text-[#141619] dark:text-[#F0EDE6] border border-[#D8D3C8] dark:border-[#323842] hover:border-[#141619] dark:hover:border-[#F0EDE6] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              <span>View Site</span>
            </button>
            {confirmReset ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemo();
                    setConfirmReset(false);
                    flashNotice('Demo data restored.');
                  }}
                  className="px-4 py-2 text-[12px] font-medium bg-[#9A3412] text-white hover:bg-[#7C2D12] whitespace-nowrap cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 text-[12px] text-[#5E646C] dark:text-[#A3A8B0] whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-medium text-[#5E646C] dark:text-[#A3A8B0] border border-[#E4E0D8] dark:border-[#2A2F37] hover:text-[#141619] dark:hover:text-[#F0EDE6] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-2 text-[12px] font-medium text-[#141619] dark:text-[#F0EDE6] hover:text-[#1B365D] dark:hover:text-[#8BB0E8] whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 border-b border-[#E4E0D8] dark:border-[#262B33]">
          <div className="py-5 pr-6 border-b border-r border-[#E4E0D8] dark:border-[#262B33] md:border-b-0">
            <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Listings</p>
            <p className="mt-1 text-[24px] md:text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
              {stats.totalListings}
            </p>
          </div>
          <div className="py-5 pl-6 md:px-6 border-b border-[#E4E0D8] dark:border-[#262B33] md:border-b-0 md:border-r">
            <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">For Sale</p>
            <p className="mt-1 text-[24px] md:text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
              {stats.availableListings}
            </p>
          </div>
          <div className="py-5 pr-6 md:px-6 border-b border-r border-[#E4E0D8] dark:border-[#262B33] md:border-b-0">
            <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Total Saves</p>
            <p className="mt-1 text-[24px] md:text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
              {stats.totalLikes}
            </p>
          </div>
          <div className="py-5 pl-6 md:px-6 border-b border-[#E4E0D8] dark:border-[#262B33] md:border-b-0 md:border-r">
            <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Inquiries</p>
            <p className="mt-1 text-[24px] md:text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
              {stats.openInquiries}
            </p>
          </div>
          <div className="py-5 col-span-2 md:col-span-1 md:pl-6">
            <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">Avg. Price</p>
            <p className="mt-1 text-[24px] md:text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#141619] dark:text-[#F0EDE6] tabular-nums">
              {formatINRCompact(stats.averagePrice)}
            </p>
          </div>
        </div>

        {statusNotice && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2.5 px-4 py-3 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[13px]"
          >
            <Check className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>{statusNotice}</span>
          </div>
        )}

        {/* Navigation tabs */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E0D8] dark:border-[#262B33]">
          <div role="tablist" aria-label="Admin sections" className="flex items-center gap-7 overflow-x-auto">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'listings'}
              onClick={() => setActiveTab('listings')}
              className={`pb-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'listings'
                  ? 'border-[#1B365D] dark:border-[#7EA6E0] text-[#141619] dark:text-[#F0EDE6]'
                  : 'border-transparent text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6]'
              }`}
            >
              Homes ({properties.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'editor'}
              onClick={startNewListing}
              className={`pb-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'editor'
                  ? 'border-[#1B365D] dark:border-[#7EA6E0] text-[#141619] dark:text-[#F0EDE6]'
                  : 'border-transparent text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6]'
              }`}
            >
              {editingId ? 'Edit Home' : 'Add Home'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inquiries'}
              onClick={() => setActiveTab('inquiries')}
              className={`pb-3 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'border-[#1B365D] dark:border-[#7EA6E0] text-[#141619] dark:text-[#F0EDE6]'
                  : 'border-transparent text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6]'
              }`}
            >
              Inquiries ({inquiries.length})
            </button>
          </div>

          {activeTab === 'listings' && (
            <button
              type="button"
              onClick={startNewListing}
              className="mb-2 inline-flex items-center gap-2 px-4 py-2 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[12px] font-medium tracking-[0.03em] hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              <span>Add Home</span>
            </button>
          )}
        </div>

        {/* Tab 1: Listings Table */}
        {activeTab === 'listings' && (
          <div className="mt-6">
            {properties.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37]">
                <h2 className="font-display text-[28px] text-[#141619] dark:text-[#F0EDE6]">
                  No listings yet
                </h2>
                <button
                  type="button"
                  onClick={startNewListing}
                  className="mt-5 px-6 py-2.5 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[13px] font-medium cursor-pointer"
                >
                  Add Home
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E4E0D8] dark:border-[#2A2F37] text-[12px] font-medium text-[#5E646C] dark:text-[#A3A8B0]">
                      <th className="py-3 px-5">Property</th>
                      <th className="py-3 px-4">Area</th>
                      <th className="py-3 px-4 text-right">Price</th>
                      <th className="py-3 px-4 text-right">Saved</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E0D8] dark:divide-[#262B33] text-[14px]">
                    {properties.map((property) => (
                      <tr
                        key={property.id}
                        className="hover:bg-[#F9F8F6]/70 dark:hover:bg-[#1E222A]/60 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5 min-w-[230px]">
                            <SafeImage
                              src={property.imageUrl}
                              alt={property.title}
                              className="w-16 h-12 object-cover shrink-0 bg-[#ECE9E2] dark:bg-[#1B1F25]"
                            />
                            <div>
                              <p className="font-medium text-[#141619] dark:text-[#F0EDE6]">
                                {property.title}
                              </p>
                              <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums">
                                {property.category} · {property.bedrooms} Bed · {property.areaSqFt.toLocaleString('en-IN')} sq ft
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#5E646C] dark:text-[#A3A8B0] whitespace-nowrap">
                          {property.neighborhood}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-[#141619] dark:text-[#F0EDE6] tabular-nums whitespace-nowrap">
                          {formatINRCompact(property.price)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-[#5E646C] dark:text-[#A3A8B0] tabular-nums whitespace-nowrap">
                          {property.likes}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <SelectField
                            compact
                            aria-label={`Status for ${property.title}`}
                            value={property.status}
                            onChange={(e) =>
                              onUpdatePropertyStatus(property.id, e.target.value as PropertyStatus)
                            }
                            className="bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6]"
                          >
                            <option value="available">For Sale</option>
                            <option value="sold">Sold</option>
                            <option value="draft">Hidden</option>
                          </SelectField>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => startEditListing(property)}
                              aria-label={`Edit ${property.title}`}
                              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#141619] dark:text-[#F0EDE6] hover:text-[#1B365D] dark:hover:text-[#8BB0E8] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            {confirmDeleteId === property.id ? (
                              <span className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteProperty(property.id);
                                    setConfirmDeleteId(null);
                                    flashNotice(`Deleted "${property.title}".`);
                                  }}
                                  className="text-[12px] font-medium text-[#9A3412] dark:text-[#F29E74] underline cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(property.id)}
                                aria-label={`Delete ${property.title}`}
                                className="inline-flex items-center justify-center w-8 h-8 text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#9A3412] dark:hover:text-[#F29E74] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Add / Edit Form */}
        {activeTab === 'editor' && (
          <form
            onSubmit={handleSaveForm}
            noValidate
            className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37] p-6 md:p-8 space-y-5">
              <h2 className="font-display text-[28px] text-[#141619] dark:text-[#F0EDE6]">
                {editingId ? 'Edit Home' : 'New Listing'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prop-title"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="prop-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Mehrangarh Villa"
                    className={FIELD_CLS}
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-[12px] text-[#9A3412] dark:text-[#F29E74]">{formErrors.title}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="prop-tagline"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    One-line Summary
                  </label>
                  <input
                    id="prop-tagline"
                    type="text"
                    value={form.tagline}
                    onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                    placeholder="e.g. Restored sandstone home near the fort."
                    className={FIELD_CLS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-category"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Type
                  </label>
                  <SelectField
                    id="prop-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as PropertyCategory }))
                    }
                    className="text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                  >
                    {PROPERTY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </SelectField>
                </div>

                <div>
                  <label
                    htmlFor="prop-neighborhood"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Area
                  </label>
                  <SelectField
                    id="prop-neighborhood"
                    value={form.neighborhood}
                    onChange={(e) => setForm((p) => ({ ...p, neighborhood: e.target.value }))}
                    className="text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                  >
                    {JODHPUR_NEIGHBORHOODS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </SelectField>
                </div>

                <div>
                  <label
                    htmlFor="prop-price"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Price (₹ INR)
                  </label>
                  <input
                    id="prop-price"
                    type="number"
                    min={500000}
                    step={100000}
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
                    className={`${FIELD_CLS} tabular-nums`}
                  />
                  <p className="mt-1 text-[12px] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums">
                    Shows as: {formatINRCompact(form.price)}
                  </p>
                  {formErrors.price && (
                    <p className="mt-1 text-[12px] text-[#9A3412] dark:text-[#F29E74]">{formErrors.price}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="prop-status"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Status
                  </label>
                  <SelectField
                    id="prop-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value as PropertyStatus }))
                    }
                    className="text-[16px] sm:text-[14px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                  >
                    <option value="available">For Sale</option>
                    <option value="sold">Sold</option>
                    <option value="draft">Hidden</option>
                  </SelectField>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="prop-bedrooms"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Bedrooms
                  </label>
                  <input
                    id="prop-bedrooms"
                    type="number"
                    min={1}
                    max={25}
                    value={form.bedrooms}
                    onChange={(e) => setForm((p) => ({ ...p, bedrooms: Number(e.target.value) }))}
                    className={`${FIELD_CLS} tabular-nums`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="prop-bathrooms"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Bathrooms
                  </label>
                  <input
                    id="prop-bathrooms"
                    type="number"
                    min={1}
                    max={25}
                    step={0.5}
                    value={form.bathrooms}
                    onChange={(e) => setForm((p) => ({ ...p, bathrooms: Number(e.target.value) }))}
                    className={`${FIELD_CLS} tabular-nums`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="prop-area"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Area (sq ft)
                  </label>
                  <input
                    id="prop-area"
                    type="number"
                    min={200}
                    step={50}
                    value={form.areaSqFt}
                    onChange={(e) => setForm((p) => ({ ...p, areaSqFt: Number(e.target.value) }))}
                    className={`${FIELD_CLS} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prop-description"
                  className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="prop-description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Key details about the property..."
                  className={`${FIELD_CLS} resize-none`}
                />
                {formErrors.description && (
                  <p className="mt-1 text-[12px] text-[#9A3412] dark:text-[#F29E74]">
                    {formErrors.description}
                  </p>
                )}
              </div>

              <div>
                <p className="text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-2">
                  Highlights
                </p>
                <div className="flex flex-wrap gap-2">
                  {CURATED_AMENITIES.map((amenity) => {
                    const selected = form.amenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        aria-pressed={selected}
                        className={`px-3 py-1.5 text-[12px] border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1B365D] dark:bg-[#355E9B] text-white border-[#1B365D] dark:border-[#355E9B]'
                            : 'bg-[#F9F8F6] dark:bg-[#111316] text-[#5E646C] dark:text-[#A3A8B0] border-[#D8D3C8] dark:border-[#323842] hover:border-[#141619] dark:hover:border-[#F0EDE6]'
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-[13px] text-[#141619] dark:text-[#E5E2DC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="w-4 h-4 accent-[#1B365D] dark:accent-[#4A79C2]"
                />
                <span>Show first</span>
              </label>

              <div className="pt-4 border-t border-[#E4E0D8] dark:border-[#2A2F37] flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="px-7 py-2.5 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[13px] font-medium tracking-[0.03em] hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setActiveTab('listings');
                  }}
                  className="px-4 py-2.5 text-[13px] text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Right photo uploader */}
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37] p-6">
                <h3 className="text-[16px] font-semibold text-[#141619] dark:text-[#F0EDE6] mb-3.5">
                  Photo
                </h3>
                <div className="aspect-[4/3] w-full bg-[#ECE9E2] dark:bg-[#111316] overflow-hidden mb-4">
                  <SafeImage
                    src={form.imageUrl}
                    alt="Listing preview"
                    fallbackLabel="Upload a photo"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Upload property photo"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 border border-dashed border-[#B8B2A6] dark:border-[#3D4451] bg-[#F9F8F6] dark:bg-[#111316] hover:border-[#1B365D] dark:hover:border-[#7EA6E0] text-[13px] font-medium text-[#141619] dark:text-[#F0EDE6] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  <span>Upload Photo</span>
                </button>
                {uploadError && (
                  <p className="mt-2 text-[12px] text-[#9A3412] dark:text-[#F29E74]">{uploadError}</p>
                )}

                <div className="mt-4">
                  <label
                    htmlFor="prop-image-url"
                    className="block text-[12px] font-medium text-[#141619] dark:text-[#E5E2DC] mb-1.5"
                  >
                    Image URL
                  </label>
                  <input
                    id="prop-image-url"
                    type="text"
                    value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 text-[13px] bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A]"
                  />
                  {formErrors.imageUrl && (
                    <p className="mt-1 text-[12px] text-[#9A3412] dark:text-[#F29E74]">
                      {formErrors.imageUrl}
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-[12px] text-[#5E646C] dark:text-[#A3A8B0] mb-2">Sample Photos</p>
                  <div className="grid grid-cols-3 gap-2">
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        title={preset.label}
                        onClick={() => setForm((p) => ({ ...p, imageUrl: preset.url }))}
                        className={`relative aspect-[4/3] overflow-hidden border-2 transition-colors cursor-pointer ${
                          form.imageUrl === preset.url
                            ? 'border-[#1B365D] dark:border-[#7EA6E0]'
                            : 'border-transparent hover:border-[#B8B2A6] dark:hover:border-[#4B5362]'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Tab 3: Buyer Inquiries */}
        {activeTab === 'inquiries' && (
          <div className="mt-6">
            {inquiries.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37]">
                <h2 className="font-display text-[28px] text-[#141619] dark:text-[#F0EDE6]">
                  No inquiries yet
                </h2>
              </div>
            ) : (
              <div className="divide-y divide-[#E4E0D8] dark:divide-[#262B33] bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37]">
                {inquiries.map((inquiry) => (
                  <article
                    key={inquiry.id}
                    className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                  >
                    <div className="lg:col-span-8">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#5E646C] dark:text-[#A3A8B0]">
                        <span className="font-medium text-[#141619] dark:text-[#F0EDE6] tabular-nums">
                          {inquiry.referenceCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{inquiry.propertyTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(inquiry.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-[18px] font-semibold leading-snug text-[#141619] dark:text-[#F0EDE6]">
                        {inquiry.name}
                      </h3>
                      <p className="mt-0.5 text-[13px] text-[#5E646C] dark:text-[#A3A8B0] tabular-nums">
                        {[inquiry.phone, inquiry.email].filter(Boolean).join(' · ')}
                      </p>
                      {inquiry.message && (
                        <p className="mt-2.5 text-[14px] leading-[1.6] text-[#353A40] dark:text-[#C8CDD5] max-w-2xl">
                          {inquiry.message}
                        </p>
                      )}
                    </div>

                    <div className="lg:col-span-4 flex items-center lg:justify-end gap-3">
                      <SelectField
                        compact
                        aria-label={`Status for ${inquiry.name}`}
                        value={inquiry.status}
                        onChange={(e) =>
                          onUpdateInquiryStatus(inquiry.id, e.target.value as InquiryStatus)
                        }
                        className="font-medium bg-[#F9F8F6] dark:bg-[#111316] border border-[#D8D3C8] dark:border-[#323842] text-[#141619] dark:text-[#F0EDE6]"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </SelectField>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteInquiry(inquiry.id);
                          flashNotice(`Deleted inquiry ${inquiry.referenceCode}.`);
                        }}
                        aria-label={`Delete inquiry from ${inquiry.name}`}
                        className="inline-flex items-center justify-center w-9 h-9 text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#9A3412] dark:hover:text-[#F29E74] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
