import { StatCard } from '../components/StatCard'
import { EmptyState } from '../components/EmptyState'
import { formatKes, formatSellBy } from '../lib/format'
import { computeImpact } from '../lib/impact'
import { useSokoSafiStore } from '../lib/store'

export function DashboardPage() {
  const reservations = useSokoSafiStore((s) => s.reservations)
  const impact = computeImpact(reservations)

  const collectedReservations = [...reservations]
    .filter((r) => r.status === 'collected')
    .sort((a, b) => new Date(b.collectedAtIso ?? 0).getTime() - new Date(a.collectedAtIso ?? 0).getTime())

  return (
    <div className="container section">
      <div className="section-heading">
        <h1>Impact dashboard</h1>
        <p>A snapshot of what this demo browser has rescued so far.</p>
      </div>

      <div className="callout callout--info" style={{ marginBottom: 24 }}>
        <span aria-hidden="true">ℹ️</span>
        <p style={{ margin: 0 }}>
          These are demo figures generated from sample data and whatever you've reserved in this browser — not
          real-world impact or validated environmental savings. An item only counts as "rescued" once the shop
          marks it collected.
        </p>
      </div>

      <div className="stat-grid" style={{ marginBottom: 32 }}>
        <StatCard
          value={String(impact.itemsReserved)}
          label="Items reserved"
          note="All reservations made, collected or not."
        />
        <StatCard
          value={String(impact.itemsRescued)}
          label="Items rescued"
          note="Reservations confirmed as collected by the shop."
        />
        <StatCard
          value={formatKes(impact.totalSavingsKes)}
          label="Customer savings"
          note="Original minus discounted price, for collected items only."
        />
      </div>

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
                  <th>Item</th>
                  <th>Shop</th>
                  <th>Qty</th>
                  <th>Savings</th>
                  <th>Collected at</th>
                </tr>
              </thead>
              <tbody>
                {collectedReservations.map((r) => (
                  <tr key={r.id}>
                    <td>{r.itemName}</td>
                    <td>{r.shopName}</td>
                    <td>{r.quantity}</td>
                    <td>{formatKes((r.originalPricePerItem - r.discountedPricePerItem) * r.quantity)}</td>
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
