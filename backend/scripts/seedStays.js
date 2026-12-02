import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Stay from '../models/Stay.js';

dotenv.config();

// The exact 8 stays from src/App.tsx
const INITIAL_STAYS = [
  {
    legacyId: "riverside-teak-villa",
    name: "Riverside Teak Villa",
    slug: "riverside-teak-villa",
    area: "Khlong San, Bangkok",
    district: "Khlong San",
    pricePerNight: 1300,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005347_d7535a9a-29c3-4714-9c2a-4b8934ed1df2.png&w=1400&q=85",
    category: "Villas",
    description:
      "Tucked along the quiet Thonburi bend across from the Grand Palace and Wat Arun, this restored heritage sanctuary welcomes river breezes onto a lantern-lit teak terrace. Catch morning river ferries to Chinatown street food, return by private longtail at sunset, and unwind beside hand-carved timber screens.",
    amenities: [
      "Private pool & sun terrace",
      "Traditional Thai teak woodwork",
      "Chao Phraya River view & breeze",
      "Lantern-lit twilight deck",
      "High-speed fiber Wi-Fi (500 Mbps)",
      "Private longtail boat jetty access",
    ],
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 3,
    rating: 4.9,
    reviewCount: 142,
    isFeatured: true,
  },
  {
    legacyId: "baan-suan-teak-house",
    name: "Baan Suan Teak House",
    slug: "baan-suan-teak-house",
    area: "Thonburi, Bangkok",
    district: "Thonburi",
    pricePerNight: 1200,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005405_6867b7fa-e6ec-4c5c-a810-aea29a94cce4.png&w=1400&q=85",
    category: "Villas",
    description:
      "Surrounded by tropical palms in historic Thonburi, just minutes from the Grand Palace and Wat Arun spires, Baan Suan pairs shaded garden courtyards with a breezy lantern-lit teak terrace. Step onto river ferries to Chinatown street food before retreating to tranquil riverside stillness.",
    amenities: [
      "Tropical courtyard garden",
      "Handmade teak furnishings",
      "Outdoor terrazzo tub",
      "Lantern-lit twilight deck",
      "Breakfast by private Thai chef",
      "River taxi pier 2 min away",
    ],
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    rating: 4.8,
    reviewCount: 119,
    isFeatured: true,
  },
  {
    legacyId: "sathorn-sky-condo",
    name: "Sathorn Sky Condo",
    slug: "sathorn-sky-condo",
    area: "Sathorn, Bangkok",
    district: "Sathorn",
    pricePerNight: 170,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_78f07613-5823-4ef1-94a9-cbf8977e5c38.png&w=1400&q=85",
    category: "Villas",
    description:
      "High above Sathorn's tree-lined avenues with views sweeping toward Thonburi, the Grand Palace, and Wat Arun, this sunlit penthouse blends modern Thai craft with a warm lantern-lit teak terrace. Ride nearby river ferries to Chinatown street food and savor Bangkok's twilight skyline.",
    amenities: [
      "Skyline panoramic views",
      "Rooftop infinity lap pool",
      "Fitness center & sauna",
      "Dedicated workspace with fiber",
      "Smart home lighting & sound",
      "24/7 concierge & secure entry",
    ],
    maxGuests: 3,
    bedrooms: 1,
    bathrooms: 1,
    rating: 4.8,
    reviewCount: 135,
    isFeatured: false,
  },
  {
    legacyId: "velvet-night-suite",
    name: "Velvet Night Suite",
    slug: "velvet-night-suite",
    area: "Silom, Bangkok",
    district: "Silom",
    pricePerNight: 120,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_816e6775-3733-4270-8e1f-bbf270fe3fff.png&w=1400&q=85",
    category: "Villas",
    description:
      "An intimate Silom retreat inspired by old-world Bangkok lounges, within easy reach of Thonburi canals, the Grand Palace, and Wat Arun. Board evening river ferries to Chinatown street food and return to silk upholstery, warm brass lamps, and a lantern-lit teak terrace.",
    amenities: [
      "Artisan cocktail bar counter",
      "Plush velvet upholstery",
      "Deep soaking marble tub",
      "Smart blackout blinds",
      "Bang & Olufsen sound system",
      "Walking distance to BTS & MRT",
    ],
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    rating: 4.7,
    reviewCount: 98,
    isFeatured: false,
  },
  {
    legacyId: "lantern-deck-house",
    name: "Lantern Deck House",
    slug: "lantern-deck-house",
    area: "Bang Rak, Bangkok",
    district: "Bang Rak",
    pricePerNight: 70,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005408_bf9bfa74-cb9c-4055-a632-b725670fdc9d.png&w=1400&q=85",
    category: "Villas",
    description:
      "Steps from Bang Rak's historic riverfront pier, facing Thonburi, the Grand Palace, and golden Wat Arun across the Chao Phraya. Hop onto river ferries to Chinatown street food by dusk and relax beneath a lantern-lit teak terrace listening to passing boats.",
    amenities: [
      "Waterfront viewing deck",
      "Traditional paper lanterns",
      "Bespoke Thai tea selection",
      "River breeze lounge chairs",
      "Street food walking tour guide",
      "High-speed Wi-Fi",
    ],
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    rating: 4.8,
    reviewCount: 154,
    isFeatured: false,
  },
  {
    legacyId: "skyline-pool-cabana",
    name: "Skyline Pool Cabana",
    slug: "skyline-pool-cabana",
    area: "Sukhumvit, Bangkok",
    district: "Sukhumvit",
    pricePerNight: 105,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005413_84e12590-d5b2-4676-9600-c31c6cd0b0f4.png&w=1400&q=85",
    category: "Villas",
    description:
      "An elevated garden cabana in vibrant Sukhumvit offering effortless connections to Thonburi, the Grand Palace, and Wat Arun. Pair days exploring river ferries to Chinatown street food with late-evening swims beside a private lantern-lit teak terrace.",
    amenities: [
      "Private garden cabana deck",
      "Direct pool access",
      "Outdoor rain shower",
      "Nespresso coffee bar",
      "Fiber Wi-Fi & workspace",
      "Asok BTS / MRT nearby",
    ],
    maxGuests: 3,
    bedrooms: 1,
    bathrooms: 1,
    rating: 4.9,
    reviewCount: 88,
    isFeatured: false,
  },
  {
    legacyId: "grand-river-residence",
    name: "Grand River Residence",
    slug: "grand-river-residence",
    area: "Charoen Krung, Bangkok",
    district: "Charoen Krung",
    pricePerNight: 1300,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005414_da006178-018e-4ed8-b340-f6a70f18f1bc.png&w=1400&q=85",
    category: "Villas",
    description:
      "Occupying a landmark riverfront estate on Charoen Krung, looking across to Thonburi, the Grand Palace, and Wat Arun. Private river ferries to Chinatown street food depart from your doorstep, while evenings unfold across a sweeping lantern-lit teak terrace.",
    amenities: [
      "Chao Phraya panoramic frontage",
      "Private jetty & boat captain",
      "Sprawling teak reception room",
      "Butler & concierge service",
      "Wine cellar & tasting bar",
      "Luxury airport limousine pickup",
    ],
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 4,
    rating: 5.0,
    reviewCount: 167,
    isFeatured: true,
  },
  {
    legacyId: "palm-court-resort",
    name: "Palm Court Resort",
    slug: "palm-court-resort",
    area: "Bang Na, Bangkok",
    district: "Bang Na",
    pricePerNight: 1200,
    photo700:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=700&q=85",
    photo1400:
      "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261115_005417_3c7632ad-341c-4e40-b370-db3c3aaf479e.png&w=1400&q=85",
    category: "Villas",
    description:
      "Fringed by swaying palms and tranquil lotus ponds, Palm Court makes an idyllic base for venturing to Thonburi, the Grand Palace, and Wat Arun. Take river ferries to Chinatown street food by afternoon and dine beneath a lantern-lit teak terrace at night.",
    amenities: [
      "Lotus pond & tropical garden",
      "Lagoon saltwater pool",
      "Open-air pavilion dining",
      "Private yoga & meditation sala",
      "Daily gourmet Thai breakfast",
      "Chauffeur service upon request",
    ],
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 3,
    rating: 4.9,
    reviewCount: 112,
    isFeatured: true,
  },
];

