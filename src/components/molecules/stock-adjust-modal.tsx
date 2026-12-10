import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { DialogShell } from "@/components/molecules/dialog-shell"
import { TextField } from "@/components/molecules/text-field"
import type { InventoryItem } from "@/components/molecules/inventory-row"
import { cn } from "@/lib/utils"

type AdjustMode = "tambah" | "kurangi" | "set"

export type StockAdjustValues = {
  /** null bila stok tidak berubah (mis. hanya batas stok yang diubah). */
  stock: { mode: "add" | "set"; qty: number; note?: string } | null
  /** null bila batas stok tidak berubah / tidak berhak mengubah. */
  lowStockThreshold: number | null
}

export type StockAdjustModalProps = {
  isOpen: boolean
  item: InventoryItem | null
  /** Pemilik/Supervisor boleh mengubah batas stok menipis. */
  canEditThreshold?: boolean
  onClose: () => void
  onSubmit: (values: StockAdjustValues) => void | Promise<void>
}

const MODES: { id: AdjustMode; label: string }[] = [
  { id: "tambah", label: "Tambah" },
  { id: "kurangi", label: "Kurangi" },
  { id: "set", label: "Atur Stok" },
]

export function StockAdjustModal({
  isOpen,
  item,
  canEditThreshold = false,
  onClose,
  onSubmit,
}: StockAdjustModalProps) {
  const [mode, setMode] = useState<AdjustMode>("tambah")
  const [qty, setQty] = useState("")
  const [note, setNote] = useState("")
  const [threshold, setThreshold] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen || !item) return
    setMode("tambah")
    setQty("")
    setNote("")
    setThreshold(String(item.lowStockThreshold))
    setError("")
    setIsSubmitting(false)
  }, [isOpen, item])

  if (!isOpen || !item) return null

  const qtyNum = qty === "" ? null : Number(qty)
  const qtyValid = qtyNum !== null && Number.isInteger(qtyNum) && qtyNum >= 0
  const nextStock = !qtyValid
    ? item.stock
    : mode === "tambah"
      ? item.stock + qtyNum
      : mode === "kurangi"
        ? item.stock - qtyNum
        : qtyNum

  const handleSubmit = async () => {
    if (qty !== "" && !qtyValid) return setError("Jumlah harus bilangan bulat ≥ 0")
    if (nextStock < 0) return setError("Stok tidak boleh kurang dari 0")

    const thresholdNum = Number(threshold)
    if (canEditThreshold && (!Number.isInteger(thresholdNum) || thresholdNum < 0 || threshold === "")) {
      return setError("Batas stok menipis harus bilangan bulat ≥ 0")
    }

    const delta = nextStock - item.stock
    const stock =
      delta === 0
        ? null
        : {
            mode: mode === "set" ? ("set" as const) : ("add" as const),
            qty: mode === "set" ? nextStock : delta,
            note: note.trim() || undefined,
          }
    const lowStockThreshold =
      canEditThreshold && thresholdNum !== item.lowStockThreshold ? thresholdNum : null

    if (!stock && lowStockThreshold === null) return setError("Tidak ada perubahan stok")

    try {
      setError("")
      setIsSubmitting(true)
      await onSubmit({ stock, lowStockThreshold })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyesuaikan stok")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DialogShell
      title="Sesuaikan Stok"
      description={`${item.name}${item.sku && item.sku !== "-" ? ` · ${item.sku}` : ""}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="tertiary" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void handleSubmit()
        }}
      >
        {error ? (
          <div role="alert" className="rounded-input border border-danger bg-danger-subtle p-3 text-caption text-danger-foreground">
            {error}
          </div>
        ) : null}

        <div role="radiogroup" aria-label="Jenis penyesuaian" className="grid grid-cols-3 gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                "h-11 rounded-control border text-body font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                mode === m.id
                  ? "border-primary bg-primary-subtle text-primary"
                  : "border-border bg-background text-subtle hover:bg-surface",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <TextField
          label={mode === "set" ? "Stok baru" : "Jumlah"}
          type="number"
          inputMode="numeric"
          min={0}
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder="0"
        />

        <div className="flex items-center justify-between rounded-control bg-surface px-4 py-3 text-body">
          <span className="text-subtle">Stok saat ini {item.stock}</span>
          <span className={cn("font-semibold", nextStock < 0 ? "text-danger" : "text-foreground")}>
            Stok setelah: {nextStock}
          </span>
        </div>

        <TextField
          label="Catatan"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="mis. Barang datang dari supplier"
          maxLength={255}
        />

        {canEditThreshold ? (
          <TextField
            label="Batas Stok Menipis"
            type="number"
            inputMode="numeric"
            min={0}
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            hint="Status Menipis muncul bila stok di bawah angka ini."
          />
        ) : null}
      </form>
    </DialogShell>
  )
}
