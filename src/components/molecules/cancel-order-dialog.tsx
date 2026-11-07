import { useEffect, useId } from "react"
import { Button } from "@/components/atoms/button"

export type CancelOrderDialogProps = {
  isOpen: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Konfirmasi "Batalkan pesanan?" (Figma: Reset & adjust qty). */
export function CancelOrderDialog({ isOpen, onConfirm, onClose }: CancelOrderDialogProps) {
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
    >
      <div className="flex w-full max-w-[380px] flex-col items-center rounded-control bg-background p-4 text-center shadow-xl">
        <img src="/assets/kasir/empty-cart.svg" alt="" aria-hidden className="h-[70px] w-[90px] object-contain" />
        <h3 id={titleId} className="mt-3 text-body font-semibold text-foreground">
          Batalkan pesanan?
        </h3>
        <p id={descId} className="mt-1 max-w-[300px] text-caption text-subtle">
          Membatalkan pesanan akan menghapus semua detail dan produk.
        </p>
        <div className="mt-6 flex w-full gap-3">
          <Button variant="tertiary" size="default" className="flex-1" onClick={onClose}>
            Kembali
          </Button>
          <Button
            variant="primary"
            size="default"
            className="flex-1 bg-danger text-primary-foreground"
            onClick={onConfirm}
          >
            Batalkan Pesanan
          </Button>
        </div>
      </div>
    </div>
  )
}
