import { CityConfig, OccasionCategory, ServiceCategory } from '../types';

export const MEDIA_ASSETS = {
  brandLogo: '/src/assets/images/occazia_brand_logo_1795970113580.jpg',
  heroBackdrop: '/src/assets/images/hero_courtyard_gathering_1795970339243.jpg',
  heroCelebration: '/src/assets/images/hero_celebration_1795930471821.jpg',
  grandHall: '/src/assets/images/venue_grand_hall_1795930472543.jpg',
  gardenLawn: '/src/assets/images/venue_garden_lawn_1795930472601.jpg',
  dawatCatering: '/src/assets/images/service_dawat_catering_1795930473754.jpg',
  floralDecor: '/src/assets/images/service_floral_decor_1795930473484.jpg',
  bridalCraft: '/src/assets/images/service_bridal_craft_1795930474456.jpg',
  birthdayBalloons: '/src/assets/images/birthday_balloons_party_1795933873029.jpg',
  corporateEvent: '/src/assets/images/corporate_event_conference_1795933956683.jpg',
} as const;

export const CITIES: CityConfig[] = [
  {
    id: 'quetta',
    name: 'Quetta',
    province: 'Balochistan',
    isActive: true,
    areas: [
      'Jinnah Road',
      'Satellite Town',
      'Hanna Road',
      'Samungli Road',
      'Airport Road',
      'Zarghoon Road',
      'Model Town',
      'Chiltan Road',
      'Brewery Road',
      'Sariab Road',
    ],
  },
];

export const QUETTA_AREAS = CITIES[0].areas;

export const OCCASION_CATEGORIES: OccasionCategory[] = [
  {
    id: 'picnics-outdoor',
    title: 'Picnics & Outdoor Events',
    subtitle: 'Private lawns, shaded pergolas, gazebos & outdoor BBQ',
    image: MEDIA_ASSETS.gardenLawn,
    imageAlt: 'Manicured private garden lawn with shaded seating for outdoor picnics and events',
  },
  {
    id: 'parties-birthdays',
    title: 'Parties & Birthdays',
    subtitle: 'Private party spaces, balloon styling, cakes & kids fun',
    image: MEDIA_ASSETS.birthdayBalloons,
    imageAlt: 'Garden party and birthday celebration with warm balloons, fairy lights, and cake table',
  },
  {
    id: 'girls-gatherings',
    title: 'Girls Gatherings',
    subtitle: 'Private courtyards, ladies lounges, hi-teas & all-female setups',
    image: MEDIA_ASSETS.floralDecor,
    imageAlt: 'Private floral lounge seating with warm lanterns for ladies and girls gatherings',
  },
  {
    id: 'family-gatherings',
    title: 'Family Gatherings',
    subtitle: 'Private farmhouses, dining rooms & weekend get-togethers',
    image: MEDIA_ASSETS.heroCelebration,
    imageAlt: 'Evening outdoor family gathering under warm festoon lights',
  },
  {
    id: 'conferences-corporate',
    title: 'Conferences & Corporate',
    subtitle: 'Private conference halls, seminars & executive retreats',
    image: MEDIA_ASSETS.corporateEvent,
    imageAlt: 'Modern corporate conference venue with podium, presentation screen, and seating',
  },
  {
    id: 'grand-dawats',
    title: 'Grand Dawats',
    subtitle: 'Spacious dining halls, Sajji, Pulao & copper-platter hospitality',
    image: MEDIA_ASSETS.dawatCatering,
    imageAlt: 'Traditional dawat feast with mutton pulao, seekh kebabs, naan, and kahwa',
  },
  {
    id: 'engagements-nikkah',
    title: 'Engagements & Nikkah',
    subtitle: 'Courtyard venues, intimate lawns & refined stage styling',
    image: MEDIA_ASSETS.gardenLawn,
    imageAlt: 'Sunlit outdoor pergola draped in white jasmine and roses for an intimate Nikkah',
  },
  {
    id: 'mehndi-dholki',
    title: 'Mehndi & Dholki',
    subtitle: 'Open-air venues, marigold lounges & festive floor seating',
    image: MEDIA_ASSETS.floralDecor,
    imageAlt: 'Marigold and peach rose dholki stage with floor cushions and lanterns',
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    slug: 'farmhouses-resorts',
    name: 'Farmhouses & Resorts',
    shortName: 'Farmhouses & Resorts',
    description: 'Private farmhouses, orchard resorts, and scenic lawns for picnics, parties, and gatherings.',
    iconName: 'Trees',
  },
  {
    slug: 'restaurants',
    name: 'Private Dining & Restaurants',
    shortName: 'Dining Venues',
    description: 'Private dawat rooms, terrace decks, and reservable halls for family, girls & corporate events.',
    iconName: 'ChefHat',
  },
  {
    slug: 'catering-food',
    name: 'Catering & Food',
    shortName: 'Catering & Food',
    description: 'Optional add-on dawat menus, live tandoor, BBQ, hi-teas, and dessert bars.',
    iconName: 'UtensilsCrossed',
  },
  {
    slug: 'event-decoration',
    name: 'Event Decoration',
    shortName: 'Event Decor',
    description: 'Optional floral stages, backdrops, lighting canopies, and lounge seating.',
    iconName: 'Flower2',
  },
  {
    slug: 'event-planning-management',
    name: 'Event Planning & Management',
    shortName: 'Event Planning',
    description: 'Optional event coordination, guest hospitality, timelines, and setup management.',
    iconName: 'ClipboardCheck',
  },
  {
    slug: 'photography-videography',
    name: 'Photography & Videography',
    shortName: 'Photo & Video',
    description: 'Optional event coverage, highlight films, and female photography teams.',
    iconName: 'Camera',
  },
  {
    slug: 'furniture-tents-equipment',
    name: 'Furniture, Tents & Equipment',
    shortName: 'Tents & Rentals',
    description: 'Optional canopies, seating, patio heaters, generators, and conference AV equipment.',
    iconName: 'Tent',
  },
  {
    slug: 'entertainment-activities',
    name: 'Entertainment & Event Activities',
    shortName: 'Entertainment',
    description: 'Optional kids mascots, magic shows, soft-play zones, and instrumental music.',
    iconName: 'Music',
  },
];

export const VENUE_FACILITIES = [
  'Bridal Room',
  'Valet & Parking',
  'Backup Generator',
  'Central Heating / AC',
  'In-house Catering Option',
  'Wheelchair Accessible',
  'Dedicated Prayer Area',
  'Outdoor Lawn Access',
];

export const BUDGET_RANGES = [
  { value: 'all', label: 'Any Budget' },
  { value: 'under-100k', label: 'Under PKR 100,000' },
  { value: '100k-300k', label: 'PKR 100,000 – 300,000' },
  { value: '300k-750k', label: 'PKR 300,000 – 750,000' },
  { value: '750k-plus', label: 'PKR 750,000+' },
] as const;
