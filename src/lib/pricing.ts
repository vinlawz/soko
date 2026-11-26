/**
 * Rule-based price suggestion engine.
 *
 * This is NOT artificial intelligence: it is a simple, transparent lookup
 * table based on how many hours remain before the sell-by time. Shops can
 * see the exact rule that was applied and override the final price before
 * publishing an offer.
 */

export interface DiscountTier {
  /** Upper bound (exclusive) of hours-remaining this tier applies to. Infinity for the top tier. */
  maxHours: number
  discountPercent: number
  label: string
}

/**
 * Ordered from most urgent to least urgent. The first tier whose
 * `maxHours` is greater than the hours remaining is the one that applies.
 */
export const DISCOUNT_TIERS: DiscountTier[] = [
  { maxHours: 2, discountPercent: 50, label: 'Less than 2 hours left' },
  { maxHours: 6, discountPercent: 40, label: '2–6 hours left' },
  { maxHours: 12, discountPercent: 30, label: '6–12 hours left' },
  { maxHours: 24, discountPercent: 20, label: '12–24 hours left' },
  { maxHours: Infinity, discountPercent: 10, label: 'More than 24 hours left' },
]

export interface PriceSuggestion {
  hoursRemaining: number
  discountPercent: number
  ruleLabel: string
  /** Original price, unchanged, in KES. */
  originalPricePerItem: number
  /** Suggested price after discount, rounded to the nearest whole KES, in KES. */
  suggestedPricePerItem: number
}

/**
 * Suggests a discounted price for an item based on time remaining until
 * its sell-by moment. Always returns a whole-KES price of at least 1,
 * and never above the original price.
 */
export function suggestPrice(originalPricePerItem: number, now: Date, sellBy: Date): PriceSuggestion {
  const msRemaining = sellBy.getTime() - now.getTime()
  const hoursRemaining = Math.max(msRemaining, 0) / (1000 * 60 * 60)

  const tier = DISCOUNT_TIERS.find((t) => hoursRemaining < t.maxHours) ?? DISCOUNT_TIERS[DISCOUNT_TIERS.length - 1]

  const rawPrice = originalPricePerItem * (1 - tier.discountPercent / 100)
  const suggestedPricePerItem = Math.min(
    originalPricePerItem,
    Math.max(1, Math.round(rawPrice)),
  )

  return {
    hoursRemaining,
    discountPercent: tier.discountPercent,
    ruleLabel: tier.label,
    originalPricePerItem,
    suggestedPricePerItem,
  }
}
