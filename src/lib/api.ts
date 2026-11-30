import { MEDIA_ASSETS, SERVICE_CATEGORIES } from '../data/categories';
import { SAMPLE_PROVIDERS } from '../data/providers';
import { SAMPLE_VENUES } from '../data/venues';
import {
  Booking,
  BookingStatus,
  BudgetTier,
  Inquiry,
  OccasionType,
  Partner,
  Provider,
  ServiceCategory,
  ServiceCategorySlug,
  ServiceFilters,
  Venue,
  VenueFilters,
} from '../types';
import { matchesBudgetTier } from './utils';

const STORAGE_KEYS = {
  bookings: 'occazia_bookings_v1',
  inquiries: 'occazia_inquiries_v1',
  partners: 'occazia_partners_v1',
  seq: 'occazia_ref_seq_v1',
  providerOverrides: 'occazia_provider_overrides_v1',
  customProviders: 'occazia_custom_providers_v1',
  categoryOverrides: 'occazia_category_overrides_v1',
} as const;

const simulateNetwork = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

function getNextSequence(prefix: string): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.seq);
    const next = raw ? parseInt(raw, 10) + 1 : 1;
    localStorage.setItem(STORAGE_KEYS.seq, String(next));
    return `${prefix}-2026-${String(next).padStart(4, '0')}`;
  } catch {
    const fallback = Math.floor(1000 + Math.random() * 8999);
    return `${prefix}-2026-${fallback}`;
  }
}

function readStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event('occazia-store-updated'));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function readRecordStorage<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, T>)
      : {};
  } catch {
    return {};
  }
}

function writeRecordStorage<T>(key: string, data: Record<string, T>): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('occazia-store-updated'));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getEffectiveServiceCategories(): ServiceCategory[] {
  const overrides = readRecordStorage<Partial<ServiceCategory>>(STORAGE_KEYS.categoryOverrides);
  return SERVICE_CATEGORIES.map((cat) => ({
    ...cat,
    ...(overrides[cat.slug] || {}),
  }));
}

export function saveCategoryOverride(
  slug: ServiceCategorySlug,
  patch: Partial<Pick<ServiceCategory, 'name' | 'shortName' | 'description'>>
): ServiceCategory[] {
  const overrides = readRecordStorage<Partial<ServiceCategory>>(STORAGE_KEYS.categoryOverrides);
  overrides[slug] = { ...(overrides[slug] || {}), ...patch };
  writeRecordStorage(STORAGE_KEYS.categoryOverrides, overrides);
  return getEffectiveServiceCategories();
}

export function getAllProvidersMerged(includePaused = false): Provider[] {
  const overrides = readRecordStorage<Partial<Provider>>(STORAGE_KEYS.providerOverrides);
  const custom = readStorage<Provider>(STORAGE_KEYS.customProviders);
  const categories = getEffectiveServiceCategories();
  const catNameBySlug = new Map(categories.map((c) => [c.slug, c.name]));

  const combined = [...custom, ...SAMPLE_PROVIDERS].map((p) => {
    const patched = { ...p, ...(overrides[p.id] || {}) };
    const effectiveCatName = catNameBySlug.get(patched.categorySlug) || patched.categoryName;
    return {
      ...patched,
      categoryName: effectiveCatName,
    };
  });

  return includePaused ? combined : combined.filter((p) => !p.isPaused);
}

export function saveProviderOverride(providerId: string, patch: Partial<Provider>): Provider[] {
  const custom = readStorage<Provider>(STORAGE_KEYS.customProviders);
  if (custom.some((p) => p.id === providerId)) {
    const updatedCustom = custom.map((p) => (p.id === providerId ? { ...p, ...patch } : p));
    writeStorage(STORAGE_KEYS.customProviders, updatedCustom);
  } else {
    const overrides = readRecordStorage<Partial<Provider>>(STORAGE_KEYS.providerOverrides);
    overrides[providerId] = { ...(overrides[providerId] || {}), ...patch };
    writeRecordStorage(STORAGE_KEYS.providerOverrides, overrides);
  }
  return getAllProvidersMerged(true);
}