async function seedStays() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/krung_travel';
  console.log(`[Seed Stays] Connecting to MongoDB: ${mongoUri.replace(/:[^:]*@/, ':****@')}`);

  try {
    await mongoose.connect(mongoUri);
    console.log('[Seed Stays] Connected to database.');

    let insertedCount = 0;
    let updatedCount = 0;

    for (const stayData of INITIAL_STAYS) {
      const photos = [
        { url: stayData.photo700, caption: `${stayData.name} - Front View` },
        { url: stayData.photo1400, caption: `${stayData.name} - High Resolution` },
      ];

      const recordData = {
        ...stayData,
        photos,
        isActive: true,
        currency: 'USD',
      };

      const result = await Stay.findOneAndUpdate(
        { legacyId: stayData.legacyId },
        { $set: recordData },
        { upsert: true, new: true, rawResult: true }
      );

      if (result.lastErrorObject?.updatedExisting) {
        updatedCount++;
        console.log(` Updated: ${stayData.name} (${stayData.legacyId})`);
      } else {
        insertedCount++;
        console.log(`+ Inserted: ${stayData.name} (${stayData.legacyId})`);
      }
    }

    console.log('\n=======================================');
    console.log(`[Seed Stays Completed Successfully]`);
    console.log(`- Inserted new properties: ${insertedCount}`);
    console.log(`- Updated existing properties: ${updatedCount}`);
    console.log(`- Total platform stays: ${insertedCount + updatedCount}`);
    console.log('=======================================\n');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Stays Error]:', error.message);
    process.exit(1);
  }
}

seedStays();
