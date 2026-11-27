import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { StatCard } from '../components/StatCard'
import { formatKes, formatSellBy, getPickupCode } from '../lib/format'
import { computeDashboardBreakdown, computeImpact, type BreakdownRow } from '../lib/impact'
import { useSokoSafiStore } from '../lib/store'
import { useNow } from '../lib/useNow'

function BreakdownPanel({ title, subtitle, rows }: { title: string; subtitle: string; rows: BreakdownRow[] }) {
  const maxTotal = Math.max(
    1,
    ...rows.map((row) => row.rescuedUnits + row.reservedUnits + row.availableUnits),
  )

  return (
    <div className="panel">
      <h3>{title}</h3>
      <p style={{ color: 'var(--color-ink-soft)', fontSize: '0.88rem', marginBottom: 16 }}>{subtitle}</p>
      {rows.length === 0 ? (
        <p style={{ color: 'var(--color-ink-faint)', margin: 0 }}>No active offers or reservations yet.</p>
      ) : (
        <div className="breakdown-list">
          {rows.map((row) => {
            const rescuedWidth = (row.rescuedUnits / maxTotal) * 100
            const reservedWidth = (row.reservedUnits / maxTotal) * 100
            const availableWidth = (row.availableUnits / maxTotal) * 100
            return (
              <div key={row.label} className="breakdown-row">
                <div className="breakdown-row__head">
                  <strong>{row.label}</strong>
                  <span>
                    {row.rescuedUnits} rescued · {row.reservedUnits} pending · {row.availableUnits} available
                  </span>
                </div>
                <div className="breakdown-bar" aria-hidden="true">
                  {rescuedWidth > 0 && (
                    <span className="breakdown-bar__seg is-rescued" style={{ width: `${rescuedWidth}%` }} />
                  )}
                  {reservedWidth > 0 && (
                    <span className="breakdown-bar__seg is-reserved" style={{ width: `${reservedWidth}%` }} />
                  )}
                  {availableWidth > 0 && (
                    <span className="breakdown-bar__seg is-available" style={{ width: `${availableWidth}%` }} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function DashboardPage() {
  const now = useNow()
  const offers = useSokoSafiStore((s) => s.offers)
  const reservations = useSokoSafiStore((s) => s.reservations)

  const impact = computeImpact(reservations)
  const breakdown = computeDashboardBreakdown(offers, reservations, now)

  const collectedReservations = [...reservations]
    .filter((r) => r.status === 'collected')
    .sort((a, b) => new Date(b.collectedAtIso ?? 0).getTime() - new Date(a.collectedAtIso ?? 0).getTime())

  return (
    <div className="container section">
      <div className="section-heading">
        <h1>Impact dashboard</h1>
        <p>Live demo accounting across customers and Mombasa shops — updated as pickups are confirmed.</p>
      </div>

      <div className="callout callout--info" style={{ marginBottom: 24 }}>
        <span aria-hidden="true">ℹ️</span>
        <p style={{ margin: 0 }}>
          These are demo figures generated from sample data and whatever you&apos;ve reserved in this browser —
          not real-world impact or validated environmental savings. An item only counts as &ldquo;rescued&rdquo;
          once the shop marks it collected.
        </p>
      </div>

      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <StatCard
          value={String(impact.itemsReserved)}
          label="Items reserved"
          note="All units reserved so far, collected or awaiting pickup."
        />
        <StatCard
          value={String(impact.itemsRescued)}
          label="Items rescued"
          note="Units confirmed collected by the shop."
        />
        <StatCard
          value={formatKes(impact.totalSavingsKes)}
          label="Customer savings"
          note="Original minus discounted price, on collected items only."
        />
        <StatCard
          value={formatKes(breakdown.shopRevenueRecoveredKes)}
          label="Shop revenue recovered"
          note="Cash recovered by shops from collected surplus food."
        />
      </div>

      <section className="panel" style={{ marginBottom: 24 }}>
        <div className="pipeline-header">
          <div>
            <h2>Collection pipeline</h2>
            <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '0.92rem' }}>
              {impact.itemsRescued} of {impact.itemsReserved} reserved unit
              {impact.itemsReserved === 1 ? '' : 's'} confirmed collected ({breakdown.rescueRatePercent}% rescue
              rate) · {breakdown.pendingUnits} unit{breakdown.pendingUnits === 1 ? '' : 's'} awaiting pickup.
            </p>
          </div>
          {breakdown.pendingReservations > 0 && (
            <Link to="/shop" className="btn btn-secondary btn-sm">
              Confirm {breakdown.pendingReservations} pending pickup
              {breakdown.pendingReservations === 1 ? '' : 's'} →
            </Link>
          )}
        </div>
        <div className="pipeline-bar" aria-label="Collection completion progress">
          <div className="pipeline-bar__fill" style={{ width: `${breakdown.rescueRatePercent}%` }} />
        </div>
        <div className="breakdown-legend">
          <span>
            <i className="legend-dot is-rescued" /> Rescued (collected)
          </span>
          <span>
            <i className="legend-dot is-reserved" /> Reserved (awaiting pickup)
          </span>
          <span>
            <i className="legend-dot is-available" /> Still available on offers
          </span>
        </div>
      </section>

      <section className="two-col-grid" style={{ marginBottom: 32 }}>
        <BreakdownPanel
          title="By Mombasa pickup area"
          subtitle="Where food is currently being rescued and offered across Mombasa."
          rows={breakdown.byArea}
        />
        <BreakdownPanel
          title="By food category"
          subtitle="Surplus mix across bakeries, cooked meals, produce, and staples."
          rows={breakdown.byCategory}
        />
      </section>

      <section>
        <h2>Recently rescued</h2>
        {collectedReservations.length === 0 ? (
          <EmptyState
            icon="📊"
            title="Nothing rescued yet"
            description="Once a shop marks a reservation as collected, it will appear here."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pickup code</th>
                  <th>Item</th>
                  <th>Shop</th>
                  <th>Qty</th>
                  <th>Customer saved</th>
                  <th>Shop recovered</th>
                  <th>Collected at</th>
                </tr>
              </thead>
              <tbody>
                {collectedReservations.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="pickup-code-pill">{getPickupCode(r.id)}</span>
                    </td>
                    <td>{r.itemName}</td>
                    <td>{r.shopName}</td>
                    <td>{r.quantity}</td>
                    <td>{formatKes((r.originalPricePerItem - r.discountedPricePerItem) * r.quantity)}</td>
                    <td>{formatKes(r.discountedPricePerItem * r.quantity)}</td>
                    <td>{r.collectedAtIso ? formatSellBy(r.collectedAtIso) : '—'}</td>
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
