import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { FormModal } from "@/components/molecules/form-modal"

export type TablePaxModalProps = {
  isOpen: boolean
  initialTable?: string
  initialPax?: number
  /** pax undefined bila tidak diisi. */
  onSave: (table: string, pax: number | undefined) => void
  onClose: () => void
  className?: string
}

const MAX_PAX = 99

/** Modal "Pilih meja & pax" untuk pesanan Dine In. */
export function TablePaxModal({
  isOpen,
  initialTable = "",
  initialPax,
  onSave,
  onClose,
  className,
}: TablePaxModalProps) {
  const [table, setTable] = useState(initialTable)
  const [pax, setPax] = useState<number>(initialPax ?? 0)

  useEffect(() => {
    if (isOpen) {
      setTable(initialTable)
      setPax(initialPax ?? 0)
    }
  }, [isOpen, initialTable, initialPax])

  const stepBtn =
    "flex size-11 shrink-0 items-center justify-center rounded-control text-action font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-40"

  return (
    <FormModal
      isOpen={isOpen}
      title="Pilih meja & pax"
      closeLabel="Tutup modal meja"
      onClose={onClose}
      className={className}
      footer={
        <Button
          variant="primary"
          size="default"
          className="w-full"
          onClick={() => onSave(table.trim(), pax > 0 ? pax : undefined)}
        >
          Simpan
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="table-number-input" className="text-body font-medium text-foreground">
            Nomor Meja
          </label>
          <input
            id="table-number-input"
            type="text"
            autoFocus
            value={table}
            maxLength={20}
            onChange={(e) => setTable(e.target.value)}
            placeholder="Contoh: 2"
            className="h-11 w-full rounded-control border border-border bg-background px-3 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span id="pax-label" className="text-body font-medium text-foreground">
            Jumlah Pax
          </span>
          <div className="flex items-center gap-2" aria-labelledby="pax-label">
            <button
              type="button"
              aria-label="Kurangi pax"
              disabled={pax <= 0}
              onClick={() => setPax((p) => Math.max(0, p - 1))}
              className={`${stepBtn} bg-primary-subtle text-primary`}
            >
              −
            </button>
            <input
              aria-label="Jumlah pax"
              type="text"
              inputMode="numeric"
              value={pax}
              onChange={(e) => {
                const v = Number(e.target.value.replace(/\D/g, "") || 0)
                setPax(Math.min(MAX_PAX, v))
              }}
              className="h-11 w-16 rounded-control border border-border bg-background text-center text-action font-semibold text-foreground outline-none focus:border-primary"
            />
            <button
              type="button"
              aria-label="Tambah pax"
              disabled={pax >= MAX_PAX}
              onClick={() => setPax((p) => Math.min(MAX_PAX, p + 1))}
              className={`${stepBtn} bg-primary text-primary-foreground`}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </FormModal>
  )
}
