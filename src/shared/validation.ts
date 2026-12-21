import type {
  Inquiry,
  InquiryInput,
  InquiryStatus,
  Property,
  PropertyCategory,
  PropertyInput,
  PropertyStatus,
} from './types.ts';
import { PROPERTY_CATEGORIES } from './types.ts';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'popular';

export interface PropertyFilter {
  category?: PropertyCategory | 'All';
  neighborhood?: string;
  search?: string;
  sort?: SortOption;
}

export function isSafeRasterDataUrl(url: string): boolean {
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url.trim());
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (isSafeRasterDataUrl(trimmed)) return true;
  if (
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('./src/assets/images/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return !trimmed.includes('..') && !trimmed.includes('\\');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatINRCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe >= 10000000) {
    const cr = safe / 10000000;
    const formatted = cr % 1 === 0 ? cr.toFixed(0) : Number(cr.toFixed(2)).toString();
    return `₹${formatted} Cr`;
  }
  if (safe >= 100000) {
    const lakh = safe / 100000;
    const formatted = lakh % 1 === 0 ? lakh.toFixed(0) : Number(lakh.toFixed(2)).toString();
    return `₹${formatted} L`;
  }
  return formatINR(safe);
}

export function validatePropertyInput(
  raw: Partial<PropertyInput>
): { valid: true; value: PropertyInput } | { valid: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const tagline = typeof raw.tagline === 'string' ? raw.tagline.trim() : '';
  const neighborhood = typeof raw.neighborhood === 'string' ? raw.neighborhood.trim() : '';
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  const imageUrl = typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : '';

  const category = raw.category as PropertyCategory;
  const validStatus: PropertyStatus[] = ['available', 'sold', 'draft'];
  const status: PropertyStatus = validStatus.includes(raw.status as PropertyStatus)
    ? (raw.status as PropertyStatus)
    : 'available';

  const price = Number(raw.price);
  const bedrooms = Number(raw.bedrooms);
  const bathrooms = Number(raw.bathrooms);
  const areaSqFt = Number(raw.areaSqFt);

  if (title.length < 3 || title.length > 80) {
    errors.title = 'Enter a name (3–80 characters).';
  }
  if (tagline.length > 140) {
    errors.tagline = 'Keep summary under 140 characters.';
  }
  if (!PROPERTY_CATEGORIES.includes(category)) {
    errors.category = 'Select a valid property type.';
  }
  if (neighborhood.length < 2 || neighborhood.length > 60) {
    errors.neighborhood = 'Select a Jodhpur area.';
  }
  if (!Number.isFinite(price) || price < 500000 || price > 5000000000) {
    errors.price = 'Enter a valid sale price in INR.';
  }
  if (!Number.isInteger(bedrooms) || bedrooms < 1 || bedrooms > 25) {
    errors.bedrooms = 'Enter bedrooms (1–25).';
  }
  if (!Number.isFinite(bathrooms) || bathrooms < 1 || bathrooms > 25) {
    errors.bathrooms = 'Enter bathrooms (1–25).';
  }
  if (!Number.isFinite(areaSqFt) || areaSqFt < 200 || areaSqFt > 200000) {
    errors.areaSqFt = 'Enter area in sq ft.';
  }
  if (!isSafeImageUrl(imageUrl)) {
    errors.imageUrl = 'Upload a photo or enter a valid image URL.';
  }
  if (description.length < 10 || description.length > 1500) {
    errors.description = 'Add a short description.';
  }

  const amenities = Array.isArray(raw.amenities)
    ? Array.from(
        new Set(
          raw.amenities
            .filter((item): item is string => typeof item === 'string')
            .map((item) => item.trim())
            .filter((item) => item.length > 0 && item.length <= 60)
        )
      ).slice(0, 20)
    : [];

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      title,
      tagline: tagline || `${category} in ${neighborhood}, Jodhpur`,
      category,
      neighborhood,
      price: Math.round(price),
      bedrooms,
      bathrooms,
      areaSqFt: Math.round(areaSqFt),
      imageUrl,
      description,
      amenities,
      featured: Boolean(raw.featured),
      status,
    },
  };
}

export function validateInquiryInput(
  raw: Partial<InquiryInput>
): { valid: true; value: InquiryInput } | { valid: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const phone = typeof raw.phone === 'string' ? raw.phone.trim() : '';
  const message = typeof raw.message === 'string' ? raw.message.trim() : '';
  const propertyId =
    typeof raw.propertyId === 'string' && raw.propertyId.trim() ? raw.propertyId.trim() : null;
  const propertyTitle =
    typeof raw.propertyTitle === 'string' && raw.propertyTitle.trim()
      ? raw.propertyTitle.trim().slice(0, 100)
      : 'General Inquiry';

  if (name.length < 2 || name.length > 80) {
    errors.name = 'Enter your name.';
  }

  const phoneDigits = phone.replace(/[^\d]/g, '');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!phone && !email) {
    errors.phone = 'Enter your phone number or email.';
  }
  if (phone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
    errors.phone = 'Enter a valid phone number.';
  }
  if (email && (!emailPattern.test(email) || email.length > 120)) {
    errors.email = 'Enter a valid email.';
  }
  if (message.length > 1200) {
    errors.message = 'Keep your note under 1,200 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      propertyId,
      propertyTitle,
      name,
      email,
      phone,
      message,
    },
  };
}

export function isValidInquiryStatus(value: unknown): value is InquiryStatus {
  return value === 'New' || value === 'Contacted' || value === 'Closed';
}

export function filterProperties(properties: Property[], filter: PropertyFilter): Property[] {
  const query = (filter.search || '').trim().toLowerCase();
  const neighborhood = (filter.neighborhood || '').trim().toLowerCase();
  const category = filter.category || 'All';

  const filtered = properties.filter((property) => {
    if (category !== 'All' && property.category !== category) {
      return false;
    }
    if (neighborhood && neighborhood !== 'all' && property.neighborhood.toLowerCase() !== neighborhood) {
      return false;
    }
    if (query) {
      const haystack = [
        property.title,
        property.tagline,
        property.neighborhood,
        property.category,
        property.description,
        ...property.amenities,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sort = filter.sort || 'featured';
  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'popular':
        return b.likes - a.likes || a.title.localeCompare(b.title);
      case 'featured':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
}

export function computeAdminStats(properties: Property[], inquiries: Inquiry[]) {
  const totalListings = properties.length;
  const availableListings = properties.filter((p) => p.status === 'available').length;
  const totalLikes = properties.reduce((sum, p) => sum + (Number.isFinite(p.likes) ? p.likes : 0), 0);
  const openInquiries = inquiries.filter((i) => i.status !== 'Closed').length;
  const averagePrice =
    totalListings > 0
      ? Math.round(properties.reduce((sum, p) => sum + p.price, 0) / totalListings)
      : 0;

  return {
    totalListings,
    availableListings,
    totalLikes,
    openInquiries,
    averagePrice,
  };
}
