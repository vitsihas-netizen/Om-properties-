import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAdminStats,
  filterProperties,
  formatINR,
  formatINRCompact,
  isSafeImageUrl,
  validateInquiryInput,
  validatePropertyInput,
} from './validation';
import type { Inquiry, Property } from './types';

const sampleProperties: Property[] = [
  {
    id: 'p1',
    title: 'Mehrangarh Courtyard Haveli',
    tagline: 'Restored stone haveli below the fort',
    category: 'Haveli',
    neighborhood: 'Old City',
    price: 68000000,
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 4200,
    imageUrl: '/src/assets/images/hero_jodhpur_haveli_1797874164143.jpg',
    description: 'Quiet sandstone haveli with a pool and fort views.',
    amenities: ['Swimming Pool', 'Mehrangarh Fort View'],
    featured: true,
    status: 'available',
    likes: 42,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'p2',
    title: 'Ratanada Glass Villa',
    tagline: 'Modern limestone residence',
    category: 'Villa',
    neighborhood: 'Ratanada',
    price: 39500000,
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 3500,
    imageUrl: '/src/assets/images/prop_ratanada_villa_1797874164245.jpg',
    description: 'Minimalist limestone villa with courtyard garden.',
    amenities: ['Private Garden', 'Car Parking'],
    featured: false,
    status: 'sold',
    likes: 18,
    createdAt: '2026-12-02T10:00:00Z',
    updatedAt: '2026-12-02T10:00:00Z',
  },
];

test('isSafeImageUrl allows local assets, uploads, and https while blocking dangerous schemes', () => {
  assert.equal(isSafeImageUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isSafeImageUrl('/uploads/abc-123.webp'), true);
  assert.equal(isSafeImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeImageUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:image/svg+xml,<svg></svg>'), false);
  assert.equal(isSafeImageUrl('/uploads/../secret.json'), false);
  assert.equal(isSafeImageUrl(''), false);
});

test('formatINR and formatINRCompact format Indian real estate prices cleanly', () => {
  assert.equal(formatINR(32000), '₹32,000');
  assert.equal(formatINRCompact(68000000), '₹6.8 Cr');
  assert.equal(formatINRCompact(75000000), '₹7.5 Cr');
  assert.equal(formatINRCompact(80000000), '₹8 Cr');
  assert.equal(formatINRCompact(8500000), '₹85 L');
  assert.equal(formatINRCompact(-500), '₹0');
});

test('validatePropertyInput accepts valid Jodhpur sales listings and flags invalid fields', () => {
  const valid = validatePropertyInput({
    title: 'Surya Terrace Penthouse',
    tagline: 'Rooftop home overlooking the Old City',
    category: 'Penthouse',
    neighborhood: 'Old City',
    price: 18500000,
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 2150,
    imageUrl: '/src/assets/images/prop_blue_city_terrace_1797874165592.jpg',
    description: 'Sunlit lime-plastered penthouse with fort views.',
    amenities: ['Rooftop Terrace', 'Rooftop Terrace', 'Clear Title'],
    featured: true,
    status: 'available',
  });
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.deepEqual(valid.value.amenities, ['Rooftop Terrace', 'Clear Title']);
  }

  const invalid = validatePropertyInput({
    title: 'A',
    category: 'Castle' as Property['category'],
    neighborhood: '',
    price: 500,
    bedrooms: 0,
    bathrooms: 0,
    areaSqFt: 50,
    imageUrl: 'javascript:void(0)',
    description: 'Too short',
  });
  assert.equal(invalid.valid, false);
  if (!invalid.valid) {
    assert.ok(invalid.errors.title);
    assert.ok(invalid.errors.category);
    assert.ok(invalid.errors.price);
    assert.ok(invalid.errors.imageUrl);
    assert.ok(invalid.errors.description);
  }
});

test('validateInquiryInput supports quick name+phone requests and flags invalid input', () => {
  const quick = validateInquiryInput({
    propertyId: 'p1',
    propertyTitle: 'Mehrangarh Courtyard Haveli',
    name: 'Aarav Mehta',
    phone: '+91 98290 12345',
    email: '',
    message: '',
  });
  assert.equal(quick.valid, true);

  const valid = validateInquiryInput({
    propertyId: 'p1',
    propertyTitle: 'Mehrangarh Courtyard Haveli',
    name: 'Aarav Mehta',
    email: 'AARAV@Example.com',
    phone: '+91 98290 12345',
    message: 'Would like to schedule a site visit.',
  });
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.equal(valid.value.email, 'aarav@example.com');
  }

  const bad = validateInquiryInput({
    name: 'A',
    email: 'not-an-email',
    phone: '123',
    message: '',
  });
  assert.equal(bad.valid, false);
  if (!bad.valid) {
    assert.ok(bad.errors.name);
    assert.ok(bad.errors.email);
    assert.ok(bad.errors.phone);
  }
});

test('filterProperties filters by category, search query, and sorts by sale price', () => {
  assert.equal(filterProperties(sampleProperties, { category: 'Haveli' }).length, 1);
  assert.equal(filterProperties(sampleProperties, { search: 'limestone' })[0]?.id, 'p2');
  assert.equal(filterProperties(sampleProperties, { sort: 'price-asc' })[0]?.id, 'p2');
  assert.equal(filterProperties(sampleProperties, { sort: 'price-desc' })[0]?.id, 'p1');
  assert.equal(filterProperties(sampleProperties, { sort: 'popular' })[0]?.id, 'p1');
});

test('computeAdminStats summarizes listings, likes, open inquiries, and average sale price', () => {
  const inquiries: Inquiry[] = [
    {
      id: 'i1',
      referenceCode: 'OM-1001',
      propertyId: 'p1',
      propertyTitle: 'Mehrangarh Courtyard Haveli',
      name: 'Priya Singh',
      email: 'priya@example.com',
      phone: '',
      message: 'Please share floor plan and title details.',
      status: 'New',
      createdAt: '2026-12-03T10:00:00Z',
    },
    {
      id: 'i2',
      referenceCode: 'OM-1002',
      propertyId: null,
      propertyTitle: 'General Inquiry',
      name: 'Kabir Jain',
      email: 'kabir@example.com',
      phone: '',
      message: 'Looking for a villa in Ratanada.',
      status: 'Closed',
      createdAt: '2026-12-04T10:00:00Z',
    },
  ];
  const stats = computeAdminStats(sampleProperties, inquiries);
  assert.deepEqual(stats, {
    totalListings: 2,
    availableListings: 1,
    totalLikes: 60,
    openInquiries: 1,
    averagePrice: 53750000,
  });
});
