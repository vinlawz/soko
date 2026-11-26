import { useMemo, useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { OfferCard } from '../components/OfferCard'
import { ReserveDialog } from '../components/ReserveDialog'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'
import { CATEGORIES, PICKUP_AREAS, getOfferStatus, type Offer } from '../types'

const ALL = 'all' as const

export function CustomerPage() {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const [category, setCategory] = useState<string>(ALL)
  const [area, setArea] = useState<string>(ALL)
  const [reservingOffer, setReservingOffer] = useState<Offer | null>(null)

  const filteredOffers = useMemo(() => {
    return offers
      .filter((o) => category === ALL || o.category === category)
      .filter((o) => area === ALL || o.pickupArea === area)
      .sort((a, b) => {
        // Active offers first, then by soonest sell-by time.
        const statusA = getOfferStatus(a, now)
        const statusB = getOfferStatus(b, now)
        if (statusA === 'active' && statusB !== 'active') return -1
        if (statusA !== 'active' && statusB === 'active') return 1
        return new Date(a.sellByIso).getTime() - new Date(b.sellByIso).getTime()
      })
  }, [offers, category, area, now])

  return (
    <div className="container section">
      <div className="section-heading">
        <h1>Browse surplus offers</h1>
        <p>Affordable, good food from Mombasa shops before it expires. Reserve what you need — first come, first served.</p>
      </div>

      <div className="filter-bar">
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
        {(category !== ALL || area !== ALL) && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setCategory(ALL)
              setArea(ALL)
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {filteredOffers.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No offers match these filters"
          description="Try a different category or pickup area, or check back later for new surplus offers."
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
