import type { Inquiry, Property } from '../shared/types';
import { SEED_INQUIRIES, SEED_PROPERTIES } from '../data/seed';

const STORAGE_KEYS = {
  properties: 'om_properties_listings_v2',
  inquiries: 'om_properties_inquiries_v2',
  likedIds: 'om_properties_liked_ids_v2',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadProperties(): Property[] {
  const stored = readJson<Property[] | null>(STORAGE_KEYS.properties, null);
  if (Array.isArray(stored)) {
    return stored.map((p) =>
      typeof p.imageUrl === 'string' && p.imageUrl.startsWith('/src/assets/images/')
        ? { ...p, imageUrl: `.${p.imageUrl}` }
        : p
    );
  }
  return SEED_PROPERTIES;
}

export function saveProperties(properties: Property[]): void {
  writeJson(STORAGE_KEYS.properties, properties);
}

export function loadInquiries(): Inquiry[] {
  const stored = readJson<Inquiry[] | null>(STORAGE_KEYS.inquiries, null);
  if (Array.isArray(stored)) {
    return stored;
  }
  return SEED_INQUIRIES;
}

export function saveInquiries(inquiries: Inquiry[]): void {
  writeJson(STORAGE_KEYS.inquiries, inquiries);
}

export function loadLikedIds(): string[] {
  const stored = readJson<string[] | null>(STORAGE_KEYS.likedIds, null);
  return Array.isArray(stored) ? stored : [];
}

export function saveLikedIds(ids: string[]): void {
  writeJson(STORAGE_KEYS.likedIds, ids);
}

export function resetDemoData(): { properties: Property[]; inquiries: Inquiry[]; likedIds: string[] } {
  writeJson(STORAGE_KEYS.properties, SEED_PROPERTIES);
  writeJson(STORAGE_KEYS.inquiries, SEED_INQUIRIES);
  writeJson(STORAGE_KEYS.likedIds, []);
  return {
    properties: SEED_PROPERTIES,
    inquiries: SEED_INQUIRIES,
    likedIds: [],
  };
}

export function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function makeReferenceCode(): string {
  const num = 1000 + Math.floor(Math.random() * 9000);
  return `OM-${num}`;
}
