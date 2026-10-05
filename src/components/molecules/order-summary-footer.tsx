import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type OrderSummaryFooterProps = {
  total: number
  onSave?: () => void
  onPay?: () => void
  disabled?: boolean
  className?: string
}

export function OrderSummaryFooter({
  total,
  onSave,
  onPay,
  disabled = false,
  className,
}: OrderSummaryFooterProps) {
  const formattedTotal =
    total === 0
      ? "Rp0"
      : new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          minimumFractionDigits: 0,
        }).format(total)

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 rounded-t-control bg-background p-4 shadow-[0px_-4px_8px_rgba(0,0,0,0.05)] border-t border-border-subtle",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-body font-medium text-foreground">Total</span>
          <img
            src="/assets/kasir/chevron-up.svg"
            alt=""
            className="size-5 text-foreground"
            aria-hidden
          />
        </div>
        <span className="text-action font-semibold text-foreground">{formattedTotal}</span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="tertiary"
          size="large"
          onClick={onSave}
          disabled={disabled || total === 0}
          className="border-border-subtle text-subtle hover:bg-surface"
        >
          Simpan
        </Button>
        <Button
          variant="primary"
          size="large"
          onClick={onPay}
          disabled={disabled || total === 0}
          className={cn(
            "flex-1",
            total === 0 && "bg-border-subtle text-muted hover:bg-border-subtle cursor-not-allowed",
          )}
        >
          Bayar
        </Button>
      </div>
    </div>
  )
}
