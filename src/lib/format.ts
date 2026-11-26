/** Formatting helpers for currency, dates, and countdowns shown across the app. */

const kesFormatter = new Intl.NumberFormat('en-KE', {
  style: 'currency',
  currency: 'KES',
  maximumFractionDigits: 0,
})

export function formatKes(amount: number): string {
  return kesFormatter.format(amount)
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-KE', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatSellBy(iso: string): string {
  return dateTimeFormatter.format(new Date(iso))
}

/** Human-friendly "time left" string, e.g. "3h 20m left" or "Expired". */
export function formatTimeRemaining(iso: string, now: Date = new Date()): string {
  const msRemaining = new Date(iso).getTime() - now.getTime()
  if (msRemaining <= 0) return 'Expired'

  const totalMinutes = Math.floor(msRemaining / (1000 * 60))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    const remHours = hours % 24
    return `${days}d ${remHours}h left`
  }
  if (hours > 0) return `${hours}h ${minutes}m left`
  return `${minutes}m left`
}

/** Converts a Date to the value expected by a <input type="datetime-local">. */
export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
