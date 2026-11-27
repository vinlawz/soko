import { describe, expect, it } from 'vitest'
import { computeDashboardBreakdown, computeImpact } from '../lib/impact'
import type { Offer, Reservation } from '../types'

function makeReservation(overrides: Partial<Reservation>): Reservation {
  return {
    id: 'r1',
    offerId: 'o1',
    shopName: 'Tudor Bites Bakery',
    itemName: 'Mandazi',
    pickupArea: 'Tudor',
    sellByIso: '2024-06-01T18:00:00.000Z',
    quantity: 2,
    originalPricePerItem: 150,
    discountedPricePerItem: 100,
    customerName: 'Guest',
    status: 'reserved',
    reservedAtIso: '2024-06-01T10:00:00.000Z',
    collectedAtIso: null,
    ...overrides,
  }
}

describe('computeImpact', () => {
  it('returns zeros for no reservations', () => {
    expect(computeImpact([])).toEqual({ itemsReserved: 0, itemsRescued: 0, totalSavingsKes: 0 })
  })

  it('counts reserved items regardless of collection status', () => {
    const reservations = [makeReservation({ quantity: 3, status: 'reserved' }), makeReservation({ quantity: 2, status: 'collected', collectedAtIso: '2024-06-01T11:00:00.000Z' })]
    const impact = computeImpact(reservations)
    expect(impact.itemsReserved).toBe(5)
  })

  it('only counts rescued items and savings for collected reservations', () => {
    const reservations = [
      makeReservation({ quantity: 3, status: 'reserved' }),
      makeReservation({
        quantity: 2,
        status: 'collected',
        collectedAtIso: '2024-06-01T11:00:00.000Z',
        originalPricePerItem: 150,
        discountedPricePerItem: 100,
      }),
    ]
    const impact = computeImpact(reservations)
    expect(impact.itemsRescued).toBe(2)
    expect(impact.totalSavingsKes).toBe(100) // (150 - 100) * 2
  })

  it('does not count a reservation as rescued before collection is confirmed', () => {
    const reservations = [makeReservation({ status: 'reserved', quantity: 5 })]
    const impact = computeImpact(reservations)
    expect(impact.itemsRescued).toBe(0)
    expect(impact.totalSavingsKes).toBe(0)
  })

  it('sums savings across multiple collected reservations', () => {
    const reservations = [
      makeReservation({ quantity: 1, status: 'collected', originalPricePerItem: 100, discountedPricePerItem: 60 }),
      makeReservation({ quantity: 4, status: 'collected', originalPricePerItem: 200, discountedPricePerItem: 140 }),
    ]
    const impact = computeImpact(reservations)
    expect(impact.totalSavingsKes).toBe(40 + 240)
  })
})

describe('computeDashboardBreakdown', () => {
  it('computes recovered shop revenue, rescue rate, and area/category totals', () => {
    const now = new Date('2024-06-01T12:00:00.000Z')
    const offers: Offer[] = [
      {
        id: 'o1',
        shopName: 'Tudor Bites Bakery',
        itemName: 'Mandazi',
        category: 'Bakery',
        pickupArea: 'Tudor',
        quantityAvailable: 4,
        quantityPosted: 6,
        originalPricePerItem: 150,
        finalPricePerItem: 100,
        sellByIso: '2024-06-01T18:00:00.000Z',
        createdAtIso: '2024-06-01T08:00:00.000Z',
      },
    ]
    const reservations = [
      makeReservation({
        id: 'r1',
        offerId: 'o1',
        quantity: 2,
        status: 'collected',
        discountedPricePerItem: 100,
        collectedAtIso: '2024-06-01T11:00:00.000Z',
      }),
      makeReservation({
        id: 'r2',
        offerId: 'o1',
        quantity: 2,
        status: 'reserved',
        discountedPricePerItem: 100,
      }),
    ]

    const breakdown = computeDashboardBreakdown(offers, reservations, now)
    expect(breakdown.shopRevenueRecoveredKes).toBe(200)
    expect(breakdown.pendingUnits).toBe(2)
    expect(breakdown.pendingReservations).toBe(1)
    expect(breakdown.rescueRatePercent).toBe(50)
    expect(breakdown.byArea[0]).toEqual({
      label: 'Tudor',
      rescuedUnits: 2,
      reservedUnits: 2,
      availableUnits: 4,
    })
    expect(breakdown.byCategory[0]).toEqual({
      label: 'Bakery',
      rescuedUnits: 2,
      reservedUnits: 2,
      availableUnits: 4,
    })
  })
})
