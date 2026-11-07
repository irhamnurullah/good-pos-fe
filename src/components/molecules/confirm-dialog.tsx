import type { ReactNode } from "react"
import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type ConfirmDialogProps = {
  isOpen: boolean
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** `danger` untuk aksi destruktif (mis. batalkan pesanan). */
  tone?: "default" | "danger"
  isLoading?: boolean
  onConfirm: () => void
  onClose: () => void
  className?: string
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Kembali",
  tone = "default",
  isLoading = false,
  onConfirm,
  onClose,
  className,
}: ConfirmDialogProps) {
  if (!isOpen) return null

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
    >
      <div
        className={cn(
          "flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-background p-6 shadow-2xl",
          className,
        )}
      >
        <div className="flex flex-col gap-1">
          <h3 id="confirm-dialog-title" className="text-title font-semibold text-foreground">
            {title}
          </h3>
          {description && <div className="text-body text-subtle">{description}</div>}
        </div>
        <div className="flex gap-3">
          <Button variant="tertiary" className="flex-1" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            className={cn("flex-1", tone === "danger" && "bg-danger text-primary-foreground")}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Memproses..." : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
