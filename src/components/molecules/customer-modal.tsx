import { useState, useEffect } from "react"
import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type CustomerModalProps = {
  isOpen: boolean
  initialName?: string
  initialTable?: string
  onSave: (name: string, table: string) => void
  onClose: () => void
  className?: string
}

export function CustomerModal({
  isOpen,
  initialName = "",
  initialTable = "",
  onSave,
  onClose,
  className,
}: CustomerModalProps) {
  const [name, setName] = useState(initialName)
  const [table, setTable] = useState(initialTable)

  useEffect(() => {
    if (isOpen) {
      setName(initialName)
      setTable(initialTable)
    }
  }, [isOpen, initialName, initialTable])

  if (!isOpen) return null

  const handleSave = () => {
    onSave(name.trim(), table.trim())
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 backdrop-blur-[2px]"
    >
      <div
        className={cn(
          "w-full max-w-sm rounded-control border border-border bg-background p-6 shadow-xl transition-all",
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <h3 id="customer-modal-title" className="text-action font-semibold text-foreground">
            Data Pelanggan
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal data pelanggan"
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
            <label htmlFor="customer-name-input" className="text-body font-medium text-foreground">
              Nama Pelanggan
            </label>
            <input
              id="customer-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full rounded-input border border-border bg-background px-3 py-2 text-body text-foreground placeholder:text-muted focus:border-primary outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="customer-table-input" className="text-body font-medium text-foreground">
              Nomor Meja
            </label>
            <input
              id="customer-table-input"
              type="text"
              value={table}
              onChange={(e) => setTable(e.target.value)}
              placeholder="Contoh: 04"
              className="w-full rounded-input border border-border bg-background px-3 py-2 text-body text-foreground placeholder:text-muted focus:border-primary outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
          <Button variant="secondary" size="small" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" size="small" onClick={handleSave}>
            Simpan Data
          </Button>
        </div>
      </div>
    </div>
  )
}
