/**
 * Demo seed data. All names and figures are fictional, inspired by Mombasa,
 * and used only to make the prototype demonstrable. Times are generated
 * relative to the moment the demo is (re)seeded so the data never looks
 * stale.
 */

import { suggestPrice } from '../lib/pricing'
import type { Offer, Reservation } from '../types'

function hoursFromNow(now: Date, hours: number): string {
  return new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString()
}

function buildOffer(
  now: Date,
  args: {
    id: string
    shopName: string
    itemName: string
    category: Offer['category']
    pickupArea: Offer['pickupArea']
    quantityPosted: number
    quantityAvailable: number
    originalPricePerItem: number
    sellByHoursFromNow: number
    createdHoursAgo: number
  },
): Offer {
  const sellByIso = hoursFromNow(now, args.sellByHoursFromNow)
  const suggestion = suggestPrice(args.originalPricePerItem, now, new Date(sellByIso))
  return {
    id: args.id,
    shopName: args.shopName,
    itemName: args.itemName,
    category: args.category,
    pickupArea: args.pickupArea,
    quantityPosted: args.quantityPosted,
    quantityAvailable: args.quantityAvailable,
    originalPricePerItem: args.originalPricePerItem,
    finalPricePerItem: suggestion.suggestedPricePerItem,
    sellByIso,
    createdAtIso: hoursFromNow(now, -args.createdHoursAgo),
  }
}

export function createSeedOffers(now: Date): Offer[] {
  return [
    buildOffer(now, {
      id: 'seed-offer-1',
      shopName: 'Nyali Dairy Corner',
      itemName: 'Fresh Yoghurt (500ml)',
      category: 'Dairy & Eggs',
      pickupArea: 'Nyali',
      quantityPosted: 15,
      quantityAvailable: 15,
      originalPricePerItem: 150,
      sellByHoursFromNow: 30,
      createdHoursAgo: 20,
    }),
    buildOffer(now, {
      id: 'seed-offer-2',
      shopName: 'Tudor Bites Bakery',
      itemName: 'Mandazi (pack of 6)',
      category: 'Bakery',
      pickupArea: 'Tudor',
      quantityPosted: 20,
      quantityAvailable: 17,
      originalPricePerItem: 150,
      sellByHoursFromNow: 18,
      createdHoursAgo: 20,
    }),
    buildOffer(now, {
      id: 'seed-offer-3',
      shopName: "Mama Fatuma's Kitchen",
      itemName: 'Beef Pilau (plate)',
      category: 'Cooked Meals',
      pickupArea: 'Kizingo',
      quantityPosted: 8,
      quantityAvailable: 6,
      originalPricePerItem: 250,
      sellByHoursFromNow: 4,
      createdHoursAgo: 6,
    }),
    buildOffer(now, {
      id: 'seed-offer-4',
      shopName: 'Likoni Fruit Stand',
      itemName: 'Ripe Mangoes (1kg)',
      category: 'Fruits & Vegetables',
      pickupArea: 'Likoni',
      quantityPosted: 12,
      quantityAvailable: 12,
      originalPricePerItem: 100,
      sellByHoursFromNow: 1.5,
      createdHoursAgo: 10,
    }),
    buildOffer(now, {
      id: 'seed-offer-5',
      shopName: 'Old Town Spice Bakery',
      itemName: 'Kaimati (pack of 12)',
      category: 'Bakery',
      pickupArea: 'Old Town',
      quantityPosted: 25,
      quantityAvailable: 25,
      originalPricePerItem: 120,
      sellByHoursFromNow: 8,
      createdHoursAgo: 14,
    }),
    buildOffer(now, {
      id: 'seed-offer-6',
      shopName: 'Changamwe Grains Co.',
      itemName: 'Rice (2kg pack)',
      category: 'Grains & Cereals',
      pickupArea: 'Changamwe',
      quantityPosted: 10,
      quantityAvailable: 0,
      originalPricePerItem: 300,
      sellByHoursFromNow: 10,
      createdHoursAgo: 15,
    }),
    buildOffer(now, {
      id: 'seed-offer-7',
      shopName: 'Mtwapa Snacks Hub',
      itemName: 'Samosas (pack of 10)',
      category: 'Snacks',
      pickupArea: 'Mtwapa',
      quantityPosted: 15,
      quantityAvailable: 5,
      originalPricePerItem: 200,
      sellByHoursFromNow: -3,
      createdHoursAgo: 26,
    }),
  ]
}

export function createSeedReservations(now: Date): Reservation[] {
  const offer2SellBy = hoursFromNow(now, 18)
  const offer2Suggestion = suggestPrice(150, now, new Date(offer2SellBy))

  const offer3SellBy = hoursFromNow(now, 4)
  const offer3Suggestion = suggestPrice(250, now, new Date(offer3SellBy))

  return [
    {
      id: 'seed-reservation-1',
      offerId: 'seed-offer-2',
      shopName: 'Tudor Bites Bakery',
      itemName: 'Mandazi (pack of 6)',
      pickupArea: 'Tudor',
      sellByIso: offer2SellBy,
      quantity: 3,
      originalPricePerItem: 150,
      discountedPricePerItem: offer2Suggestion.suggestedPricePerItem,
      customerName: 'Asha K.',
      status: 'collected',
      reservedAtIso: hoursFromNow(now, -3),
      collectedAtIso: hoursFromNow(now, -2),
    },
    {
      id: 'seed-reservation-2',
      offerId: 'seed-offer-3',
      shopName: "Mama Fatuma's Kitchen",
      itemName: 'Beef Pilau (plate)',
      pickupArea: 'Kizingo',
      sellByIso: offer3SellBy,
      quantity: 2,
      originalPricePerItem: 250,
      discountedPricePerItem: offer3Suggestion.suggestedPricePerItem,
      customerName: 'Juma O.',
      status: 'reserved',
      reservedAtIso: hoursFromNow(now, -0.5),
      collectedAtIso: null,
    },
  ]
}
