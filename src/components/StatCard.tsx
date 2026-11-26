interface StatCardProps {
  value: string
  label: string
  note?: string
}

export function StatCard({ value, label, note }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-card__value">{value}</div>
      <div className="stat-card__label">{label}</div>
      {note && <div className="stat-card__note">{note}</div>}
    </div>
  )
}
