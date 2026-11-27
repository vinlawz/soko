import { Link } from 'react-router-dom'
import { formatKes } from '../lib/format'
import { computeImpact } from '../lib/impact'
import { DISCOUNT_TIERS } from '../lib/pricing'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'
import { getOfferStatus } from '../types'

const EXAMPLE_BASE_PRICE_KES = 200

export function LandingPage() {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const reservations = useSokoSafiStore((s) => s.reservations)

  const activeOffers = offers.filter((o) => getOfferStatus(o, now) === 'active')
  const activeOfferCount = activeOffers.length
  const availableUnits = activeOffers.reduce((sum, o) => sum + o.quantityAvailable, 0)
  const impact = computeImpact(reservations)

  return (
    <div>
      <section className="hero">
        <div className="hero__inner">
          <span className="hero__eyebrow">GDG Pwani Builders Challenge · Sustainability</span>
          <h1>Good food at risk of going to waste, turned into affordable meals.</h1>
          <p>
            SokoSafi connects small Mombasa food shops with leftover stock to customers looking for a fair deal
            before closing time — cutting food waste while putting cash back in both pockets.
          </p>
          <div className="hero__actions">
            <Link to="/browse" className="btn btn-primary">
              Browse offers {activeOfferCount > 0 ? `(${activeOfferCount} available)` : ''}
            </Link>
            <Link to="/shop" className="btn btn-outline">
              I run a food shop
            </Link>
            <Link to="/impact" className="btn btn-ghost-light">
              Impact dashboard →
            </Link>
          </div>
        </div>

        <div className="hero__stats" aria-label="Live demo snapshot">
          <div className="hero-stat">
            <span className="hero-stat__value">{activeOfferCount}</span>
            <span className="hero-stat__label">Active offers now</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat__value">{availableUnits}</span>
            <span className="hero-stat__label">Units ready to rescue</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat__value">{impact.itemsRescued}</span>
            <span className="hero-stat__label">Items rescued</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat__value">{formatKes(impact.totalSavingsKes)}</span>
            <span className="hero-stat__label">Customer savings</span>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <h2>How SokoSafi works</h2>
          <p>
            A low-friction surplus marketplace built for Mombasa: shops post near closing time, customers
            reserve with a pickup code, and rescues are confirmed only upon collection.
          </p>
        </div>
        <div className="steps">
          <div className="step-card">
            <div className="step-card__number">1</div>
            <h3>Shop posts surplus food</h3>
            <p>Item, quantity, original price, sell-by time, and pickup area in Mombasa.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">2</div>
            <h3>Transparent price suggestion</h3>
            <p>A rule-based discount tier based on hours remaining — never black-box AI, always editable.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">3</div>
            <h3>Customer reserves a pickup</h3>
            <p>Filter by Mombasa area or category and get a short pickup code (e.g. SS-4K9A).</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">4</div>
            <h3>Shop confirms collection</h3>
            <p>Customer pays in person at pickup; shop clicks &ldquo;Mark collected&rdquo; to confirm the rescue.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">5</div>
            <h3>Verified impact adds up</h3>
            <p>Rescued counts, customer savings, and recovered shop revenue update on the dashboard.</p>
          </div>
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="two-col-grid">
          <div className="panel">
            <h2>Why shops &amp; customers win</h2>
            <p style={{ color: 'var(--color-ink-soft)' }}>
              Instead of throwing away edible food at closing time or letting it spoil overnight, neighborhood
              bakeries, food kiosks, and fruit stands recover real revenue while nearby residents save 10%–50%.
            </p>
            <ul className="feature-list">
              <li>
                <strong>No payment friction:</strong> Reservations hold stock with a pickup code — customers
                inspect the food and pay directly at pickup.
              </li>
              <li>
                <strong>Honest rescue accounting:</strong> Reserved items do not count as &ldquo;rescued&rdquo;
                until the shop confirms collection.
              </li>
              <li>
                <strong>Mombasa-first areas:</strong> Built around Nyali, Bamburi, Kizingo, Tudor, Likoni,
                Mtwapa, Old Town, and Changamwe.
              </li>
            </ul>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
              <Link to="/browse" className="btn btn-primary btn-sm">
                Try reserving an offer
              </Link>
              <Link to="/shop" className="btn btn-secondary btn-sm">
                Post a shop offer
              </Link>
            </div>
          </div>

          <div className="panel">
            <h2>Transparent discount rule (not AI)</h2>
            <p style={{ color: 'var(--color-ink-soft)', fontSize: '0.92rem' }}>
              As sell-by time gets closer, the suggested discount increases automatically — shown below on a{' '}
              {formatKes(EXAMPLE_BASE_PRICE_KES)} item. Shops can always adjust the final price before
              publishing.
            </p>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time left</th>
                    <th>Discount</th>
                    <th>Example ({formatKes(EXAMPLE_BASE_PRICE_KES)})</th>
                  </tr>
                </thead>
                <tbody>
                  {[...DISCOUNT_TIERS].reverse().map((tier) => {
                    const examplePrice = Math.round(EXAMPLE_BASE_PRICE_KES * (1 - tier.discountPercent / 100))
                    return (
                      <tr key={tier.label}>
                        <td>{tier.label}</td>
                        <td>
                          <span className="discount-chip">{tier.discountPercent}% off</span>
                        </td>
                        <td>
                          <strong>{formatKes(examplePrice)}</strong>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="callout callout--info">
          <span aria-hidden="true">ℹ️</span>
          <p style={{ margin: 0 }}>
            This is a working hackathon prototype. Offers shown are fictional sample data inspired by Mombasa,
            not real participating shops, and all state is stored locally in your browser.
          </p>
        </div>
      </section>
    </div>
  )
}
