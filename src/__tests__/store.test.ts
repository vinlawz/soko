// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { useSokoSafiStore, type NewOfferInput } from '../lib/store'

const BASE_NOW = new Date('2024-06-01T12:00:00.000Z')

function freshOfferInput(overrides: Partial<NewOfferInput> = {}): NewOfferInput {
  return {
    shopName: 'Test Shop',
    itemName: 'Test Item',
    category: 'Bakery',
    pickupArea: 'Nyali',
    quantityAvailable: 5,
    originalPricePerItem: 100,
    finalPricePerItem: 80,
    sellByIso: new Date(BASE_NOW.getTime() + 4 * 60 * 60 * 1000).toISOString(),
    ...overrides,
  }
}

describe('useSokoSafiStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useSokoSafiStore.getState().resetDemoData(BASE_NOW)
  })

  it('decreases quantityAvailable immediately after a reservation', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput(), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 2, 'Asha', BASE_NOW)

    expect(result.ok).toBe(true)
    const updatedOffer = useSokoSafiStore.getState().offers.find((o) => o.id === offer.id)
    expect(updatedOffer?.quantityAvailable).toBe(3)
  })

  it('rejects a reservation larger than the available quantity', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput({ quantityAvailable: 2 }), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 5, 'Asha', BASE_NOW)

    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/only/i)
    const unchangedOffer = useSokoSafiStore.getState().offers.find((o) => o.id === offer.id)
    expect(unchangedOffer?.quantityAvailable).toBe(2)
  })

  it('rejects a reservation for a sold-out offer', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput({ quantityAvailable: 1 }), BASE_NOW)
    useSokoSafiStore.getState().reserveOffer(offer.id, 1, 'First customer', BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 1, 'Second customer', BASE_NOW)

    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/sold out/i)
  })

  it('rejects a reservation for an expired offer', () => {
    const expiredSellBy = new Date(BASE_NOW.getTime() - 60 * 60 * 1000).toISOString()
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput({ sellByIso: expiredSellBy }), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 1, 'Asha', BASE_NOW)

    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/expired/i)
  })

  it('rejects a reservation of zero or negative quantity', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput(), BASE_NOW)
    expect(useSokoSafiStore.getState().reserveOffer(offer.id, 0, 'Asha', BASE_NOW).ok).toBe(false)
    expect(useSokoSafiStore.getState().reserveOffer(offer.id, -1, 'Asha', BASE_NOW).ok).toBe(false)
  })

  it('does not count a fresh reservation as collected', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput(), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 1, 'Asha', BASE_NOW)
    const reservation = useSokoSafiStore.getState().reservations.find((r) => r.id === result.reservationId)
    expect(reservation?.status).toBe('reserved')
    expect(reservation?.collectedAtIso).toBeNull()
  })

  it('marks a reservation collected and stamps the collection time', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput(), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 1, 'Asha', BASE_NOW)
    const laterNow = new Date(BASE_NOW.getTime() + 60 * 60 * 1000)

    useSokoSafiStore.getState().markCollected(result.reservationId!, laterNow)

    const reservation = useSokoSafiStore.getState().reservations.find((r) => r.id === result.reservationId)
    expect(reservation?.status).toBe('collected')
    expect(reservation?.collectedAtIso).toBe(laterNow.toISOString())
  })

  it('restores offer quantity when a pending reservation is cancelled', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput({ quantityAvailable: 5 }), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 3, 'Asha', BASE_NOW)
    expect(useSokoSafiStore.getState().offers.find((o) => o.id === offer.id)?.quantityAvailable).toBe(2)

    useSokoSafiStore.getState().cancelReservation(result.reservationId!)

    expect(useSokoSafiStore.getState().offers.find((o) => o.id === offer.id)?.quantityAvailable).toBe(5)
    expect(useSokoSafiStore.getState().reservations.find((r) => r.id === result.reservationId)).toBeUndefined()
  })

  it('does not cancel an already collected reservation', () => {
    const offer = useSokoSafiStore.getState().addOffer(freshOfferInput({ quantityAvailable: 5 }), BASE_NOW)
    const result = useSokoSafiStore.getState().reserveOffer(offer.id, 2, 'Asha', BASE_NOW)
    useSokoSafiStore.getState().markCollected(result.reservationId!, BASE_NOW)

    useSokoSafiStore.getState().cancelReservation(result.reservationId!)

    expect(useSokoSafiStore.getState().offers.find((o) => o.id === offer.id)?.quantityAvailable).toBe(3)
    expect(useSokoSafiStore.getState().reservations.find((r) => r.id === result.reservationId)?.status).toBe('collected')
  })

  it('resetDemoData restores the seeded offers and reservations', () => {
    useSokoSafiStore.getState().addOffer(freshOfferInput(), BASE_NOW)
    expect(useSokoSafiStore.getState().offers.length).toBeGreaterThan(7)

    useSokoSafiStore.getState().resetDemoData(BASE_NOW)
    expect(useSokoSafiStore.getState().offers.length).toBe(7)
    expect(useSokoSafiStore.getState().reservations.length).toBe(2)
  })
})
