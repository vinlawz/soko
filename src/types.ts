/** Core domain types shared across the SokoSafi prototype. */

export const CATEGORIES = [
  'Bakery',
  'Fruits & Vegetables',
  'Cooked Meals',
  'Dairy & Eggs',
  'Snacks',
  'Grains & Cereals',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]

export const PICKUP_AREAS = [
  'Nyali',
  'Bamburi',
  'Kizingo',
  'Tudor',
  'Likoni',
  'Mtwapa',
  'Old Town',
  'Changamwe',
] as const

export type PickupArea = (typeof PICKUP_AREAS)[number]

/** A surplus-food offer posted by a shop. */
export interface Offer {
  id: string
  shopName: string
  itemName: string
  category: Category
  pickupArea: PickupArea
  /** Units still available for reservation. */
  quantityAvailable: number
  /** Units originally posted, kept for context in the shop view. */
  quantityPosted: number
  /** Price per item before discount, in KES. */
  originalPricePerItem: number
  /** Final price per item chosen by the shop, in KES. Never exceeds the original price. */
  finalPricePerItem: number
  /** ISO timestamp: food should be collected by this time. */
  sellByIso: string
  /** ISO timestamp: when the offer was created. */
  createdAtIso: string
}

export type ReservationStatus = 'reserved' | 'collected'

/** A customer's reservation against an offer. */
export interface Reservation {
  id: string
  offerId: string
  /** Snapshot fields so later price/offer edits never rewrite history. */
  shopName: string
  itemName: string
  pickupArea: PickupArea
  sellByIso: string
  quantity: number
  originalPricePerItem: number
  discountedPricePerItem: number
  customerName: string
  status: ReservationStatus
  reservedAtIso: string
  collectedAtIso: string | null
}

export type OfferLifecycleStatus = 'active' | 'expired' | 'sold-out'

export function getOfferStatus(offer: Pick<Offer, 'quantityAvailable' | 'sellByIso'>, now: Date): OfferLifecycleStatus {
  if (new Date(offer.sellByIso).getTime() <= now.getTime()) return 'expired'
  if (offer.quantityAvailable <= 0) return 'sold-out'
  return 'active'
}
