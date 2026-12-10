import { cn } from "@/lib/utils"

export type DiningOption = "Dine In" | "Take Away" | "Delivery"

const OPTION_LABEL: Record<DiningOption, string> = {
  "Dine In": "Dine In",
  "Take Away": "Takeaway",
  Delivery: "Delivery",
}

export type OrderDiningOptionProps = {
  diningOption?: DiningOption
  customerName?: string
  /** Nomor WhatsApp lengkap (+62...). */
  customerPhone?: string
  /** Catatan tipe order, tampil "Catatan: ..." (mis. "Shopee Food"). */
  typeNote?: string
  tableNumber?: string
  pax?: number
  onDiningOptionChange?: (option: DiningOption) => void
  /** Dipertahankan untuk kompatibilitas (tidak dipakai bila onOpenCustomer diisi). */
  onCustomerChange?: (name: string) => void
  /** Buka modal "Tipe Order". Bila kosong, klik baris mengganti tipe secara bergiliran. */
  onOpenOrderType?: () => void
  /** Buka modal "Data Pelanggan". */
  onOpenCustomer?: () => void
  /** Buka modal "Pilih meja & pax" (hanya tampil untuk Dine In). */
  onOpenTable?: () => void
  className?: string
}

const NEXT_OPTION: Record<DiningOption, DiningOption> = {
  "Dine In": "Take Away",
  "Take Away": "Delivery",
  Delivery: "Dine In",
}

function ChevronRight() {
  return (
    <svg className="size-5 shrink-0 text-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

/** Blok tipe order + meja + pelanggan di panel Pesanan (Figma: Dining Option). */
export function OrderDiningOption({
  diningOption = "Dine In",
  customerName = "",
  customerPhone,
  typeNote,
  tableNumber,
  pax,
  onDiningOptionChange,
  onOpenOrderType,
  onOpenCustomer,
  onOpenTable,
  className,
}: OrderDiningOptionProps) {
  const handleTypeClick = () => {
    if (onOpenOrderType) onOpenOrderType()
    else onDiningOptionChange?.(NEXT_OPTION[diningOption])
  }

  const tableLabel = [tableNumber ? `Meja ${tableNumber}` : "", pax ? `${pax} pax` : ""]
    .filter(Boolean)
    .join(" · ")

  return (
    <div className={cn("flex w-full flex-col bg-background", className)}>
      <button
        type="button"
        onClick={handleTypeClick}
        aria-label={`Tipe order: ${OPTION_LABEL[diningOption]}`}
        className="flex w-full items-center justify-between gap-2 p-4 text-left transition-colors hover:bg-surface outline-none focus-visible:bg-surface"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-body font-semibold text-foreground">{OPTION_LABEL[diningOption]}</span>
          {typeNote ? (
            <span className="truncate text-body text-subtle">Catatan: {typeNote}</span>
          ) : null}
        </span>
        <ChevronRight />
      </button>

      {diningOption === "Dine In" && onOpenTable && (
        <>
          <div className="mx-4 border-t border-border-subtle" />
          <button
            type="button"
            onClick={onOpenTable}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-surface outline-none focus-visible:bg-surface"
          >
            <span className={cn("text-body", tableLabel ? "text-foreground" : "text-muted")}>
              {tableLabel || "Pilih meja & pax"}
            </span>
            <ChevronRight />
          </button>
        </>
      )}

      <div className="mx-4 border-t border-border-subtle" />

      <button
        type="button"
        onClick={onOpenCustomer}
        disabled={!onOpenCustomer}
        className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors enabled:hover:bg-surface outline-none focus-visible:bg-surface"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-primary">
          <img src="/assets/kasir/mage-user-fill.svg" alt="" className="size-5" aria-hidden />
        </span>
        {customerName ? (
          <span className="flex min-w-0 items-center gap-2 text-body text-foreground">
            <span className="truncate">{customerName}</span>
            {customerPhone ? (
              <>
                <span className="size-1 shrink-0 rounded-full bg-muted" aria-hidden />
                <span className="truncate">{customerPhone}</span>
              </>
            ) : null}
          </span>
        ) : (
          <span className="text-body text-muted">Tambah customer</span>
        )}
      </button>
    </div>
  )
}
