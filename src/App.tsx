import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  PROPERTY_CATEGORIES,
  type Inquiry,
  type InquiryInput,
  type InquiryStatus,
  type Property,
  type PropertyCategory,
  type PropertyInput,
  type PropertyStatus,
} from './shared/types';
import { filterProperties, type SortOption } from './shared/validation';
import {
  loadInquiries,
  loadLikedIds,
  loadProperties,
  makeId,
  makeReferenceCode,
  resetDemoData,
  saveInquiries,
  saveLikedIds,
  saveProperties,
} from './lib/storage';
import { Header, type ActiveView } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { NeighborhoodsSection } from './components/NeighborhoodsSection';
import { ContactSection } from './components/ContactSection';
import { AdminPortal } from './components/AdminPortal';
import { SelectField } from './components/SelectField';

type ThemeMode = 'auto' | 'light' | 'dark';

const THEME_STORAGE_KEY = 'om-properties-theme';

function loadThemeMode(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'auto';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [properties, setProperties] = useState<Property[]>(() => loadProperties());
  const [inquiries, setInquiries] = useState<Inquiry[]>(() => loadInquiries());
  const [likedIds, setLikedIds] = useState<string[]>(() => loadLikedIds());

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadThemeMode());
  const [systemDark, setSystemDark] = useState<boolean>(() => getSystemPrefersDark());
  const isDark = themeMode === 'dark' || (themeMode === 'auto' && systemDark);

  const [activeView, setActiveView] = useState<ActiveView>('showcase');
  const [adminSignedIn, setAdminSignedIn] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<PropertyCategory | 'All'>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveProperties(properties);
  }, [properties]);

  useEffect(() => {
    saveInquiries(inquiries);
  }, [inquiries]);

  useEffect(() => {
    saveLikedIds(likedIds);
  }, [likedIds]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(media.matches);
    const handleChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    try {
      if (themeMode === 'auto') {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [themeMode]);

  const handleToggleTheme = () => {
    const nextIsDark = !isDark;
    const nextMode: ThemeMode = nextIsDark === systemDark ? 'auto' : nextIsDark ? 'dark' : 'light';
    setThemeMode(nextMode);
  };

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const publicProperties = useMemo(
    () => properties.filter((p) => p.status !== 'draft'),
    [properties]
  );

  const uniqueDistricts = useMemo(() => {
    const set = new Set<string>();
    publicProperties.forEach((p) => set.add(p.neighborhood));
    return Array.from(set).sort();
  }, [publicProperties]);

  const filteredProperties = useMemo(
    () =>
      filterProperties(publicProperties, {
        category: categoryFilter,
        neighborhood: districtFilter,
        search: searchQuery,
        sort: sortBy,
      }),
    [publicProperties, categoryFilter, districtFilter, searchQuery, sortBy]
  );

  const savedProperties = useMemo(
    () => publicProperties.filter((p) => likedIds.includes(p.id)),
    [publicProperties, likedIds]
  );

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) || null,
    [properties, selectedPropertyId]
  );

  const scrollToSection = (sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleNavigate = (view: ActiveView, anchor?: string) => {
    setActiveView(view);
    if (view === 'showcase' && anchor) {
      scrollToSection(anchor);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleLike = (propertyId: string) => {
    const alreadyLiked = likedIds.includes(propertyId);
    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
    );
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId
          ? { ...p, likes: Math.max(0, p.likes + (alreadyLiked ? -1 : 1)) }
          : p
      )
    );
    const target = properties.find((p) => p.id === propertyId);
    if (target) {
      showToast(
        alreadyLiked
          ? `Removed ${target.title} from Saved`
          : `Saved ${target.title} to your shortlist`
      );
    }
  };

  const handleSubmitInquiry = (input: InquiryInput): Inquiry => {
    const newInquiry: Inquiry = {
      id: makeId('inq'),
      referenceCode: makeReferenceCode(),
      ...input,
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [newInquiry, ...prev]);
    return newInquiry;
  };

  const handleSaveProperty = (input: PropertyInput, editingId?: string) => {
    const now = new Date().toISOString();
    if (editingId) {
      setProperties((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...input, updatedAt: now } : p))
      );
    } else {
      const created: Property = {
        id: makeId('om'),
        ...input,
        likes: 0,
        createdAt: now,
        updatedAt: now,
      };
      setProperties((prev) => [created, ...prev]);
    }
  };

  const handleUpdatePropertyStatus = (id: string, status: PropertyStatus) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status, updatedAt: new Date().toISOString() } : p))
    );
  };

  const handleDeleteProperty = (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
    setLikedIds((prev) => prev.filter((liked) => liked !== id));
    if (selectedPropertyId === id) {
      setSelectedPropertyId(null);
    }
  };

  const handleUpdateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status } : inq)));
  };

  const handleDeleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setProperties(fresh.properties);
    setInquiries(fresh.inquiries);
    setLikedIds(fresh.likedIds);
  };

  const handleSelectDistrict = (district: string) => {
    setDistrictFilter(district);
    setCategoryFilter('All');
    setSearchQuery('');
    setActiveView('showcase');
    scrollToSection('collection');
  };

  const clearFilters = () => {
    setCategoryFilter('All');
    setDistrictFilter('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const hasActiveFilters =
    categoryFilter !== 'All' || districtFilter !== 'All' || searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] dark:bg-[#111316] text-[#141619] dark:text-[#F0EDE6] transition-colors duration-200">
      <Header
        activeView={activeView}
        savedCount={savedProperties.length}
        adminSignedIn={adminSignedIn}
        isDark={isDark}
        isManualTheme={themeMode !== 'auto'}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      {activeView === 'admin' ? (
        <AdminPortal
          signedIn={adminSignedIn}
          properties={properties}
          inquiries={inquiries}
          onSignIn={() => setAdminSignedIn(true)}
          onSignOut={() => setAdminSignedIn(false)}
          onBackToSite={() => handleNavigate('showcase')}
          onSaveProperty={handleSaveProperty}
          onUpdatePropertyStatus={handleUpdatePropertyStatus}
          onDeleteProperty={handleDeleteProperty}
          onUpdateInquiryStatus={handleUpdateInquiryStatus}
          onDeleteInquiry={handleDeleteInquiry}
          onResetDemo={handleResetDemo}
        />
      ) : activeView === 'saved' ? (
        <main className="flex-1 py-16 md:py-24">
          <div className="max-w-[1320px] mx-auto px-6 md:px-10">
            <button
              type="button"
              onClick={() => handleNavigate('showcase', 'collection')}
              className="inline-flex items-center gap-2 text-[13px] text-[#5E646C] dark:text-[#A3A8B0] hover:text-[#141619] dark:hover:text-[#F0EDE6] mb-8 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              <span>Back to Homes</span>
            </button>

            <div className="pb-8 border-b border-[#E4E0D8] dark:border-[#262B33]">
              <h1 className="font-display text-[38px] md:text-[48px] leading-none font-medium text-[#141619] dark:text-[#F0EDE6]">
                Saved Homes
              </h1>
            </div>

            {savedProperties.length === 0 ? (
              <div className="py-20 text-center max-w-md mx-auto">
                <h2 className="font-display text-[28px] font-medium text-[#141619] dark:text-[#F0EDE6]">
                  No saved homes yet
                </h2>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#5E646C] dark:text-[#A3A8B0]">
                  Tap the heart on any property to save it here.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigate('showcase', 'collection')}
                  className="mt-7 px-7 py-3 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[14px] font-semibold hover:bg-[#132642] dark:hover:bg-[#4A79C2] transition-colors cursor-pointer"
                >
                  Browse Homes
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {savedProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isLiked
                    onSelect={(p) => setSelectedPropertyId(p.id)}
                    onToggleLike={handleToggleLike}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      ) : (
        <main className="flex-1">
          <HeroSection onExplore={() => scrollToSection('collection')} />

          {/* Properties Section — photos first, filters collapsed (Hick's Law & Progressive Disclosure) */}
          <section id="collection" className="py-10 md:py-16 bg-[#F9F8F6] dark:bg-[#111316]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-6 md:px-10">
              {/* Single calm control row: type tabs + compact Filter toggle */}
              <div className="flex items-end justify-between gap-3 border-b border-[#E4E0D8] dark:border-[#262B33]">
                <div className="relative flex-1 min-w-0">
                  <div
                    role="tablist"
                    aria-label="Filter by type"
                    className="flex flex-nowrap overflow-x-auto items-center gap-5 sm:gap-7 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {(['All', ...PROPERTY_CATEGORIES] as const).map((category) => {
                      const active = categoryFilter === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCategoryFilter(category)}
                          className={`pb-3.5 text-[13px] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'font-semibold text-[#141619] dark:text-[#F0EDE6] border-[#1B365D] dark:border-[#7EA6E0]'
                              : 'font-normal text-[#5E646C] dark:text-[#A3A8B0] border-transparent hover:text-[#141619] dark:hover:text-[#F0EDE6]'
                          }`}
                        >
                          {category === 'All' ? 'All' : `${category}s`}
                        </button>
                      );
                    })}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F9F8F6] dark:from-[#111316] to-transparent sm:hidden"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  aria-expanded={filtersOpen}
                  aria-label="Toggle filters"
                  className={`mb-2 inline-flex items-center justify-center gap-2 min-h-[40px] min-w-[40px] px-3 py-1.5 text-[12px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filtersOpen || districtFilter !== 'All' || searchQuery.trim() || sortBy !== 'featured'
                      ? 'border-[#1B365D] dark:border-[#7EA6E0] text-[#1B365D] dark:text-[#8BB0E8]'
                      : 'border-[#D8D3C8] dark:border-[#2F3540] text-[#141619] dark:text-[#F0EDE6] hover:border-[#141619] dark:hover:border-[#F0EDE6]'
                  }`}
                >
                  {filtersOpen ? (
                    <X className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  ) : (
                    <SlidersHorizontal className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">Filter</span>
                </button>
              </div>

              {/* Progressive disclosure panel — hidden until requested */}
              {filtersOpen && (
                <div className="py-5 border-b border-[#E4E0D8] dark:border-[#262B33] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 stroke-[1.5] text-[#5E646C] dark:text-[#A3A8B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search Jodhpur properties"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name or area..."
                      className="w-full pl-10 pr-3.5 py-2.5 text-[16px] sm:text-[13px] bg-white dark:bg-[#181B20] border border-[#D8D3C8] dark:border-[#2F3540] text-[#141619] dark:text-[#F0EDE6] placeholder:text-[#8E939A] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                    />
                  </div>
                  <div className="sm:w-44 shrink-0">
                    <SelectField
                      aria-label="Filter by area"
                      value={districtFilter}
                      onChange={(e) => setDistrictFilter(e.target.value)}
                      className="text-[16px] sm:text-[13px] bg-white dark:bg-[#181B20] border border-[#D8D3C8] dark:border-[#2F3540] text-[#141619] dark:text-[#F0EDE6] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                    >
                      <option value="All">All Areas</option>
                      {uniqueDistricts.map((district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ))}
                    </SelectField>
                  </div>
                  <div className="sm:w-48 shrink-0">
                    <SelectField
                      aria-label="Sort properties"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="text-[16px] sm:text-[13px] bg-white dark:bg-[#181B20] border border-[#D8D3C8] dark:border-[#2F3540] text-[#141619] dark:text-[#F0EDE6] focus:border-[#1B365D] dark:focus:border-[#7EA6E0]"
                    >
                      <option value="featured">Featured</option>
                      <option value="popular">Most Saved</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                    </SelectField>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-3 py-2 text-[13px] font-semibold text-[#1B365D] dark:text-[#8BB0E8] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              )}

              {filteredProperties.length === 0 ? (
                <div className="mt-8 py-16 text-center bg-white dark:bg-[#181B20] border border-[#E4E0D8] dark:border-[#2A2F37]">
                  <h3 className="text-[20px] font-semibold text-[#141619] dark:text-[#F0EDE6]">
                    No homes found
                  </h3>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 px-6 py-2.5 bg-[#1B365D] dark:bg-[#355E9B] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Show All
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 sm:gap-y-12">
                  {filteredProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isLiked={likedIds.includes(property.id)}
                      onSelect={(p) => setSelectedPropertyId(p.id)}
                      onToggleLike={handleToggleLike}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <NeighborhoodsSection
            properties={properties}
            onSelectDistrict={handleSelectDistrict}
          />

          <ContactSection
            properties={properties}
            onSubmitInquiry={handleSubmitInquiry}
          />
        </main>
      )}

      {/* Footer */}
      <footer className="bg-[#141619] dark:bg-[#0B0D10] text-[#EAE7E1] border-t border-transparent dark:border-[#262B33] py-12">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div>
            <p className="font-display text-[26px] leading-none text-white">Om Properties</p>
            <p className="mt-2 text-[13px] text-white/65">
              Homes for sale in Jodhpur, Rajasthan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-[12px] tracking-[0.04em] text-white/70">
            <button
              type="button"
              onClick={() => handleNavigate('showcase', 'collection')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Homes
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('saved')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Saved
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('showcase', 'contact')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Admin
            </button>
            <span className="text-white/45">© {new Date().getFullYear()} Om Properties</span>
          </div>
        </div>
      </footer>

      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          isLiked={likedIds.includes(selectedProperty.id)}
          onClose={() => setSelectedPropertyId(null)}
          onToggleLike={handleToggleLike}
          onSubmitInquiry={handleSubmitInquiry}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-[#141619] dark:bg-[#F0EDE6] text-white dark:text-[#141619] text-[13px] tracking-[0.02em] shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
