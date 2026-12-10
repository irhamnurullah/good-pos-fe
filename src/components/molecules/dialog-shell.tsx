import { useEffect, useId, type ReactNode } from "react"
import { LineIcon } from "@/components/atoms/line-icon"
import { cn } from "@/lib/utils"

export type DialogShellProps = {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: "small" | "default" | "large"
  className?: string
}

/** Kerangka modal: overlay, judul, tombol tutup, isi yang dapat di-scroll, dan footer. */
export function DialogShell({
  title,
  description,
  onClose,
  children,
  footer,
  size = "default",
  className,
}: DialogShellProps) {
  const titleId = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div
        className={cn(
          "flex max-h-[calc(100vh-32px)] w-full flex-col rounded-control border border-border-subtle bg-background shadow-xl",
          size === "small" && "max-w-sm",
          size === "default" && "max-w-md",
          size === "large" && "max-w-2xl",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle px-6 py-4">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-title font-semibold text-foreground">
              {title}
            </h2>
            {description ? <p className="text-caption text-subtle">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-8 shrink-0 items-center justify-center rounded-control text-subtle hover:bg-surface hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <LineIcon name="close" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer ? (
          <div className="flex items-center justify-end gap-3 border-t border-border-subtle px-6 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
