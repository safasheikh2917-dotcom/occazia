export type CityId = 'quetta';

export type OccasionType =
  | 'Picnics & Outdoor Events'
  | 'Parties & Birthdays'
  | 'Girls Gatherings'
  | 'Family Gatherings'
  | 'Conferences & Corporate'
  | 'Grand Dawats'
  | 'Engagements & Nikkah'
  | 'Mehndi & Dholki';

export type ServiceCategorySlug =
  | 'farmhouses-resorts'
  | 'restaurants'
  | 'catering-food'
  | 'event-decoration'
  | 'event-planning-management'
  | 'photography-videography'
  | 'furniture-tents-equipment'
  | 'entertainment-activities';

export type TimeSlot = 'Morning' | 'Afternoon' | 'Evening' | 'Full day';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Done' | 'Cancelled';

export type PaymentMethod = 'Cash' | 'EasyPaisa' | 'JazzCash';

export type BudgetTier = 'under-100k' | '100k-300k' | '300k-750k' | '750k-plus';

export interface CityConfig {
  id: CityId;
  name: string;
  province: string;
  isActive: boolean;
  areas: string[];
}

export interface OccasionCategory {
  id: string;
  title: OccasionType;
  subtitle: string;
  image: string;
  imageAlt: string;
}

export interface ServiceCategory {
  slug: ServiceCategorySlug;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  pricePkr: number;
  unit: 'flat' | 'per-guest' | 'per-day';
  includes: string[];
}

export interface Service {
  id: string;
  providerId: string;
  name: string;
  categorySlug: ServiceCategorySlug;
  description: string;
  startingPricePkr: number;
  unit: 'flat' | 'per-guest' | 'per-day';
}

export interface Venue {
  id: string;
  slug: string;
  name: string;
  venueType: 'Banquet Hall' | 'Marquee' | 'Garden Lawn' | 'Rooftop Lounge' | 'Farmhouse' | 'Conference Hall';
  cityId: CityId;
  cityName: string;
  area: string;
  address: string;
  description: string;
  capacityMin: number;
  capacityMax: number;
  priceMinPkr: number;
  priceMaxPkr: number;
  pricePerGuestPkr: number;
  eventTypes: OccasionType[];
  facilities: string[];
  packages: ServicePackage[];
  images: { url: string; alt: string }[];
  popularityScore: number;
  featured: boolean;
  contactPhone: string;
  isSampleListing: boolean;
}

export interface Provider {
  id: string;
  slug: string;
  name: string;
  categorySlug: ServiceCategorySlug;
  categoryName: string;
  cityId: CityId;
  cityName: string;
  area: string;
  address: string;
  description: string;
  startingPricePkr: number;
  maxPricePkr: number;
  priceUnitLabel: string;
  eventTypes: OccasionType[];
  servicesOffered: string[];
  packages: ServicePackage[];
  images: { url: string; alt: string }[];
  popularityScore: number;
  featured: boolean;
  contactPhone: string;
  allowsOwnFood?: boolean;
  isPaused?: boolean;
  isSampleListing: boolean;
}

export interface Booking {
  id: string;
  referenceNumber: string;
  targetType: 'venue' | 'provider';
  targetId: string;
  targetSlug: string;
  targetName: string;
  targetArea?: string;
  targetCategory: string;
  eventType: OccasionType;
  eventDate: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  guestCount: number;
  packageId?: string;
  packageName?: string;
  estimatedPricePkr: number;
  customerName: string;
  customerPhone: string;
  notes: string;
  foodArrangement?: 'provider-menu' | 'own-food';
  paymentMethod?: PaymentMethod;
  paymentAccountNote?: string;
  managerNote?: string;
  status: BookingStatus;
  createdAt: string;
}

export type BookingSummary = Omit<Booking, 'id' | 'referenceNumber' | 'status' | 'createdAt'>;

export interface Inquiry {
  id: string;
  referenceNumber: string;
  targetType: 'venue' | 'provider' | 'planner';
  targetId?: string;
  targetName: string;
  eventType: OccasionType;
  eventDate?: string;
  guestCount?: number;
  cityName?: string;
  area?: string;
  budgetRange?: string;
  requiredServices?: ServiceCategorySlug[];
  ownFood?: boolean;
  paymentMethod?: PaymentMethod;
  customerName: string;
  customerPhone: string;
  message: string;
  managerNote?: string;
  status: 'Submitted' | 'Reviewed' | 'Confirmed' | 'Done';
  createdAt: string;
}

export interface Partner {
  id: string;
  referenceNumber: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  serviceCategory: ServiceCategorySlug;
  city: string;
  description: string;
  createdAt: string;
}

export interface ServiceFilters {
  query?: string;
  category?: ServiceCategorySlug | 'all';
  area?: string;
  budget?: BudgetTier | 'all';
  eventType?: OccasionType | 'all';
  sortBy?: 'popular' | 'price-asc' | 'price-desc';
}

export interface VenueFilters {
  query?: string;
  area?: string;
  minCapacity?: number;
  budget?: BudgetTier | 'all';
  eventType?: OccasionType | 'all';
  facility?: string;
  sortBy?: 'popular' | 'price-asc' | 'price-desc' | 'capacity-desc';
}