export interface NewListingInput {
  name: string;
  categorySlug: ServiceCategorySlug;
  area?: string;
  address?: string;
  description: string;
  startingPricePkr: number;
  maxPricePkr: number;
  priceUnitLabel: string;
  eventTypes: OccasionType[];
  servicesOffered: string[];
  contactPhone: string;
  allowsOwnFood?: boolean;
  featured?: boolean;
}

export function createCustomProvider(input: NewListingInput): Provider {
  const categories = getEffectiveServiceCategories();
  const cat = categories.find((c) => c.slug === input.categorySlug);
  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = `p-custom-${Date.now().toString(36)}`;
  const unit: 'flat' | 'per-guest' | 'per-day' = input.priceUnitLabel.toLowerCase().includes('guest')
    ? 'per-guest'
    : input.priceUnitLabel.toLowerCase().includes('day')
    ? 'per-day'
    : 'flat';

  const defaultImg =
    input.categorySlug === 'farmhouses-resorts'
      ? MEDIA_ASSETS.gardenLawn
      : input.categorySlug === 'catering-food' || input.categorySlug === 'restaurants'
      ? MEDIA_ASSETS.dawatCatering
      : input.categorySlug === 'event-decoration'
      ? MEDIA_ASSETS.floralDecor
      : input.categorySlug === 'entertainment-activities'
      ? MEDIA_ASSETS.birthdayBalloons
      : MEDIA_ASSETS.heroCelebration;

  const created: Provider = {
    id,
    slug: `${slugBase || 'listing'}-${Date.now().toString(36).slice(-4)}`,
    name: input.name,
    categorySlug: input.categorySlug,
    categoryName: cat?.name || 'Event Services',
    cityId: 'quetta',
    cityName: '',
    area: input.area || '',
    address: input.address || '',
    description: input.description,
    startingPricePkr: input.startingPricePkr,
    maxPricePkr: Math.max(input.maxPricePkr, input.startingPricePkr),
    priceUnitLabel: input.priceUnitLabel || 'per event',
    eventTypes: input.eventTypes.length > 0 ? input.eventTypes : ['Family Gatherings'],
    servicesOffered:
      input.servicesOffered.length > 0 ? input.servicesOffered : ['Custom Event Setup'],
    packages: [
      {
        id: `pkg-${id}-std`,
        name: 'Standard Package',
        description: input.description,
        pricePkr: input.startingPricePkr,
        unit,
        includes:
          input.servicesOffered.length > 0
            ? input.servicesOffered
            : ['Verified event setup'],
      },
    ],
    images: [{ url: defaultImg, alt: input.name }],
    popularityScore: 95,
    featured: Boolean(input.featured),
    contactPhone: input.contactPhone || '0300-0000000',
    allowsOwnFood: Boolean(input.allowsOwnFood),
    isPaused: false,
    isSampleListing: false,
  };

  const existing = readStorage<Provider>(STORAGE_KEYS.customProviders);
  writeStorage(STORAGE_KEYS.customProviders, [created, ...existing]);
  return created;
}

export function deleteCustomProvider(providerId: string): Provider[] {
  const existing = readStorage<Provider>(STORAGE_KEYS.customProviders);
  const filtered = existing.filter((p) => p.id !== providerId);
  writeStorage(STORAGE_KEYS.customProviders, filtered);
  return getAllProvidersMerged(true);
}

export function resetCatalogOverrides(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.providerOverrides);
    localStorage.removeItem(STORAGE_KEYS.customProviders);
    localStorage.removeItem(STORAGE_KEYS.categoryOverrides);
    window.dispatchEvent(new Event('occazia-store-updated'));
  } catch {
    // Ignore storage errors gracefully
  }
}

// ============================================================================
// VENUES SERVICE LAYER (Swap implementation for Supabase queries later)
// ============================================================================

