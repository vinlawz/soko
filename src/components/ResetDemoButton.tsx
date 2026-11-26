import { useState } from 'react'
import { ConfirmDialog } from './ConfirmDialog'
import { useSokoSafiStore } from '../lib/store'

export function ResetDemoButton({ className = 'btn btn-outline btn-sm' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const resetDemoData = useSokoSafiStore((s) => s.resetDemoData)

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        Reset demo data
      </button>
      <ConfirmDialog
        open={open}
        title="Reset demo data?"
        description="This replaces all offers and reservations with fresh sample data based on the current time. Anything you've added or reserved in this browser will be lost."
        confirmLabel="Reset"
        destructive
        onConfirm={() => {
          resetDemoData()
          setOpen(false)
        }}
        onCancel={() => setOpen(false)}
      />
    </>
  )
}
