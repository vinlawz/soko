import type { Reservation } from '../types'

export interface ImpactSummary {
  /** Total units reserved so far, collected or not. */
  itemsReserved: number
  /** Units confirmed collected by the shop — the only ones counted as "rescued". */
  itemsRescued: number
  /** Customer savings in KES, counted only for collected reservations. */
  totalSavingsKes: number
}

/**
 * Computes demo impact figures from the current reservations.
 * Savings and "rescued" counts only include reservations the shop has
 * marked as collected — a reservation alone is not a confirmed rescue.
 */
export function computeImpact(reservations: Reservation[]): ImpactSummary {
  let itemsReserved = 0
  let itemsRescued = 0
  let totalSavingsKes = 0

  for (const reservation of reservations) {
    itemsReserved += reservation.quantity
    if (reservation.status === 'collected') {
      itemsRescued += reservation.quantity
      const savingsPerItem = reservation.originalPricePerItem - reservation.discountedPricePerItem
      totalSavingsKes += savingsPerItem * reservation.quantity
    }
  }

  return { itemsReserved, itemsRescued, totalSavingsKes }
}
