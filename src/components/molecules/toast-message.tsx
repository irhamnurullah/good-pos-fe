import { cn } from "@/lib/utils"

export type ToastMessageProps = {
  title: string
  description?: string
  variant?: "success" | "error"
  onClose?: () => void
  className?: string
}

/** Toast di tengah atas (Figma: "Pesanan dibuat & tersimpan"). */
export function ToastMessage({
  title,
  description,
  variant = "success",
  onClose,
  className,
}: ToastMessageProps) {
  const isSuccess = variant === "success"
  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={cn(
        "flex w-[466px] max-w-[calc(100vw-32px)] items-start gap-3 rounded-control border px-4 py-3 shadow-lg",
        isSuccess ? "border-positive bg-positive-subtle" : "border-danger bg-danger-subtle",
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-primary-foreground",
          isSuccess ? "bg-positive" : "bg-danger",
        )}
        aria-hidden
      >
        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {isSuccess ? <path d="M20 6 9 17l-5-5" /> : <path d="M12 7v6M12 17h.01" />}
        </svg>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-action font-semibold text-foreground">{title}</p>
        {description ? <p className="text-body text-subtle">{description}</p> : null}
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="flex size-6 shrink-0 items-center justify-center rounded-input text-subtle hover:text-foreground"
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      ) : null}
    </div>
  )
}
