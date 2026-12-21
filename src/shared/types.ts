export type PropertyCategory = 'Haveli' | 'Villa' | 'Penthouse' | 'Courtyard';

export type PropertyStatus = 'available' | 'sold' | 'draft';

export type InquiryStatus = 'New' | 'Contacted' | 'Closed';

export const PROPERTY_CATEGORIES: readonly PropertyCategory[] = [
  'Haveli',
  'Villa',
  'Penthouse',
  'Courtyard',
] as const;

export const JODHPUR_NEIGHBORHOODS: readonly string[] = [
  'Old City',
  'Ratanada',
  'Mandore',
  'Paota',
  'Kaylana Hills',
  'Sardarpura',
  'Shastri Nagar',
] as const;

export const CURATED_AMENITIES: readonly string[] = [
  'Mehrangarh Fort View',
  'Swimming Pool',
  'Rooftop Terrace',
  'Private Garden',
  'Car Parking',
  'Clear Title',
  'Gated Entry',
  'Modular Kitchen',
  'Servant Quarters',
  'Solar Power',
  'Heritage Stone',
  'Vastu Compliant',
] as const;

export const STUDIO_IMAGE_PRESETS: readonly { label: string; url: string }[] = [
  {
    label: 'Haveli Courtyard Dusk',
    url: './src/assets/images/hero_jodhpur_haveli_1797874164143.jpg',
  },
  {
    label: 'Old City Rooftop Terrace',
    url: './src/assets/images/prop_blue_city_terrace_1797874165592.jpg',
  },
  {
    label: 'Ratanada Villa Salon',
    url: './src/assets/images/prop_ratanada_villa_1797874164245.jpg',
  },
  {
    label: 'Mandore Pool Colonnade',
    url: './src/assets/images/prop_mandore_courtyard_1797874163791.jpg',
  },
  {
    label: 'Paota Plaster Suite',
    url: './src/assets/images/prop_paota_residence_1797874165124.jpg',
  },
  {
    label: 'Kaylana Hillside Pavilion',
    url: './src/assets/images/prop_kaylana_pavilion_1797874165221.jpg',
  },
] as const;

export interface Property {
  id: string;
  title: string;
  tagline: string;
  category: PropertyCategory;
  neighborhood: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  imageUrl: string;
  description: string;
  amenities: string[];
  featured: boolean;
  status: PropertyStatus;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyInput {
  title: string;
  tagline: string;
  category: PropertyCategory;
  neighborhood: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  imageUrl: string;
  description: string;
  amenities: string[];
  featured: boolean;
  status: PropertyStatus;
}

export interface Inquiry {
  id: string;
  referenceCode: string;
  propertyId: string | null;
  propertyTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface InquiryInput {
  propertyId: string | null;
  propertyTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}
