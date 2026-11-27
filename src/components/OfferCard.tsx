import { formatKes, formatSellBy, formatTimeRemaining, getCategoryIcon } from '../lib/format'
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
  const savingsKes = offer.originalPricePerItem - offer.finalPricePerItem

  return (
    <article className={`offer-card${isActive ? '' : ' offer-card--inactive'}`}>
      <div className="offer-card__top">
        <div>
          <div className="offer-card__category">
            <span aria-hidden="true">{getCategoryIcon(offer.category)}</span> {offer.category}
          </div>
          <h3>{offer.itemName}</h3>
        </div>
        <OfferStatusBadge status={status} />
      </div>

      <div className="offer-card__shop">
        <span aria-hidden="true">🏪</span> {offer.shopName} · <span aria-hidden="true">📍</span> {offer.pickupArea}
      </div>

      <div className="offer-card__prices">
        <span className="price-original">{formatKes(offer.originalPricePerItem)}</span>
        <span className="price-suggested">{formatKes(offer.finalPricePerItem)}</span>
        {discountPercent > 0 && <span className="discount-chip">{discountPercent}% off</span>}
        {savingsKes > 0 && <span className="offer-card__save">Save {formatKes(savingsKes)}</span>}
      </div>

      <div className="offer-card__meta">
        <span>⏰ {isActive ? formatTimeRemaining(offer.sellByIso, now) : formatSellBy(offer.sellByIso)}</span>
        <span>
          📦 {offer.quantityAvailable} of {offer.quantityPosted} left
        </span>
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
          {isActive ? 'Reserve' : status === 'sold-out' ? 'Sold out' : 'Expired'}
        </button>
      </div>
    </article>
  )
}
