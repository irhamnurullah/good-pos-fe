import { useEffect, useId, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export type FormModalProps = {
  isOpen: boolean
  title: string
  /** Label aksesibel tombol tutup (X). */
  closeLabel?: string
  onClose: () => void
  children: ReactNode
  /** Area bawah (mis. tombol "Simpan" lebar penuh). */
  footer?: ReactNode
  className?: string
}

/**
 * Kerangka modal formulir kasir sesuai Figma (Tipe Order, Data Pelanggan, Catatan Produk):
 * judul + tombol X, isi, dan footer dipisah garis.
 */
export function FormModal({
  isOpen,
  title,
  closeLabel = "Tutup",
  onClose,
  children,
  footer,
  className,
}: FormModalProps) {
  const titleId = useId()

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
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
    >
      <div
        className={cn(
          "flex max-h-[calc(100vh-32px)] w-full max-w-[380px] flex-col overflow-hidden rounded-control bg-background shadow-xl",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3">
          <h3 id={titleId} className="text-body font-semibold text-foreground">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex size-8 items-center justify-center rounded-control text-foreground hover:bg-surface outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {footer ? <div className="border-t border-border-subtle p-4">{footer}</div> : null}
      </div>
    </div>
  )
}
