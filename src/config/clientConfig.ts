export type FlatType = '2BHK' | '3BHK';
export type FlatStatus = 'available' | 'sold';
export type WingPosition = 'NW' | 'NE' | 'SW' | 'SE';

export interface FlatUnit {
  id: string;
  flatNumber: string;
  floor: number;
  wing: WingPosition;
  type: FlatType;
  areaSqFt: number;
  price: number;
  status: FlatStatus;
  facing: string;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  parkingSlots: number;
  highlight: string;
}

export interface RoomDimension {
  room: string;
  size: string;
}

export interface FloorPlanSpec {
  id: FlatType;
  label: string;
  title: string;
  subtitle: string;
  superAreaSqFt: number;
  carpetAreaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  startingPrice: number;
  description: string;
  highlights: string[];
  dimensions: RoomDimension[];
}

export interface RoomTourItem {
  id: string;
  name: string;
  subtitle: string;
  dimensions: string;
  finish: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface AmenityItem {
  id: string;
  index: string;
  title: string;
  level: string;
  summary: string;
  detail: string;
}

export interface MapLandmark {
  id: string;
  name: string;
  shortLabel: string;
  category: 'Transit' | 'Business' | 'Leisure' | 'Education' | 'Healthcare';
  distance: string;
  duration: string;
  description: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
}

export interface ClientConfig {
  brand: {
    name: string;
    shortMonogram: string;
    developer: string;
    locationLabel: string;
    address: string;
    possession: string;
    reraId: string;
    currencySymbol: string;
    currencyLocale: string;
  };
  theme: {
    canvas: string;
    surface: string;
    surfaceAlt: string;
    charcoal: string;
    charcoalSoft: string;
    inkMuted: string;
    gold: string;
    goldDark: string;
    available: string;
    sold: string;
  };
  contact: {
    whatsappNumber: string;
    phoneDisplay: string;
    email: string;
    salesHours: string;
  };
  images: {
    hero: string;
    livingRoom: string;
    bedroom: string;
    kitchen: string;
    bathroom: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    ctaLabel: string;
    metrics: Array<{ label: string; value: string }>;
  };
  building: {
    towerName: string;
    floors: number[];
    subtitle: string;
    flats: FlatUnit[];
  };
  floorPlans: FloorPlanSpec[];
  roomTour: RoomTourItem[];
  amenities: AmenityItem[];
  location: {
    districtTitle: string;
    overview: string;
    centerCoordsLabel: string;
    landmarks: MapLandmark[];
  };
}

/**
 * Generates deterministic sample flats across floors 3 through 10 (4 corner units per floor).
 * Swap or edit this array to adapt the website for any real estate client.
 */
function buildSampleFlats(): FlatUnit[] {
  const soldSet = new Set([
    '302', '304',
    '401', '403',
    '502',
    '601', '604',
    '702', '703',
    '804',
    '901', '902',
    '1001',
  ]);

  const wings: Array<{
    code: number;
    wing: WingPosition;
    type: FlatType;
    baseArea: number;
    basePrice: number;
    facing: string;
    bedrooms: number;
    bathrooms: number;
    balconies: number;
    parkingSlots: number;
    highlight: string;
  }> = [
    {
      code: 1,
      wing: 'NW',
      type: '3BHK',
      baseArea: 1740,
      basePrice: 785000,
      facing: 'Harbor & Sunset',
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      parkingSlots: 2,
      highlight: 'Corner panoramic living deck overlooking the waterfront',
    },
    {
      code: 2,
      wing: 'NE',
      type: '3BHK',
      baseArea: 1680,
      basePrice: 755000,
      facing: 'East Skyline & Park',
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      parkingSlots: 2,
      highlight: 'Morning sunlit corner suite with dual-aspect master bedroom',
    },
    {
      code: 3,
      wing: 'SW',
      type: '2BHK',
      baseArea: 1220,
      basePrice: 545000,
      facing: 'City Boulevard',
      bedrooms: 2,
      bathrooms: 2,
      balconies: 1,
      parkingSlots: 1,
      highlight: 'Open-plan living room with sculpted travertine kitchen island',
    },
    {
      code: 4,
      wing: 'SE',
      type: '2BHK',
      baseArea: 1260,
      basePrice: 565000,
      facing: 'Botanical Podium & Bay',
      bedrooms: 2,
      bathrooms: 2,
      balconies: 2,
      parkingSlots: 1,
      highlight: 'Extended corner veranda with views over the landscaped terrace',
    },
  ];

  const floors = [3, 4, 5, 6, 7, 8, 9, 10];
  const flats: FlatUnit[] = [];

  for (const floor of floors) {
    const floorPremium = (floor - 3) * 14000;
    for (const w of wings) {
      const flatNumber = `${floor}0${w.code}`;
      flats.push({
        id: `unit-${flatNumber}`,
        flatNumber,
        floor,
        wing: w.wing,
        type: w.type,
        areaSqFt: w.baseArea,
        price: w.basePrice + floorPremium,
        status: soldSet.has(flatNumber) ? 'sold' : 'available',
        facing: w.facing,
        bedrooms: w.bedrooms,
        bathrooms: w.bathrooms,
        balconies: w.balconies,
        parkingSlots: w.parkingSlots,
        highlight: floor >= 9 ? `Sky-level ${w.highlight.toLowerCase()}` : w.highlight,
      });
    }
  }

  return flats;
}

/**
 * SINGLE REUSABLE CLIENT CONFIGURATION
 * Update brand, colors, contact WhatsApp number, images, flats, floor plans,
 * room tour photos, amenities, and map landmarks in this single file.
 */
export const clientConfig: ClientConfig = {
  brand: {
    name: 'Skyline Residences',
    shortMonogram: 'SR',
    developer: 'Aurelia Architectural Developments',
    locationLabel: 'Harborfront District',
    address: '420 Promenade Avenue, Harborfront District',
    possession: 'Handover Q4 2027',
    reraId: 'DEMO-REG-2026-SR88',
    currencySymbol: '$',
    currencyLocale: 'en-US',
  },
  theme: {
    canvas: '#FAF8F4',
    surface: '#F2EFE9',
    surfaceAlt: '#E9E4DA',
    charcoal: '#1C1B19',
    charcoalSoft: '#2B2926',
    inkMuted: '#5E5A53',
    gold: '#B68D40',
    goldDark: '#946F2A',
    available: '#1E7A4D',
    sold: '#B83B3B',
  },
  contact: {
    whatsappNumber: '15550192834',
    phoneDisplay: '+1 (555) 019-2834',
    email: 'concierge@skylineresidences.demo',
    salesHours: 'Daily, 10:00 AM – 7:00 PM',
  },
  images: {
    hero: '/src/assets/images/hero_skyline_tower_1797154417295.jpg',
    livingRoom: '/src/assets/images/room_living_1797154418443.jpg',
    bedroom: '/src/assets/images/room_bedroom_1797154417527.jpg',
    kitchen: '/src/assets/images/room_kitchen_1797154419472.jpg',
    bathroom: '/src/assets/images/room_bathroom_1797154420444.jpg',
  },
  hero: {
    eyebrow: 'Harborfront District · 32 Private Residences',
    headline: 'Elevated architecture shaped by light and horizon.',
    subheadline:
      'A sculptural ten-storey waterfront tower offering expansive 2BHK and 3BHK homes with travertine finishes, private sky verandas, and unobstructed skyline vistas.',
    ctaLabel: 'Explore flats',
    metrics: [
      { label: 'Residences', value: '32 Private Units' },
      { label: 'Configurations', value: '2BHK & 3BHK' },
      { label: 'Floor Area', value: '1,220 – 1,740 sq.ft' },
      { label: 'Possession', value: 'Q4 2027' },
    ],
  },
  building: {
    towerName: 'Tower A · The Waterfront Edition',
    floors: [3, 4, 5, 6, 7, 8, 9, 10],
    subtitle:
      'Orbit and zoom the 3D tower to inspect individual levels. Hover any residence to preview its footprint and click to view full availability, pricing, and instant WhatsApp enquiry.',
    flats: buildSampleFlats(),
  },
  floorPlans: [
    {
      id: '2BHK',
      label: '2BHK Residence',
      title: 'The Pavilion Two-Bedroom',
      subtitle: '1,220 – 1,260 sq.ft · South & Southeast Wings',
      superAreaSqFt: 1240,
      carpetAreaSqFt: 985,
      bedrooms: 2,
      bathrooms: 2,
      balconies: 2,
      startingPrice: 545000,
      description:
        'Thoughtfully proportioned for natural cross-ventilation, pairing an open-concept living and dining gallery with a recessed travertine kitchen and two private bedroom suites.',
      highlights: [
        '21-foot open living and dining salon with floor-to-ceiling glazing',
        'Dedicated island kitchen with concealed utility alcove',
        'Primary suite with walk-in wardrobe and dual-vanity bath',
        'Deep covered balcony framed in champagne-gold louvers',
      ],
      dimensions: [
        { room: 'Living & Dining', size: "21' 0\" × 13' 6\"" },
        { room: 'Master Bedroom', size: "14' 6\" × 12' 0\"" },
        { room: 'Guest Bedroom', size: "12' 0\" × 11' 0\"" },
        { room: 'Designer Kitchen', size: "11' 6\" × 9' 0\"" },
        { room: 'Sky Veranda', size: "13' 0\" × 5' 6\"" },
      ],
    },
    {
      id: '3BHK',
      label: '3BHK Residence',
      title: 'The Panorama Three-Bedroom',
      subtitle: '1,680 – 1,740 sq.ft · Corner North Wings',
      superAreaSqFt: 1710,
      carpetAreaSqFt: 1380,
      bedrooms: 3,
      bathrooms: 3,
      balconies: 2,
      startingPrice: 755000,
      description:
        'A sweeping corner residence designed for effortless entertaining and quiet retreat, anchored by a wrap-around sunset balcony, sculptural chef’s kitchen, and three en-suite bedrooms.',
      highlights: [
        '270-degree corner exposure across harbor and city skyline',
        'Private arrival foyer separating formal salon from sleeping wing',
        'Three generous bedrooms with bespoke oak millwork wardrobes',
        'Spa master bathroom with freestanding soaking tub and travertine walls',
      ],
      dimensions: [
        { room: 'Grand Living Salon', size: "24' 0\" × 15' 0\"" },
        { room: 'Master Suite', size: "16' 0\" × 13' 0\"" },
        { room: 'Bedroom Two', size: "13' 0\" × 11' 6\"" },
        { room: 'Study / Bedroom Three', size: "12' 0\" × 10' 6\"" },
        { room: 'Chef’s Kitchen', size: "13' 0\" × 10' 0\"" },
        { room: 'Wrap Veranda', size: "18' 0\" × 6' 0\"" },
      ],
    },
  ],
  roomTour: [
    {
      id: 'living',
      name: 'Living Room',
      subtitle: 'Panoramic Sunset Salon',
      dimensions: "24' 0\" × 15' 0\"",
      finish: 'Herringbone European oak & limewash plaster',
      description:
        'Double-glazed acoustic curtain walls frame uninterrupted harbor views, flooding the seating gallery with warm golden-hour light and opening directly onto the private veranda.',
      image: '/src/assets/images/room_living_1797154418443.jpg',
      imageAlt: 'Skyline Residences living room with floor-to-ceiling skyline windows, charcoal sofa, and oak herringbone floor',
    },
    {
      id: 'bedroom',
      name: 'Bedroom',
      subtitle: 'Primary Corner Suite',
      dimensions: "16' 0\" × 13' 0\"",
      finish: 'Fluted white oak paneling & acoustic sheer drapery',
      description:
        'Designed as a quiet sanctuary high above the boulevard, complete with custom fluted timber joinery, recessed blackout pockets, and morning light filtering across the skyline.',
      image: '/src/assets/images/room_bedroom_1797154417527.jpg',
      imageAlt: 'Skyline Residences master bedroom with fluted oak headboard wall and wide panoramic city windows',
    },
    {
      id: 'kitchen',
      name: 'Kitchen',
      subtitle: 'Architectural Culinary Atelier',
      dimensions: "13' 0\" × 10' 0\"",
      finish: 'Honed Roman travertine island & matte charcoal cabinetry',
      description:
        'Anchored by a monolithic waterfall travertine island, integrated European induction appliances, matte charcoal handleless millwork, and brushed champagne-gold tapware.',
      image: '/src/assets/images/room_kitchen_1797154419472.jpg',
      imageAlt: 'Skyline Residences designer kitchen with travertine stone waterfall island, matte charcoal cabinets, and brushed gold faucet',
    },
    {
      id: 'bathroom',
      name: 'Bathroom',
      subtitle: 'Travertine Spa Retreat',
      dimensions: "11' 0\" × 9' 0\"",
      finish: 'Book-matched honed travertine & brushed brass fixtures',
      description:
        'A serene bathing suite featuring a sculptural freestanding tub positioned beside tall glazing, floating smoked-oak double vanity, and warm backlit architectural mirrors.',
      image: '/src/assets/images/room_bathroom_1797154420444.jpg',
      imageAlt: 'Skyline Residences spa bathroom with freestanding tub, honed travertine walls, and charcoal timber double vanity',
    },
  ],
  amenities: [
    {
      id: 'pool',
      index: '01',
      title: 'Infinity Sky Pool & Deck',
      level: 'Level 11 · Rooftop',
      summary: 'Temperature-controlled 22-meter lap pool suspended above the harbor.',
      detail: 'Private timber cabanas, sunken sunset lounge, and poolside refreshment pantry.',
    },
    {
      id: 'fitness',
      index: '02',
      title: 'Wellness & Movement Studio',
      level: 'Level 02 · Podium',
      summary: 'Sunlit strength, reformer Pilates, and recovery suite with cedar sauna.',
      detail: 'Curated cardio machines facing the botanical garden plus steam and cold plunge.',
    },
    {
      id: 'garden',
      index: '03',
      title: 'Botanical Podium Terrace',
      level: 'Level 02 · Podium',
      summary: 'Half-acre elevated courtyard planted with mature olive trees and reflection ponds.',
      detail: 'Shaded limestone walkways, quiet reading alcoves, and children’s natural play lawn.',
    },
    {
      id: 'lounge',
      index: '04',
      title: 'Residents’ Library & Salon',
      level: 'Level 01 · Arrival',
      summary: 'Private architectural lounge for unhurried meetings, coffee, and evening gatherings.',
      detail: 'Acoustic boardroom pods, curated art books, and reservations-only dining room.',
    },
    {
      id: 'concierge',
      index: '05',
      title: '24/7 Concierge & Valet',
      level: 'Ground · Grand Lobby',
      summary: 'Dedicated hospitality team handling parcel care, housekeeping, and EV valet.',
      detail: 'Biometric elevator access, chilled delivery lockers, and high-speed EV chargers.',
    },
    {
      id: 'observatory',
      index: '06',
      title: 'Twilight Observatory Terrace',
      level: 'Level 11 · Rooftop',
      summary: 'Open-air entertaining deck with brass firebowls and unobstructed bay panoramas.',
      detail: 'Available for private resident celebrations with catering kitchen support.',
    },
  ],
  location: {
    districtTitle: 'Harborfront Promenade',
    overview:
      'Positioned along a tree-lined waterfront avenue, Skyline Residences balances calm coastal vistas with immediate walking access to transit, fine dining, parks, and the financial core.',
    centerCoordsLabel: '420 Promenade Ave · Waterfront Quarter',
    landmarks: [
      {
        id: 'metro',
        name: 'Harborview Metro Station',
        shortLabel: 'Harborview Metro',
        category: 'Transit',
        distance: '350 m',
        duration: '4 min walk',
        description: 'Direct express line connecting downtown business hubs and airport terminal.',
        x: 34,
        y: 32,
      },
      {
        id: 'park',
        name: 'Botanical Esplanade Park',
        shortLabel: 'Esplanade Park',
        category: 'Leisure',
        distance: '200 m',
        duration: '2 min walk',
        description: '24-acre waterfront jogging trail, sculpture gardens, and marina boardwalk.',
        x: 68,
        y: 26,
      },
      {
        id: 'business',
        name: 'Central Financial District',
        shortLabel: 'Financial District',
        category: 'Business',
        distance: '2.4 km',
        duration: '8 min drive',
        description: 'Headquarters corridor, diplomatic enclave, and premier corporate towers.',
        x: 24,
        y: 66,
      },
      {
        id: 'dining',
        name: 'Marina Culinary Quarter',
        shortLabel: 'Marina Quarter',
        category: 'Leisure',
        distance: '600 m',
        duration: '6 min walk',
        description: 'Artisanal cafés, waterfront bistros, organic grocer, and wine galleries.',
        x: 76,
        y: 58,
      },
      {
        id: 'school',
        name: 'St. Clair International Academy',
        shortLabel: 'St. Clair Academy',
        category: 'Education',
        distance: '1.6 km',
        duration: '6 min drive',
        description: 'Accredited K–12 campus with arts conservatory and athletics complex.',
        x: 56,
        y: 78,
      },
      {
        id: 'hospital',
        name: 'Mercy Bay Medical Center',
        shortLabel: 'Mercy Bay Medical',
        category: 'Healthcare',
        distance: '2.1 km',
        duration: '7 min drive',
        description: 'Full-service specialist hospital and 24-hour emergency care.',
        x: 18,
        y: 24,
      },
    ],
  },
};
