import { useState, useEffect } from "react"
import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type ItemNoteModalProps = {
  isOpen: boolean
  itemName: string
  initialNote?: string
  initialDiscountPercent?: number
  onSave: (note: string, discountPercent: number) => void
  onClose: () => void
  className?: string
}

const PRESET_DISCOUNTS = [0, 5, 10, 20]

export function ItemNoteModal({
  isOpen,
  itemName,
  initialNote = "",
  initialDiscountPercent = 0,
  onSave,
  onClose,
  className,
}: ItemNoteModalProps) {
  const [note, setNote] = useState(initialNote)
  const [discountPercent, setDiscountPercent] = useState(initialDiscountPercent)

  useEffect(() => {
    if (isOpen) {
      setNote(initialNote)
      setDiscountPercent(initialDiscountPercent)
    }
  }, [isOpen, initialNote, initialDiscountPercent])

  if (!isOpen) return null

  const handleSave = () => {
    onSave(note.trim(), discountPercent)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-note-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-[2px]"
    >
      <div
        className={cn(
          "w-full max-w-md rounded-control border border-border bg-background p-6 shadow-xl transition-all",
          className,
        )}
      >
        <div className="flex items-start justify-between border-b border-border-subtle pb-3">
          <div>
            <h3 id="item-note-modal-title" className="text-action font-semibold text-foreground">
              Catatan & Diskon
            </h3>
            <p className="text-caption text-subtle">{itemName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal catatan"
            className="rounded-control p-1 text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="item-note-input" className="text-body font-medium text-foreground">
              Catatan Khusus
            </label>
            <textarea
              id="item-note-input"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Less ice, sedikit gula, tidak pedas..."
              className="w-full resize-none rounded-input border border-border bg-background p-3 text-body text-foreground placeholder:text-muted focus:border-primary outline-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="item-discount-input" className="text-body font-medium text-foreground">
              Diskon Item (%)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="item-discount-input"
                type="number"
                min={0}
                max={100}
                value={discountPercent || ""}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  setDiscountPercent(Math.min(100, Math.max(0, val)))
                }}
                placeholder="0"
                className="w-24 rounded-input border border-border bg-background px-3 py-2 text-body text-foreground placeholder:text-muted focus:border-primary outline-none"
              />
              <span className="text-body font-medium text-subtle">%</span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {PRESET_DISCOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDiscountPercent(preset)}
                  className={cn(
                    "rounded-pill border px-3 py-1 text-caption font-medium transition-colors",
                    discountPercent === preset
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface text-foreground hover:bg-border-subtle",
                  )}
                >
                  {preset === 0 ? "Tanpa Diskon" : `${preset}%`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
          <Button variant="secondary" size="small" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" size="small" onClick={handleSave}>
            Simpan Catatan
          </Button>
        </div>
      </div>
    </div>
  )
}
