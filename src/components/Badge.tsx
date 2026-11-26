import type { ReactNode } from 'react'
import type { OfferLifecycleStatus, ReservationStatus } from '../types'

const OFFER_STATUS_LABEL: Record<OfferLifecycleStatus, string> = {
  active: 'Available',
  expired: 'Expired',
  'sold-out': 'Sold out',
}

export function OfferStatusBadge({ status }: { status: OfferLifecycleStatus }) {
  return <span className={`badge badge--${status}`}>{OFFER_STATUS_LABEL[status]}</span>
}

const RESERVATION_STATUS_LABEL: Record<ReservationStatus, string> = {
  reserved: 'Reserved — awaiting pickup',
  collected: 'Collected (rescued)',
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return <span className={`badge badge--${status}`}>{RESERVATION_STATUS_LABEL[status]}</span>
}

export function UrgentBadge({ children }: { children: ReactNode }) {
  return <span className="badge badge--urgent">{children}</span>
}
