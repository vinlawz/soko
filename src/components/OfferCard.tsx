import { formatKes, formatSellBy, formatTimeRemaining } from '../lib/format'
import { getOfferStatus, type Offer } from '../types'
import { OfferStatusBadge, UrgentBadge } from './Badge'

interface OfferCardProps {
  offer: Offer
  now: Date
  onReserve: (offer: Offer) => void
}

export function OfferCard({ offer, now, onReserve }: OfferCardProps) {
  const status = getOfferStatus(offer, now)
  const isActive = status === 'active'
  const hoursRemaining = (new Date(offer.sellByIso).getTime() - now.getTime()) / (1000 * 60 * 60)
  const isUrgent = isActive && hoursRemaining <= 2
  const discountPercent = Math.round(
    (1 - offer.finalPricePerItem / offer.originalPricePerItem) * 100,
  )

  return (
    <article className={`offer-card${isActive ? '' : ' offer-card--inactive'}`}>
      <div className="offer-card__top">
        <div>
          <div className="offer-card__category">{offer.category}</div>
          <h3>{offer.itemName}</h3>
        </div>
        <OfferStatusBadge status={status} />
      </div>

      <div className="offer-card__shop">
        <span aria-hidden="true">🏪</span> {offer.shopName} · 📍 {offer.pickupArea}
      </div>

      <div className="offer-card__prices">
        <span className="price-original">{formatKes(offer.originalPricePerItem)}</span>
        <span className="price-suggested">{formatKes(offer.finalPricePerItem)}</span>
        <span className="discount-chip">{discountPercent}% off</span>
      </div>

      <div className="offer-card__meta">
        <span>⏰ {isActive ? formatTimeRemaining(offer.sellByIso, now) : formatSellBy(offer.sellByIso)}</span>
        <span>📦 {offer.quantityAvailable} left</span>
        {isUrgent && <UrgentBadge>Going fast!</UrgentBadge>}
      </div>

      <div className="offer-card__footer">
        <span className="offer-card__qty">Sell by {formatSellBy(offer.sellByIso)}</span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!isActive}
          onClick={() => onReserve(offer)}
        >
          Reserve
        </button>
      </div>
    </article>
  )
}
