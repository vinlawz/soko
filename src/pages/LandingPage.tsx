import { Link } from 'react-router-dom'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'
import { getOfferStatus } from '../types'

export function LandingPage() {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const activeOfferCount = offers.filter((o) => getOfferStatus(o, now) === 'active').length

  return (
    <div>
      <section className="hero">
        <div className="hero__inner">
          <span className="hero__eyebrow">GDG Pwani Builders Challenge · Sustainability</span>
          <h1>Good food at risk of going to waste, turned into affordable meals.</h1>
          <p>
            SokoSafi connects small Mombasa food shops with leftover stock to customers looking for a good deal
            before it expires — reducing waste and putting a little extra cash back in both pockets.
          </p>
          <div className="hero__actions">
            <Link to="/browse" className="btn btn-primary">
              Browse offers {activeOfferCount > 0 ? `(${activeOfferCount} available)` : ''}
            </Link>
            <Link to="/shop" className="btn btn-outline">
              I run a food shop
            </Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <h2>What is this?</h2>
          <p>
            A simple surplus-food marketplace prototype: shops post what's left near closing time, customers
            reserve it at a fair discount, and everyone can see the difference it makes.
          </p>
        </div>
        <div className="steps">
          <div className="step-card">
            <div className="step-card__number">1</div>
            <h3>A shop posts surplus food</h3>
            <p>Item, quantity, original price, sell-by time, and pickup area in Mombasa.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">2</div>
            <h3>SokoSafi suggests a fair price</h3>
            <p>A transparent, rule-based discount based on how soon the food must be collected — not AI.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">3</div>
            <h3>A customer finds and reserves it</h3>
            <p>Browse by category and area, then reserve before someone else does.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">4</div>
            <h3>The shop confirms collection</h3>
            <p>Once picked up, the shop marks it collected and the rescue is confirmed.</p>
          </div>
          <div className="step-card">
            <div className="step-card__number">5</div>
            <h3>Impact adds up</h3>
            <p>The dashboard shows items rescued and customer savings — for this demo browser.</p>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="callout callout--info">
          <span aria-hidden="true">ℹ️</span>
          <p style={{ margin: 0 }}>
            This is a working prototype for a hackathon. Offers shown are fictional sample data inspired by
            Mombasa, not real participating shops. Data lives only in your browser — see the footer for details.
          </p>
        </div>
      </section>
    </div>
  )
}
