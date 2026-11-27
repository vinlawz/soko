import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createSeedOffers, createSeedReservations } from '../data/seed'
import { getOfferStatus, type Offer, type Reservation } from '../types'

const STORAGE_KEY = 'sokosafi-demo-v1'

export interface NewOfferInput {
  shopName: string
  itemName: string
  category: Offer['category']
  pickupArea: Offer['pickupArea']
  quantityAvailable: number
  originalPricePerItem: number
  finalPricePerItem: number
  sellByIso: string
}

export interface ReserveResult {
  ok: boolean
  error?: string
  reservationId?: string
}

interface SokoSafiState {
  offers: Offer[]
  reservations: Reservation[]
  addOffer: (input: NewOfferInput, now?: Date) => Offer
  reserveOffer: (offerId: string, quantity: number, customerName: string, now?: Date) => ReserveResult
  markCollected: (reservationId: string, now?: Date) => void
  cancelReservation: (reservationId: string) => void
  resetDemoData: (now?: Date) => void
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useSokoSafiStore = create<SokoSafiState>()(
  persist(
    (set, get) => ({
      offers: createSeedOffers(new Date()),
      reservations: createSeedReservations(new Date()),

      addOffer: (input, now = new Date()) => {
        const offer: Offer = {
          id: makeId('offer'),
          shopName: input.shopName.trim(),
          itemName: input.itemName.trim(),
          category: input.category,
          pickupArea: input.pickupArea,
          quantityPosted: input.quantityAvailable,
          quantityAvailable: input.quantityAvailable,
          originalPricePerItem: input.originalPricePerItem,
          finalPricePerItem: input.finalPricePerItem,
          sellByIso: input.sellByIso,
          createdAtIso: now.toISOString(),
        }
        set((state) => ({ offers: [offer, ...state.offers] }))
        return offer
      },

      reserveOffer: (offerId, quantity, customerName, now = new Date()) => {
        const offer = get().offers.find((o) => o.id === offerId)
        if (!offer) {
          return { ok: false, error: 'This offer no longer exists.' }
        }
        const status = getOfferStatus(offer, now)
        if (status === 'expired') {
          return { ok: false, error: 'Sorry, this offer has already expired.' }
        }
        if (status === 'sold-out') {
          return { ok: false, error: 'Sorry, this offer is sold out.' }
        }
        if (!Number.isInteger(quantity) || quantity <= 0) {
          return { ok: false, error: 'Please choose a quantity of at least 1.' }
        }
        if (quantity > offer.quantityAvailable) {
          return { ok: false, error: `Only ${offer.quantityAvailable} left. Please choose a smaller quantity.` }
        }

        const reservation: Reservation = {
          id: makeId('reservation'),
          offerId: offer.id,
          shopName: offer.shopName,
          itemName: offer.itemName,
          pickupArea: offer.pickupArea,
          sellByIso: offer.sellByIso,
          quantity,
          originalPricePerItem: offer.originalPricePerItem,
          discountedPricePerItem: offer.finalPricePerItem,
          customerName: customerName.trim() || 'Guest',
          status: 'reserved',
          reservedAtIso: now.toISOString(),
          collectedAtIso: null,
        }

        set((state) => ({
          offers: state.offers.map((o) =>
            o.id === offerId ? { ...o, quantityAvailable: o.quantityAvailable - quantity } : o,
          ),
          reservations: [reservation, ...state.reservations],
        }))

        return { ok: true, reservationId: reservation.id }
      },

      markCollected: (reservationId, now = new Date()) => {
        set((state) => ({
          reservations: state.reservations.map((r) =>
            r.id === reservationId && r.status === 'reserved'
              ? { ...r, status: 'collected', collectedAtIso: now.toISOString() }
              : r,
          ),
        }))
      },

      cancelReservation: (reservationId) => {
        const target = get().reservations.find((r) => r.id === reservationId)
        if (!target || target.status !== 'reserved') return

        set((state) => ({
          offers: state.offers.map((o) =>
            o.id === target.offerId
              ? { ...o, quantityAvailable: o.quantityAvailable + target.quantity }
              : o,
          ),
          reservations: state.reservations.filter((r) => r.id !== reservationId),
        }))
      },

      resetDemoData: (now = new Date()) => {
        set({
          offers: createSeedOffers(now),
          reservations: createSeedReservations(now),
        })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ offers: state.offers, reservations: state.reservations }),
    },
  ),
)
