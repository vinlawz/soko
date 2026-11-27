import { getOfferStatus, type Offer, type Reservation } from '../types'

export interface ImpactSummary {
  /** Total units reserved so far, collected or not. */
  itemsReserved: number
  /** Units confirmed collected by the shop — the only ones counted as "rescued". */
  itemsRescued: number
  /** Customer savings in KES, counted only for collected reservations. */
  totalSavingsKes: number
}

export interface BreakdownRow {
  label: string
  rescuedUnits: number
  reservedUnits: number
  availableUnits: number
}

export interface DashboardBreakdown {
  pendingUnits: number
  pendingReservations: number
  shopRevenueRecoveredKes: number
  rescueRatePercent: number
  byArea: BreakdownRow[]
  byCategory: BreakdownRow[]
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

function accumulateBreakdown(
  map: Map<string, BreakdownRow>,
  label: string,
  patch: Partial<Omit<BreakdownRow, 'label'>>,
) {
  const existing = map.get(label) ?? {
    label,
    rescuedUnits: 0,
    reservedUnits: 0,
    availableUnits: 0,
  }
  map.set(label, {
    label,
    rescuedUnits: existing.rescuedUnits + (patch.rescuedUnits ?? 0),
    reservedUnits: existing.reservedUnits + (patch.reservedUnits ?? 0),
    availableUnits: existing.availableUnits + (patch.availableUnits ?? 0),
  })
}

function sortBreakdownRows(map: Map<string, BreakdownRow>): BreakdownRow[] {
  return [...map.values()].sort(
    (a, b) =>
      b.rescuedUnits - a.rescuedUnits ||
      b.reservedUnits - a.reservedUnits ||
      b.availableUnits - a.availableUnits ||
      a.label.localeCompare(b.label),
  )
}

/**
 * Computes detailed breakdowns across Mombasa pickup areas and food categories,
 * plus shop revenue recovered from confirmed pickups.
 */
export function computeDashboardBreakdown(
  offers: Offer[],
  reservations: Reservation[],
  now: Date = new Date(),
): DashboardBreakdown {
  let pendingUnits = 0
  let pendingReservations = 0
  let shopRevenueRecoveredKes = 0

  const offerById = new Map(offers.map((offer) => [offer.id, offer]))
  const areaMap = new Map<string, BreakdownRow>()
  const categoryMap = new Map<string, BreakdownRow>()

  for (const offer of offers) {
    if (getOfferStatus(offer, now) === 'active') {
      accumulateBreakdown(areaMap, offer.pickupArea, { availableUnits: offer.quantityAvailable })
      accumulateBreakdown(categoryMap, offer.category, { availableUnits: offer.quantityAvailable })
    }
  }

  for (const r of reservations) {
    const isCollected = r.status === 'collected'
    if (isCollected) {
      shopRevenueRecoveredKes += r.discountedPricePerItem * r.quantity
    } else {
      pendingUnits += r.quantity
      pendingReservations += 1
    }

    const offerCategory = offerById.get(r.offerId)?.category ?? 'Other'
    const patch = isCollected ? { rescuedUnits: r.quantity } : { reservedUnits: r.quantity }
    accumulateBreakdown(areaMap, r.pickupArea, patch)
    accumulateBreakdown(categoryMap, offerCategory, patch)
  }

  const totalReserved = reservations.reduce((sum, r) => sum + r.quantity, 0)
  const totalRescued = reservations.reduce(
    (sum, r) => sum + (r.status === 'collected' ? r.quantity : 0),
    0,
  )

  return {
    pendingUnits,
    pendingReservations,
    shopRevenueRecoveredKes,
    rescueRatePercent: totalReserved > 0 ? Math.round((totalRescued / totalReserved) * 100) : 0,
    byArea: sortBreakdownRows(areaMap),
    byCategory: sortBreakdownRows(categoryMap),
  }
}
