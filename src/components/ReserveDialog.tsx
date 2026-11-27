import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { formatKes, formatSellBy, getPickupCode } from '../lib/format'
import { useSokoSafiStore } from '../lib/store'
import type { Offer } from '../types'

interface ReserveDialogProps {
  offer: Offer | null
  onClose: () => void
}

interface ConfirmationDetails {
  pickupCode: string
  quantity: number
  totalKes: number
  savingsKes: number
  shopName: string
  pickupArea: string
  sellByIso: string
}

export function ReserveDialog({ offer, onClose }: ReserveDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const reserveOffer = useSokoSafiStore((s) => s.reserveOffer)

  const [quantity, setQuantity] = useState(1)
  const [customerName, setCustomerName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<ConfirmationDetails | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (offer && !dialog.open) {
      setQuantity(1)
      setCustomerName('')
      setError(null)
      setConfirmed(null)
      dialog.showModal()
    } else if (!offer && dialog.open) {
      dialog.close()
    }
  }, [offer])

  const maxQuantity = offer ? Math.min(offer.quantityAvailable, 10) : 1
  const safeQuantity = Number.isFinite(quantity) && quantity > 0 ? quantity : 1

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!offer) return
    const result = reserveOffer(offer.id, quantity, customerName)
    if (!result.ok || !result.reservationId) {
      setError(result.error ?? 'Something went wrong. Please try again.')
      return
    }
    setError(null)
    setConfirmed({
      pickupCode: getPickupCode(result.reservationId),
      quantity,
      totalKes: offer.finalPricePerItem * quantity,
      savingsKes: (offer.originalPricePerItem - offer.finalPricePerItem) * quantity,
      shopName: offer.shopName,
      pickupArea: offer.pickupArea,
      sellByIso: offer.sellByIso,
    })
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={onClose}
      aria-labelledby="reserve-dialog-title"
    >
      <div className="modal__content">
        {!confirmed && offer && (
          <form onSubmit={handleSubmit}>
            <h3 id="reserve-dialog-title">Reserve {offer.itemName}</h3>
            <p style={{ color: 'var(--color-ink-soft)', fontSize: '0.9rem' }}>
              From {offer.shopName} · {offer.pickupArea} · Sell by {formatSellBy(offer.sellByIso)}
            </p>
            <p style={{ fontWeight: 700 }}>
              {formatKes(offer.finalPricePerItem)} each · Pay at pickup: {formatKes(offer.finalPricePerItem * safeQuantity)}
              {offer.originalPricePerItem > offer.finalPricePerItem && (
                <span className="discount-chip" style={{ marginLeft: 8 }}>
                  Save {formatKes((offer.originalPricePerItem - offer.finalPricePerItem) * safeQuantity)}
                </span>
              )}
            </p>

            <div className="field">
              <label htmlFor="reserve-quantity">Quantity ({offer.quantityAvailable} available)</label>
              <input
                id="reserve-quantity"
                type="number"
                className="input"
                min={1}
                max={maxQuantity}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="reserve-name">Your name (optional)</label>
              <input
                id="reserve-name"
                type="text"
                className="input"
                placeholder="e.g. Asha K."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <span className="hint">Used only to help the shop recognise you at pickup.</span>
            </div>

            <div className="callout callout--warning">
              <span aria-hidden="true">⚠️</span>
              <p style={{ margin: 0 }}>
                Reserving holds the item for pickup. It is <strong>not a payment</strong> and SokoSafi does not
                verify food safety — please inspect the food at pickup as you normally would.
              </p>
            </div>

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}

            <div className="modal__actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm reservation
              </button>
            </div>
          </form>
        )}

        {confirmed && (
          <div className="confirmation-panel">
            <h3>🎉 Reservation confirmed!</h3>
            <div className="pickup-code-box">
              <span className="pickup-code-box__label">Your pickup code</span>
              <strong className="pickup-code-box__value">{confirmed.pickupCode}</strong>
            </div>
            <p>
              You've reserved <strong>{confirmed.quantity}</strong> item(s) from{' '}
              <strong>{confirmed.shopName}</strong> ({confirmed.pickupArea}).
            </p>
            <p>
              Pay <strong>{formatKes(confirmed.totalKes)}</strong> at pickup before{' '}
              <strong>{formatSellBy(confirmed.sellByIso)}</strong>
              {confirmed.savingsKes > 0 ? ` (saving ${formatKes(confirmed.savingsKes)})` : ''}.
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-ink-soft)', marginBottom: 0 }}>
              Reminder: this is a reservation, not a payment, and food safety is not verified by SokoSafi.
            </p>
            <div className="modal__actions">
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
