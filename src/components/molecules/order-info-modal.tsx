import { useEffect, useState, type FormEvent } from "react"
import { Button } from "@/components/atoms/button"
import { Input, TextArea } from "@/components/atoms/input"
import type { OrderData } from "@/components/molecules/order-card"
import { cn } from "@/lib/utils"

export type OrderInfoValues = {
  diningOption: OrderData["diningOption"]
  customerName: string
  customerPhone: string
  tableNumber: string
  pax: string
  deliveryPlatform: string
  notes: string
}

export type OrderInfoModalProps = {
  isOpen: boolean
  order: OrderData | null
  /** Tipe order hanya bisa diubah selama pesanan masih pending (Ditahan). */
  canChangeType?: boolean
  isSaving?: boolean
  onSave: (values: OrderInfoValues) => void
  onClose: () => void
  className?: string
}

const DINING_OPTIONS: Array<{ value: OrderData["diningOption"]; label: string }> = [
  { value: "Dine In", label: "Dine In" },
  { value: "Take Away", label: "Takeaway" },
  { value: "Delivery", label: "Delivery" },
]

function toValues(order: OrderData | null): OrderInfoValues {
  return {
    diningOption: order?.diningOption ?? "Dine In",
    customerName: order?.customerName ?? "",
    customerPhone: order?.customerPhone ?? "",
    tableNumber: order?.tableNumber ?? "",
    pax: order?.pax ? String(order.pax) : "",
    deliveryPlatform: order?.deliveryPlatform ?? "",
    notes: order?.notes ?? "",
  }
}

export function OrderInfoModal({
  isOpen,
  order,
  canChangeType = false,
  isSaving = false,
  onSave,
  onClose,
  className,
}: OrderInfoModalProps) {
  const [values, setValues] = useState<OrderInfoValues>(() => toValues(order))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setValues(toValues(order))
      setError(null)
    }
  }, [isOpen, order])

  if (!isOpen || !order) return null

  const set = <K extends keyof OrderInfoValues>(key: K, value: OrderInfoValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!values.customerName.trim()) {
      setError("Nama pelanggan wajib diisi.")
      return
    }
    if (values.pax && (!/^\d+$/.test(values.pax) || Number(values.pax) < 1)) {
      setError("Jumlah tamu harus berupa angka minimal 1.")
      return
    }
    setError(null)
    onSave({ ...values, customerName: values.customerName.trim() })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className={cn(
          "flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-2xl",
          className,
        )}
      >
        <div>
          <h3 id="order-info-modal-title" className="text-title font-semibold text-foreground">
            Ubah Data Pesanan
          </h3>
          <p className="text-caption text-subtle">{order.orderNumber}</p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-body font-medium text-foreground">Tipe Order</legend>
          <div className="grid grid-cols-3 gap-2">
            {DINING_OPTIONS.map((opt) => {
              const active = values.diningOption === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  disabled={!canChangeType}
                  onClick={() => set("diningOption", opt.value)}
                  className={cn(
                    "h-11 rounded-control border text-body font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    active
                      ? "border-primary bg-primary-subtle text-primary"
                      : "border-border bg-background text-foreground hover:bg-surface",
                  )}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
          {!canChangeType && (
            <p className="text-caption text-subtle">
              Tipe order hanya dapat diubah selama pesanan masih ditahan.
            </p>
          )}
        </fieldset>

        <label className="flex flex-col gap-1 text-body font-medium text-foreground">
          Nama Pelanggan
          <Input
            value={values.customerName}
            onChange={(e) => set("customerName", e.target.value)}
            placeholder="Mis. Guest"
            invalid={Boolean(error) && !values.customerName.trim()}
          />
        </label>

        <label className="flex flex-col gap-1 text-body font-medium text-foreground">
          No. HP (opsional)
          <Input
            value={values.customerPhone}
            onChange={(e) => set("customerPhone", e.target.value)}
            inputMode="tel"
          />
        </label>

        {values.diningOption === "Dine In" && (
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-body font-medium text-foreground">
              Nomor Meja
              <Input
                value={values.tableNumber}
                onChange={(e) => set("tableNumber", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-body font-medium text-foreground">
              Jumlah Tamu (pax)
              <Input
                value={values.pax}
                onChange={(e) => set("pax", e.target.value)}
                inputMode="numeric"
              />
            </label>
          </div>
        )}

        {values.diningOption === "Delivery" && (
          <label className="flex flex-col gap-1 text-body font-medium text-foreground">
            Platform Delivery
            <Input
              value={values.deliveryPlatform}
              onChange={(e) => set("deliveryPlatform", e.target.value)}
              placeholder="Mis. GoFood, GrabFood"
            />
          </label>
        )}

        <label className="flex flex-col gap-1 text-body font-medium text-foreground">
          Catatan Pesanan
          <TextArea value={values.notes} onChange={(e) => set("notes", e.target.value)} />
        </label>

        {error && (
          <p role="alert" className="text-caption text-danger-foreground">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <Button variant="tertiary" className="flex-1" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" variant="primary" className="flex-1" disabled={isSaving}>
            {isSaving ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </form>
    </div>
  )
}
