/** Form validation for creating a new surplus-food offer. Friendly, field-level messages. */

import { CATEGORIES, PICKUP_AREAS, type Category, type PickupArea } from '../types'

export interface OfferDraft {
  shopName: string
  itemName: string
  category: Category | ''
  pickupArea: PickupArea | ''
  quantityAvailable: string
  originalPricePerItem: string
  finalPricePerItem: string
  /** datetime-local input value, e.g. "2024-06-01T18:30" */
  sellByLocal: string
}

export type OfferFieldErrors = Partial<Record<keyof OfferDraft, string>>

const MAX_QUANTITY = 1000
const MAX_PRICE_KES = 200_000

export function validateOfferDraft(draft: OfferDraft, now: Date): OfferFieldErrors {
  const errors: OfferFieldErrors = {}

  if (!draft.shopName.trim()) {
    errors.shopName = 'Please enter your shop name.'
  }

  if (!draft.itemName.trim()) {
    errors.itemName = 'Please enter the food item name.'
  }

  if (!draft.category || !CATEGORIES.includes(draft.category)) {
    errors.category = 'Please choose a category.'
  }

  if (!draft.pickupArea || !PICKUP_AREAS.includes(draft.pickupArea)) {
    errors.pickupArea = 'Please choose a pickup area.'
  }

  const quantity = Number(draft.quantityAvailable)
  if (draft.quantityAvailable.trim() === '' || !Number.isFinite(quantity)) {
    errors.quantityAvailable = 'Please enter a quantity.'
  } else if (!Number.isInteger(quantity) || quantity <= 0) {
    errors.quantityAvailable = 'Quantity must be a whole number greater than 0.'
  } else if (quantity > MAX_QUANTITY) {
    errors.quantityAvailable = `Quantity seems too high. Please keep it under ${MAX_QUANTITY}.`
  }

  const originalPrice = Number(draft.originalPricePerItem)
  if (draft.originalPricePerItem.trim() === '' || !Number.isFinite(originalPrice)) {
    errors.originalPricePerItem = 'Please enter the original price.'
  } else if (originalPrice <= 0) {
    errors.originalPricePerItem = 'Original price must be greater than KES 0.'
  } else if (originalPrice > MAX_PRICE_KES) {
    errors.originalPricePerItem = `That price looks too high. Please keep it under KES ${MAX_PRICE_KES.toLocaleString()}.`
  }

  const finalPrice = Number(draft.finalPricePerItem)
  if (draft.finalPricePerItem.trim() === '' || !Number.isFinite(finalPrice)) {
    errors.finalPricePerItem = 'Please enter a final price.'
  } else if (finalPrice <= 0) {
    errors.finalPricePerItem = 'Final price must be greater than KES 0.'
  } else if (!errors.originalPricePerItem && finalPrice > originalPrice) {
    errors.finalPricePerItem = 'The final price cannot be higher than the original price.'
  }

  if (!draft.sellByLocal) {
    errors.sellByLocal = 'Please choose a sell-by date and time.'
  } else {
    const sellBy = new Date(draft.sellByLocal)
    if (Number.isNaN(sellBy.getTime())) {
      errors.sellByLocal = 'That date and time is not valid.'
    } else if (sellBy.getTime() <= now.getTime()) {
      errors.sellByLocal = 'Sell-by time must be in the future. This offer has already expired.'
    }
  }

  return errors
}

export function isDraftValid(errors: OfferFieldErrors): boolean {
  return Object.keys(errors).length === 0
}
