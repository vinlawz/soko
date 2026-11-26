import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { formatKes, formatSellBy } from '../lib/format'
import { useSokoSafiStore } from '../lib/store'
import type { Offer } from '../types'

interface ReserveDialogProps {
  offer: Offer | null
  onClose: () => void
}

export function ReserveDialog({ offer, onClose }: ReserveDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const reserveOffer = useSokoSafiStore((s) => s.reserveOffer)

  const [quantity, setQuantity] = useState(1)
  const [customerName, setCustomerName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<{ quantity: number; shopName: string; pickupArea: string } | null>(
    null,
  )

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!offer) return
    const result = reserveOffer(offer.id, quantity, customerName)
    if (!result.ok) {
      setError(result.error ?? 'Something went wrong. Please try again.')
      return
    }
    setError(null)
    setConfirmed({ quantity, shopName: offer.shopName, pickupArea: offer.pickupArea })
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
              {formatKes(offer.finalPricePerItem)} each · Total: {formatKes(offer.finalPricePerItem * quantity)}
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
            <p>
              You've reserved <strong>{confirmed.quantity}</strong> item(s) from{' '}
              <strong>{confirmed.shopName}</strong>.
            </p>
            <p>
              Pickup area: <strong>{confirmed.pickupArea}</strong>. Please arrive before the sell-by time and
              mention your name to the shop.
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-ink-soft)' }}>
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
