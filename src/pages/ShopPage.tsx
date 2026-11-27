import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ReservationStatusBadge, OfferStatusBadge } from '../components/Badge'
import { EmptyState } from '../components/EmptyState'
import { formatKes, formatSellBy, getPickupCode, toDatetimeLocalValue } from '../lib/format'
import { suggestPrice } from '../lib/pricing'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'
import { isDraftValid, validateOfferDraft, type OfferDraft, type OfferFieldErrors } from '../lib/validation'
import { CATEGORIES, PICKUP_AREAS, getOfferStatus } from '../types'

const SELL_BY_PRESETS = [
  { label: '+1h (50% off)', hours: 1 },
  { label: '+3h (40% off)', hours: 3 },
  { label: '+8h (30% off)', hours: 8 },
  { label: '+18h (20% off)', hours: 18 },
] as const

function initialDraft(now: Date): OfferDraft {
  const defaultSellBy = new Date(now.getTime() + 4 * 60 * 60 * 1000)
  return {
    shopName: '',
    itemName: '',
    category: '',
    pickupArea: '',
    quantityAvailable: '',
    originalPricePerItem: '',
    finalPricePerItem: '',
    sellByLocal: toDatetimeLocalValue(defaultSellBy),
  }
}

export function ShopPage() {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const reservations = useSokoSafiStore((s) => s.reservations)
  const addOffer = useSokoSafiStore((s) => s.addOffer)
  const markCollected = useSokoSafiStore((s) => s.markCollected)
  const cancelReservation = useSokoSafiStore((s) => s.cancelReservation)

  const [draft, setDraft] = useState<OfferDraft>(() => initialDraft(now))
  const [finalPriceTouched, setFinalPriceTouched] = useState(false)
  const [errors, setErrors] = useState<OfferFieldErrors>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const originalPriceNumber = Number(draft.originalPricePerItem)
  const sellByDate = useMemo(
    () => (draft.sellByLocal ? new Date(draft.sellByLocal) : null),
    [draft.sellByLocal],
  )
  const suggestion = useMemo(() => {
    if (!Number.isFinite(originalPriceNumber) || originalPriceNumber <= 0 || !sellByDate || Number.isNaN(sellByDate.getTime())) {
      return null
    }
    return suggestPrice(originalPriceNumber, now, sellByDate)
  }, [originalPriceNumber, sellByDate, now])

  function updateDraft(patch: Partial<OfferDraft>) {
    setDraft((prev) => ({ ...prev, ...patch }))
  }

  // Keep the final price in sync with the suggestion until the shop manually edits it.
  function handlePriceOrDateChange(patch: Partial<OfferDraft>) {
    const originalForCalc = 'originalPricePerItem' in patch ? Number(patch.originalPricePerItem) : originalPriceNumber
    const sellByForCalc = 'sellByLocal' in patch && patch.sellByLocal ? new Date(patch.sellByLocal) : sellByDate
    const canSuggest =
      !finalPriceTouched &&
      Number.isFinite(originalForCalc) &&
      originalForCalc > 0 &&
      sellByForCalc &&
      !Number.isNaN(sellByForCalc.getTime())

    if (canSuggest) {
      const nextSuggestion = suggestPrice(originalForCalc, now, sellByForCalc as Date)
      setDraft((prev) => ({ ...prev, ...patch, finalPricePerItem: String(nextSuggestion.suggestedPricePerItem) }))
    } else {
      updateDraft(patch)
    }
  }

  function applySellByPreset(hours: number) {
    const presetDate = new Date(now.getTime() + hours * 60 * 60 * 1000)
    handlePriceOrDateChange({ sellByLocal: toDatetimeLocalValue(presetDate) })
  }

  function fillSampleOffer() {
    const sampleSellBy = new Date(now.getTime() + 3 * 60 * 60 * 1000)
    const sampleSuggestion = suggestPrice(120, now, sampleSellBy)
    setFinalPriceTouched(false)
    setErrors({})
    setSuccessMessage(null)
    setDraft({
      shopName: 'Bamburi Bake House',
      itemName: 'Whole Wheat Loaf',
      category: 'Bakery',
      pickupArea: 'Bamburi',
      quantityAvailable: '10',
      originalPricePerItem: '120',
      finalPricePerItem: String(sampleSuggestion.suggestedPricePerItem),
      sellByLocal: toDatetimeLocalValue(sampleSellBy),
    })
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const validationErrors = validateOfferDraft(draft, now)
    setErrors(validationErrors)
    if (!isDraftValid(validationErrors)) {
      setSuccessMessage(null)
      return
    }

    const sellByIso = new Date(draft.sellByLocal).toISOString()
    addOffer({
      shopName: draft.shopName.trim(),
      itemName: draft.itemName.trim(),
      category: draft.category as (typeof CATEGORIES)[number],
      pickupArea: draft.pickupArea as (typeof PICKUP_AREAS)[number],
      quantityAvailable: Number(draft.quantityAvailable),
      originalPricePerItem: Number(draft.originalPricePerItem),
      finalPricePerItem: Number(draft.finalPricePerItem),
      sellByIso,
    })

    setSuccessMessage(`"${draft.itemName.trim()}" was published. Customers can now find it in Browse Offers.`)
    setDraft(initialDraft(now))
    setFinalPriceTouched(false)
    setErrors({})
  }

  const sortedOffers = [...offers].sort(
    (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime(),
  )
  const sortedReservations = [...reservations].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'reserved' ? -1 : 1
    return new Date(b.reservedAtIso).getTime() - new Date(a.reservedAtIso).getTime()
  })
  const pendingCount = reservations.filter((r) => r.status === 'reserved').length

  return (
    <div className="container section">
      <div className="section-heading">
        <h1>Shop Portal</h1>
        <p>Post surplus food, review a transparent price suggestion, and confirm pickups.</p>
      </div>

      <div className="callout callout--info" style={{ marginBottom: 24 }}>
        <span aria-hidden="true">ℹ️</span>
        <p style={{ margin: 0 }}>
          This prototype has no shop login, so this portal shows every offer and reservation in the demo
          marketplace, as if you were operating all of them.
        </p>
      </div>

      <section className="panel" style={{ marginBottom: 32 }}>
        <div className="panel__header-row">
          <h2>Post a surplus offer</h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={fillSampleOffer}>
            Fill sample offer
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="shopName">Shop name</label>
              <input
                id="shopName"
                className="input"
                placeholder="e.g. Bamburi Bake House"
                value={draft.shopName}
                aria-invalid={Boolean(errors.shopName)}
                onChange={(e) => updateDraft({ shopName: e.target.value })}
              />
              {errors.shopName && <span className="field-error">{errors.shopName}</span>}
            </div>

            <div className="field">
              <label htmlFor="itemName">Food item name</label>
              <input
                id="itemName"
                className="input"
                placeholder="e.g. Whole Wheat Loaf"
                value={draft.itemName}
                aria-invalid={Boolean(errors.itemName)}
                onChange={(e) => updateDraft({ itemName: e.target.value })}
              />
              {errors.itemName && <span className="field-error">{errors.itemName}</span>}
            </div>

            <div className="field">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                className="input"
                value={draft.category}
                aria-invalid={Boolean(errors.category)}
                onChange={(e) => updateDraft({ category: e.target.value as OfferDraft['category'] })}
              >
                <option value="">Choose a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.category && <span className="field-error">{errors.category}</span>}
            </div>

            <div className="field">
              <label htmlFor="pickupArea">Pickup area</label>
              <select
                id="pickupArea"
                className="input"
                value={draft.pickupArea}
                aria-invalid={Boolean(errors.pickupArea)}
                onChange={(e) => updateDraft({ pickupArea: e.target.value as OfferDraft['pickupArea'] })}
              >
                <option value="">Choose a pickup area</option>
                {PICKUP_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              {errors.pickupArea && <span className="field-error">{errors.pickupArea}</span>}
            </div>

            <div className="field">
              <label htmlFor="quantityAvailable">Quantity available</label>
              <input
                id="quantityAvailable"
                className="input"
                type="number"
                min={1}
                placeholder="e.g. 10"
                value={draft.quantityAvailable}
                aria-invalid={Boolean(errors.quantityAvailable)}
                onChange={(e) => updateDraft({ quantityAvailable: e.target.value })}
              />
              {errors.quantityAvailable && <span className="field-error">{errors.quantityAvailable}</span>}
            </div>

            <div className="field">
              <label htmlFor="sellByLocal">Sell-by date and time</label>
              <input
                id="sellByLocal"
                className="input"
                type="datetime-local"
                value={draft.sellByLocal}
                aria-invalid={Boolean(errors.sellByLocal)}
                onChange={(e) => handlePriceOrDateChange({ sellByLocal: e.target.value })}
              />
              <div className="preset-chips" aria-label="Quick sell-by presets">
                {SELL_BY_PRESETS.map((preset) => (
                  <button
                    key={preset.hours}
                    type="button"
                    className="preset-chip"
                    onClick={() => applySellByPreset(preset.hours)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              {errors.sellByLocal && <span className="field-error">{errors.sellByLocal}</span>}
            </div>

            <div className="field">
              <label htmlFor="originalPricePerItem">Original price per item (KES)</label>
              <input
                id="originalPricePerItem"
                className="input"
                type="number"
                min={1}
                placeholder="e.g. 120"
                value={draft.originalPricePerItem}
                aria-invalid={Boolean(errors.originalPricePerItem)}
                onChange={(e) => handlePriceOrDateChange({ originalPricePerItem: e.target.value })}
              />
              {errors.originalPricePerItem && <span className="field-error">{errors.originalPricePerItem}</span>}
            </div>

            <div className="field">
              <label htmlFor="finalPricePerItem">Final price per item (KES)</label>
              <input
                id="finalPricePerItem"
                className="input"
                type="number"
                min={1}
                value={draft.finalPricePerItem}
                aria-invalid={Boolean(errors.finalPricePerItem)}
                onChange={(e) => {
                  setFinalPriceTouched(true)
                  updateDraft({ finalPricePerItem: e.target.value })
                }}
              />
              {errors.finalPricePerItem && <span className="field-error">{errors.finalPricePerItem}</span>}
            </div>
          </div>

          {suggestion && (
            <div className="pricing-panel">
              <div className="pricing-panel__title">Rule-based price suggestion (not AI)</div>
              <div className="pricing-panel__rule">
                {suggestion.ruleLabel} → suggested {suggestion.discountPercent}% off the original price.
              </div>
              <div className="pricing-panel__prices">
                <span className="price-original">{formatKes(suggestion.originalPricePerItem)}</span>
                <span className="price-suggested">{formatKes(suggestion.suggestedPricePerItem)}</span>
                {!finalPriceTouched && <span className="discount-chip">Applied to final price below</span>}
              </div>
              {finalPriceTouched && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    setFinalPriceTouched(false)
                    setDraft((prev) => ({ ...prev, finalPricePerItem: String(suggestion.suggestedPricePerItem) }))
                  }}
                >
                  Use suggested price again
                </button>
              )}
            </div>
          )}

          {successMessage && (
            <div className="callout callout--success" role="status" style={{ marginBottom: 16 }}>
              <span aria-hidden="true">✅</span>
              <p style={{ margin: 0 }}>{successMessage}</p>
            </div>
          )}

          <button type="submit" className="btn btn-primary">
            Publish offer
          </button>
        </form>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2>
          Reservations{' '}
          {pendingCount > 0 && (
            <span className="badge badge--reserved" style={{ verticalAlign: 'middle', marginLeft: 8 }}>
              {pendingCount} awaiting pickup
            </span>
          )}
        </h2>
        {sortedReservations.length === 0 ? (
          <EmptyState
            title="No reservations yet"
            description="When customers reserve an offer, it will show up here so you can confirm pickup."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pickup code</th>
                  <th>Item</th>
                  <th>Shop</th>
                  <th>Customer</th>
                  <th>Qty</th>
                  <th>Due at pickup</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedReservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td>
                      <span className="pickup-code-pill">{getPickupCode(reservation.id)}</span>
                    </td>
                    <td>{reservation.itemName}</td>
                    <td>{reservation.shopName}</td>
                    <td>{reservation.customerName}</td>
                    <td>{reservation.quantity}</td>
                    <td>
                      <strong>{formatKes(reservation.discountedPricePerItem * reservation.quantity)}</strong>
                    </td>
                    <td>
                      <ReservationStatusBadge status={reservation.status} />
                    </td>
                    <td>
                      {reservation.status === 'reserved' && (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => markCollected(reservation.id)}
                          >
                            Mark collected
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => cancelReservation(reservation.id)}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2>All offers ({sortedOffers.length})</h2>
        {sortedOffers.length === 0 ? (
          <EmptyState title="No offers yet" description="Post your first surplus offer above." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Shop</th>
                  <th>Area</th>
                  <th>Price</th>
                  <th>Left / posted</th>
                  <th>Sell by</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedOffers.map((offer) => (
                  <tr key={offer.id}>
                    <td>{offer.itemName}</td>
                    <td>{offer.shopName}</td>
                    <td>{offer.pickupArea}</td>
                    <td>
                      {formatKes(offer.finalPricePerItem)}{' '}
                      <span style={{ color: 'var(--color-ink-faint)', textDecoration: 'line-through' }}>
                        {formatKes(offer.originalPricePerItem)}
                      </span>
                    </td>
                    <td>
                      {offer.quantityAvailable} / {offer.quantityPosted}
                    </td>
                    <td>{formatSellBy(offer.sellByIso)}</td>
                    <td>
                      <OfferStatusBadge status={getOfferStatus(offer, now)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
