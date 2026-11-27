import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { OfferCard } from '../components/OfferCard'
import { ReserveDialog } from '../components/ReserveDialog'
import { formatKes, formatSellBy, getPickupCode } from '../lib/format'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'
import { CATEGORIES, PICKUP_AREAS, getOfferStatus, type Offer } from '../types'

const ALL = 'all' as const

export function CustomerPage() {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const reservations = useSokoSafiStore((s) => s.reservations)
  const cancelReservation = useSokoSafiStore((s) => s.cancelReservation)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>(ALL)
  const [area, setArea] = useState<string>(ALL)
  const [availableOnly, setAvailableOnly] = useState(false)
  const [reservingOffer, setReservingOffer] = useState<Offer | null>(null)

  const pendingReservations = useMemo(
    () => reservations.filter((r) => r.status === 'reserved'),
    [reservations],
  )

  const filteredOffers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return offers
      .filter((o) => category === ALL || o.category === category)
      .filter((o) => area === ALL || o.pickupArea === area)
      .filter((o) => !availableOnly || getOfferStatus(o, now) === 'active')
      .filter(
        (o) =>
          !normalizedQuery ||
          o.itemName.toLowerCase().includes(normalizedQuery) ||
          o.shopName.toLowerCase().includes(normalizedQuery),
      )
      .sort((a, b) => {
        // Active offers first, then by soonest sell-by time.
        const statusA = getOfferStatus(a, now)
        const statusB = getOfferStatus(b, now)
        if (statusA === 'active' && statusB !== 'active') return -1
        if (statusA !== 'active' && statusB === 'active') return 1
        return new Date(a.sellByIso).getTime() - new Date(b.sellByIso).getTime()
      })
  }, [offers, query, category, area, availableOnly, now])

  const activeMatchingCount = filteredOffers.filter((o) => getOfferStatus(o, now) === 'active').length
  const hasFilters = query.trim() !== '' || category !== ALL || area !== ALL || availableOnly

  return (
    <div className="container section">
      <div className="section-heading">
        <h1>Browse surplus offers</h1>
        <p>Affordable, good food from Mombasa shops before it expires. Reserve what you need — first come, first served.</p>
      </div>

      {pendingReservations.length > 0 && (
        <section className="pickup-passes" aria-label="Your active pickup passes">
          <div className="pickup-passes__header">
            <div>
              <h2>Your active pickup passes ({pendingReservations.length})</h2>
              <p>Show your pickup code at the shop and pay in person before the sell-by time.</p>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">
              Confirm pickup in Shop Portal →
            </Link>
          </div>
          <div className="pickup-passes__grid">
            {pendingReservations.map((r) => (
              <div key={r.id} className="pickup-pass-card">
                <div className="pickup-pass-card__top">
                  <span className="pickup-code-pill">{getPickupCode(r.id)}</span>
                  <span className="badge badge--reserved">Awaiting pickup</span>
                </div>
                <strong>{r.itemName}</strong>
                <div className="pickup-pass-card__meta">
                  <span>
                    🏪 {r.shopName} · 📍 {r.pickupArea}
                  </span>
                  <span>
                    Qty {r.quantity} · Pay {formatKes(r.discountedPricePerItem * r.quantity)} · By{' '}
                    {formatSellBy(r.sellByIso)}
                  </span>
                </div>
                <div className="pickup-pass-card__actions">
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-faint)' }}>
                    Name: {r.customerName}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => cancelReservation(r.id)}
                  >
                    Cancel reservation
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="filter-bar">
        <div className="field field--grow">
          <label htmlFor="filter-search">Search item or shop</label>
          <input
            id="filter-search"
            type="search"
            className="input"
            placeholder="e.g. Pilau, Mandazi, Nyali..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value={ALL}>All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="filter-area">Pickup area</label>
          <select id="filter-area" className="input" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value={ALL}>All areas</option>
            {PICKUP_AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <label className="checkbox-toggle">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          <span>Available only</span>
        </label>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setQuery('')
              setCategory(ALL)
              setArea(ALL)
              setAvailableOnly(false)
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      <p className="results-summary">
        Showing <strong>{filteredOffers.length}</strong> offer{filteredOffers.length === 1 ? '' : 's'} (
        <strong>{activeMatchingCount}</strong> available right now)
      </p>

      {filteredOffers.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No offers match these filters"
          description="Try clearing your search or choosing a different category or pickup area."
        />
      ) : (
        <div className="offer-grid">
          {filteredOffers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} now={now} onReserve={setReservingOffer} />
          ))}
        </div>
      )}

      <ReserveDialog offer={reservingOffer} onClose={() => setReservingOffer(null)} />
    </div>
  )
}