export async function getVenues(filters: VenueFilters = {}): Promise<Venue[]> {
  await simulateNetwork(160);
  let results = [...SAMPLE_VENUES];

  if (filters.query && filters.query.trim()) {
    const q = filters.query.trim().toLowerCase();
    results = results.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.venueType.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
    );
  }

  if (filters.area && filters.area !== 'all') {
    results = results.filter((v) => v.area === filters.area);
  }

  if (filters.minCapacity && filters.minCapacity > 0) {
    results = results.filter((v) => v.capacityMax >= filters.minCapacity!);
  }

  if (filters.budget && filters.budget !== 'all') {
    results = results.filter((v) => matchesBudgetTier(v.priceMinPkr, v.priceMaxPkr, filters.budget));
  }

  if (filters.eventType && filters.eventType !== 'all') {
    results = results.filter((v) => v.eventTypes.includes(filters.eventType as OccasionType));
  }

  if (filters.facility && filters.facility !== 'all') {
    results = results.filter((v) => v.facilities.includes(filters.facility!));
  }

  switch (filters.sortBy) {
    case 'price-asc':
      results.sort((a, b) => a.priceMinPkr - b.priceMinPkr);
      break;
    case 'price-desc':
      results.sort((a, b) => b.priceMinPkr - a.priceMinPkr);
      break;
    case 'capacity-desc':
      results.sort((a, b) => b.capacityMax - a.capacityMax);
      break;
    case 'popular':
    default:
      results.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
  }

  return results;
}

export async function getVenueBySlug(slug: string): Promise<Venue | null> {
  await simulateNetwork(120);
  return SAMPLE_VENUES.find((v) => v.slug === slug) ?? null;
}

export async function getSimilarVenues(venue: Venue, limit = 3): Promise<Venue[]> {
  await simulateNetwork(80);
  return SAMPLE_VENUES.filter((v) => v.id !== venue.id)
    .sort((a, b) => {
      const aScore = (a.area === venue.area ? 2 : 0) + (a.venueType === venue.venueType ? 2 : 0);
      const bScore = (b.area === venue.area ? 2 : 0) + (b.venueType === venue.venueType ? 2 : 0);
      return bScore - aScore || b.popularityScore - a.popularityScore;
    })
    .slice(0, limit);
}

// ============================================================================
// PROVIDERS & SERVICES LAYER
// ============================================================================

export async function getProviders(filters: ServiceFilters = {}): Promise<Provider[]> {
  await simulateNetwork(160);
  let results = [...getAllProvidersMerged(false)];

  if (filters.query && filters.query.trim()) {
    const q = filters.query.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.servicesOffered.some((s) => s.toLowerCase().includes(q))
    );
  }

  if (filters.category && filters.category !== 'all') {
    results = results.filter((p) => p.categorySlug === filters.category);
  }

  if (filters.budget && filters.budget !== 'all') {
    results = results.filter((p) => matchesBudgetTier(p.startingPricePkr, p.maxPricePkr, filters.budget));
  }

  if (filters.eventType && filters.eventType !== 'all') {
    results = results.filter((p) => p.eventTypes.includes(filters.eventType as OccasionType));
  }

  switch (filters.sortBy) {
    case 'price-asc':
      results.sort((a, b) => a.startingPricePkr - b.startingPricePkr);
      break;
    case 'price-desc':
      results.sort((a, b) => b.startingPricePkr - a.startingPricePkr);
      break;
    case 'popular':
    default:
      results.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
  }

  return results;
}

export async function getProviderBySlug(slug: string): Promise<Provider | null> {
  await simulateNetwork(120);
  return getAllProvidersMerged(false).find((p) => p.slug === slug) ?? null;
}

export async function getSimilarProviders(provider: Provider, limit = 3): Promise<Provider[]> {
  await simulateNetwork(80);
  return getAllProvidersMerged(false)
    .filter((p) => p.id !== provider.id)
    .sort((a, b) => {
      const aScore = a.categorySlug === provider.categorySlug ? 3 : 0;
      const bScore = b.categorySlug === provider.categorySlug ? 3 : 0;
      return bScore - aScore || b.popularityScore - a.popularityScore;
    })
    .slice(0, limit);
}

export async function getSuggestedProvidersForPlanner(
  categories: ServiceCategorySlug[],
  _budget: BudgetTier | 'all',
  eventType: OccasionType
): Promise<{ providers: Provider[] }> {
  await simulateNetwork(140);
  const providers = getAllProvidersMerged(false)
    .filter(
      (p) =>
        (categories.length === 0 || categories.includes(p.categorySlug)) &&
        p.eventTypes.includes(eventType)
    )
    .sort((a, b) => b.popularityScore - a.popularityScore)
    .slice(0, 4);

  return { providers };
}

// ============================================================================
// BOOKINGS, INQUIRIES & PARTNERS (localStorage MVP persistence)
// ============================================================================

export type CreateBookingPayload = Omit<Booking, 'id' | 'referenceNumber' | 'status' | 'createdAt'>;

export async function createBookingRequest(payload: CreateBookingPayload): Promise<Booking> {
  await simulateNetwork(220);
  const booking: Booking = {
    ...payload,
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceNumber: getNextSequence('OCZ'),
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };
  const existing = readStorage<Booking>(STORAGE_KEYS.bookings);
  writeStorage(STORAGE_KEYS.bookings, [booking, ...existing]);
  return booking;
}

export async function getSavedBookings(): Promise<Booking[]> {
  await simulateNetwork(100);
  return readStorage<Booking>(STORAGE_KEYS.bookings);
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
  managerNote?: string
): Promise<Booking[]> {
  await simulateNetwork(100);
  const existing = readStorage<Booking>(STORAGE_KEYS.bookings);
  const updated = existing.map((item) =>
    item.id === bookingId
      ? {
          ...item,
          status,
          ...(managerNote !== undefined ? { managerNote } : {}),
        }
      : item
  );
  writeStorage(STORAGE_KEYS.bookings, updated);
  return updated;
}

export type CreateInquiryPayload = Omit<Inquiry, 'id' | 'referenceNumber' | 'status' | 'createdAt'>;

export async function createInquiry(payload: CreateInquiryPayload): Promise<Inquiry> {
  await simulateNetwork(200);
  const prefix = payload.targetType === 'planner' ? 'OCZ-PLAN' : 'OCZ-INQ';
  const inquiry: Inquiry = {
    ...payload,
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceNumber: getNextSequence(prefix),
    status: 'Submitted',
    createdAt: new Date().toISOString(),
  };
  const existing = readStorage<Inquiry>(STORAGE_KEYS.inquiries);
  writeStorage(STORAGE_KEYS.inquiries, [inquiry, ...existing]);
  return inquiry;
}

export async function getSavedInquiries(): Promise<Inquiry[]> {
  await simulateNetwork(100);
  return readStorage<Inquiry>(STORAGE_KEYS.inquiries);
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: Inquiry['status'],
  managerNote?: string
): Promise<Inquiry[]> {
  await simulateNetwork(100);
  const existing = readStorage<Inquiry>(STORAGE_KEYS.inquiries);
  const updated = existing.map((item) =>
    item.id === inquiryId
      ? {
          ...item,
          status,
          ...(managerNote !== undefined ? { managerNote } : {}),
        }
      : item
  );
  writeStorage(STORAGE_KEYS.inquiries, updated);
  return updated;
}

export type CreatePartnerPayload = Omit<Partner, 'id' | 'referenceNumber' | 'createdAt'>;

export async function submitPartnerApplication(payload: CreatePartnerPayload): Promise<Partner> {
  await simulateNetwork(220);
  const partner: Partner = {
    ...payload,
    id: `prt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceNumber: getNextSequence('OCZ-PRT'),
    createdAt: new Date().toISOString(),
  };
  const existing = readStorage<Partner>(STORAGE_KEYS.partners);
  writeStorage(STORAGE_KEYS.partners, [partner, ...existing]);
  return partner;
}
