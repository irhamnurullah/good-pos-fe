import { useEffect, useMemo, useRef, useState } from "react"
import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { ItemNoteModal } from "@/components/molecules/item-note-modal"
import type { OrderData, OrderLineItem } from "@/components/molecules/order-card"
import {
  diningLabel,
  formatItemName,
  lineTotal,
  orderStatusInfo,
} from "@/components/molecules/order-helpers"
import { useTenant } from "@/contexts/tenant-context"
import { mapUiDiningOptionToApi } from "@/lib/api"
import { formatRupiah } from "@/lib/format"
import { calcOrderTotals } from "@/lib/order-calc"
import { cn } from "@/lib/utils"

export type OrderDetailPanelProps = {
  order: OrderData | null
  /** Sedang menyimpan/memproses aksi — tombol dinonaktifkan. */
  isBusy?: boolean
  /** Simpan perubahan item pesanan Ditahan (pending). */
  onSaveItems?: (order: OrderData, items: OrderLineItem[]) => void
  /** Bayar pesanan Ditahan. `editedItems` terisi bila ada perubahan item belum disimpan. */
  onPay?: (order: OrderData, editedItems: OrderLineItem[] | null) => void
  /** Selesaikan pesanan yang sudah dibayar (paid → completed). */
  onComplete?: (order: OrderData) => void
  onCancel?: (order: OrderData) => void
  /** Ubah tipe order / pelanggan / meja / pax. */
  onEditInfo?: (order: OrderData) => void
  onPrintReceipt?: (order: OrderData) => void
  /** Proses pesanan Ditahan tanpa menunggu pembayaran (bayar di akhir). */
  onProcess?: (order: OrderData) => void
  /** Lanjutkan pesanan Ditahan di layar Kasir untuk menambah produk. */
  onContinue?: (order: OrderData) => void
  className?: string
}


const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

/** Bandingkan isi item tanpa ID (ID terenkripsi berubah di tiap respons). */
function sameContent(a: OrderLineItem[], b: OrderLineItem[]) {
  if (a.length !== b.length) return false
  return a.every(
    (item, i) =>
      item.name === b[i].name &&
      (item.variantName ?? "") === (b[i].variantName ?? "") &&
      item.price === b[i].price &&
      item.quantity === b[i].quantity &&
      (item.note ?? "") === (b[i].note ?? "") &&
      (item.discountPercent ?? 0) === (b[i].discountPercent ?? 0),
  )
}

export function OrderDetailPanel({
  order,
  isBusy = false,
  onSaveItems,
  onPay,
  onComplete,
  onCancel,
  onEditInfo,
  onPrintReceipt,
  onContinue,
  onProcess,
  className,
}: OrderDetailPanelProps) {
  const { pricing } = useTenant()
  const [draftItems, setDraftItems] = useState<OrderLineItem[]>(order?.items ?? [])
  const [expanded, setExpanded] = useState(false)
  const [noteItemId, setNoteItemId] = useState<string | null>(null)

  // Reset draf bila pesanan berganti atau item dari server berubah
  // (muat ulang detail dengan item yang sama tidak menghapus editan kasir)
  const prevOrderRef = useRef<OrderData | null>(order)
  useEffect(() => {
    const prev = prevOrderRef.current
    prevOrderRef.current = order
    if (
      prev &&
      order &&
      prev !== order &&
      prev.orderNumber === order.orderNumber &&
      sameContent(prev.items, order.items)
    ) {
      return
    }
    setDraftItems(order?.items ?? [])
    setNoteItemId(null)
  }, [order])

  const isDirty = useMemo(
    () => (order ? !sameContent(order.items, draftItems) : false),
    [order, draftItems],
  )

  if (!order) {
    return (
      <aside
        className={cn(
          "flex h-full w-[388px] shrink-0 flex-col items-center justify-center border-l border-border bg-background p-6 text-center",
          className,
        )}
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-surface-alt text-subtle">
          <svg className="size-7" {...ICON_PROPS}>
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <rect width="8" height="4" x="8" y="2" rx="1" />
          </svg>
        </div>
        <p className="mt-3 text-action font-semibold text-foreground">Tidak ada pesanan dipilih</p>
        <p className="mt-1 text-caption text-subtle">
          Pilih salah satu pesanan dari daftar untuk melihat rinciannya.
        </p>
      </aside>
    )
  }

  const isPending = order.status === "Menunggu"
  const isProcessing = order.status === "Diproses"
  const isPaid = Boolean(order.isPaid)
  const isReadOnly = order.status === "Selesai" || order.status === "Dibatalkan"
  // Belum lunas & masih aktif (ditahan atau diproses): item boleh diubah/ditambah, bisa dibayar
  const isOpenBill = !isPaid && !isReadOnly
  // Item hanya bisa diedit bila pending & setiap item punya product_id untuk dikirim ulang
  const canEditItems =
    isOpenBill && Boolean(onSaveItems) && order.items.every((item) => Boolean(item.productId))
  const statusInfo = orderStatusInfo(order)

  const preview = calcOrderTotals(draftItems, mapUiDiningOptionToApi(order.diningOption), pricing)
  const breakdown = isDirty
    ? {
        subtotal: preview.subtotal + preview.discountTotal,
        discount: preview.discountTotal,
        service: preview.serviceCharge,
        tax: preview.tax,
        rounding: preview.rounding,
        total: preview.total,
      }
    : {
        subtotal:
          order.subtotal != null
            ? order.subtotal + (order.discountTotal ?? 0)
            : order.items.reduce((s, i) => s + i.price * i.quantity, 0),
        discount: order.discountTotal ?? 0,
        service: order.serviceCharge ?? 0,
        tax: order.taxAmount ?? 0,
        rounding: order.rounding ?? 0,
        total: order.totalAmount,
      }

  const changeQty = (id: string, delta: number) => {
    setDraftItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    )
  }

  const noteItem = draftItems.find((item) => item.id === noteItemId) ?? null

  const customerMeta = [
    order.tableNumber ? `Meja ${order.tableNumber}` : null,
    order.pax ? `${order.pax} pax` : null,
    order.deliveryPlatform ?? null,
    order.customerPhone ?? null,
  ].filter(Boolean)

  return (
    <aside
      className={cn(
        "flex h-full w-[388px] shrink-0 flex-col border-l border-border bg-background",
        className,
      )}
      aria-label="Detail pesanan"
    >
      {/* Judul */}
      <div className="flex items-start gap-2 border-b-4 border-surface-alt p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="truncate text-title font-semibold text-foreground">{order.orderNumber}</h2>
          <p className="text-body text-subtle">{order.date}</p>
          <Badge variant={statusInfo.variant} size="small" className="self-start">
            {statusInfo.label}
          </Badge>
        </div>
        {!isReadOnly && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(order)}
            disabled={isBusy}
            className="text-body font-semibold text-danger hover:underline disabled:opacity-40"
          >
            Batalkan
          </button>
        )}
      </div>

      {/* Tipe order & pelanggan */}
      <div className="flex flex-col border-b-4 border-surface-alt">
        <button
          type="button"
          onClick={() => onEditInfo?.(order)}
          disabled={isReadOnly || !onEditInfo || isBusy}
          aria-label="Ubah tipe order dan data pelanggan"
          className="mx-4 flex items-center justify-between border-b border-border-subtle py-4 text-left disabled:cursor-default"
        >
          <span className="text-body font-semibold text-foreground">
            {diningLabel(order.diningOption)}
          </span>
          {!isReadOnly && onEditInfo && (
            <svg className="size-5 text-foreground" {...ICON_PROPS}>
              <path d="m9 18 6-6-6-6" />
            </svg>
          )}
        </button>
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle">
            <img src="/assets/kasir/mage-user-fill.svg" alt="" className="size-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <p className="truncate text-body text-foreground">{order.customerName}</p>
            {customerMeta.length > 0 && (
              <p className="truncate text-caption text-subtle">{customerMeta.join(" • ")}</p>
            )}
          </div>
        </div>
        {order.notes && (
          <p className="px-4 pb-3 text-caption italic text-subtle">Catatan: {order.notes}</p>
        )}
      </div>

      {/* Produk */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-2 p-4">
          <span className="text-action font-semibold text-foreground">Produk</span>
          <Badge variant="brand" size="small" className="min-w-6 justify-center px-2">
            {draftItems.length}
          </Badge>
          {isOpenBill && onContinue && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onContinue(order)}
              className="ml-auto inline-flex items-center gap-1 rounded-input px-2 py-1 text-body font-semibold text-primary hover:bg-primary-subtle disabled:opacity-50"
            >
              <svg className="size-4" {...ICON_PROPS}>
                <path d="M12 5v14M5 12h14" />
              </svg>
              Lanjutkan · Tambah produk
            </button>
          )}
        </div>

        <ul className="flex-1 overflow-y-auto">
          {draftItems.map((item) => (
            <li key={item.id} className="flex flex-col gap-2 border-b border-border-subtle px-4 py-2">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-body text-foreground">
                    {item.quantity}× {formatItemName(item)}
                  </p>
                  <p className="text-body text-subtle">
                    {formatRupiah(lineTotal(item))}
                    {item.discountPercent ? (
                      <span className="ml-2 text-caption font-semibold text-positive-foreground">
                        Diskon {item.discountPercent}%
                      </span>
                    ) : null}
                  </p>
                </div>
                {canEditItems ? (
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Kurangi ${item.name}`}
                      onClick={() => changeQty(item.id, -1)}
                      disabled={isBusy || (draftItems.length === 1 && item.quantity === 1)}
                      className="flex size-7 items-center justify-center rounded-full bg-primary-subtle text-primary disabled:opacity-40"
                    >
                      <svg className="size-4" {...ICON_PROPS}>
                        <path d="M5 12h14" />
                      </svg>
                    </button>
                    <span className="w-4 text-center text-action text-foreground" data-testid="item-qty">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah ${item.name}`}
                      onClick={() => changeQty(item.id, 1)}
                      disabled={isBusy}
                      className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
                    >
                      <svg className="size-4" {...ICON_PROPS}>
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </button>
                  </div>
                ) : null}
              </div>

              {canEditItems ? (
                <button
                  type="button"
                  onClick={() => setNoteItemId(item.id)}
                  className="flex items-center gap-2 py-2 text-left text-body text-muted hover:text-foreground"
                >
                  <svg className="size-5 shrink-0" {...ICON_PROPS} strokeWidth={1.6}>
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M9 8h6M9 12h6M9 16h3" />
                  </svg>
                  <span className={cn("truncate", item.note && "text-foreground italic")}>
                    {item.note || "Tambahkan catatan"}
                  </span>
                </button>
              ) : item.note ? (
                <p className="pb-1 text-caption italic text-subtle">&quot;{item.note}&quot;</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      {/* Footer total & aksi */}
      <div className="flex flex-col gap-3 rounded-t-2xl border-t border-border-subtle bg-background px-4 pt-3 pb-4 shadow-[0_-4px_12px_-6px_var(--border)]">
        {expanded && (
          <dl className="flex flex-col gap-1 border-b border-border-subtle pb-3 text-body text-subtle" data-testid="total-breakdown">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatRupiah(breakdown.subtotal)}</dd>
            </div>
            {breakdown.discount > 0 && (
              <div className="flex justify-between text-positive-foreground">
                <dt>Diskon</dt>
                <dd>-{formatRupiah(breakdown.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Service charge</dt>
              <dd>{formatRupiah(breakdown.service)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Pajak</dt>
              <dd>{formatRupiah(breakdown.tax)}</dd>
            </div>
            {breakdown.rounding !== 0 && (
              <div className="flex justify-between">
                <dt>Pembulatan</dt>
                <dd>{formatRupiah(breakdown.rounding)}</dd>
              </div>
            )}
            {isPaid && order.paymentMethod && order.paymentMethod !== "-" && (
              <>
                <div className="flex justify-between">
                  <dt>Metode</dt>
                  <dd className="text-foreground">
                    {order.paymentMethod}
                    {order.bankName ? ` (${order.bankName})` : ""}
                  </dd>
                </div>
                {order.amountPaid != null && (
                  <div className="flex justify-between">
                    <dt>Dibayar</dt>
                    <dd>{formatRupiah(order.amountPaid)}</dd>
                  </div>
                )}
                {order.changeAmount ? (
                  <div className="flex justify-between">
                    <dt>Kembalian</dt>
                    <dd>{formatRupiah(order.changeAmount)}</dd>
                  </div>
                ) : null}
              </>
            )}
          </dl>
        )}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="flex items-center gap-2 text-body font-medium text-foreground"
          >
            Total
            <svg className={cn("size-5 transition-transform", !expanded && "rotate-180")} {...ICON_PROPS}>
              <path d="m6 15 6-6 6 6" />
            </svg>
          </button>
          <span className="text-action font-semibold text-foreground" data-testid="order-total">
            {formatRupiah(breakdown.total)}
          </span>
        </div>

        {isDirty && (
          <div className="flex items-center justify-between rounded-control bg-warning-subtle px-3 py-2">
            <span className="text-caption text-foreground">Perubahan belum disimpan</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDraftItems(order.items)}
                disabled={isBusy}
                className="text-caption font-semibold text-subtle hover:underline"
              >
                Urungkan
              </button>
              <button
                type="button"
                onClick={() => onSaveItems?.(order, draftItems)}
                disabled={isBusy}
                className="text-caption font-semibold text-primary hover:underline"
              >
                Simpan
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="large"
            className={cn(isReadOnly ? "flex-1" : "px-4")}
            onClick={() => onPrintReceipt?.(order)}
            disabled={isBusy || order.status === "Dibatalkan"}
          >
            Print
          </Button>
          {isPending && onProcess && (
            <Button
              variant="secondary"
              size="large"
              className="px-4"
              onClick={() => onProcess(order)}
              disabled={isBusy || isDirty}
              title={isDirty ? "Simpan perubahan item terlebih dahulu" : undefined}
            >
              Proses
            </Button>
          )}
          {isOpenBill && onPay && (
            <Button
              variant="primary"
              size="large"
              className="flex-1"
              onClick={() => onPay(order, isDirty ? draftItems : null)}
              disabled={isBusy}
            >
              Bayar
            </Button>
          )}
          {isProcessing && isPaid && onComplete && (
            <Button
              variant="primary"
              size="large"
              className="flex-1"
              onClick={() => onComplete(order)}
              disabled={isBusy}
            >
              Selesaikan
            </Button>
          )}
        </div>
      </div>

      <ItemNoteModal
        isOpen={Boolean(noteItem)}
        itemName={noteItem ? formatItemName(noteItem) : ""}
        initialNote={noteItem?.note ?? ""}
        initialDiscountPercent={noteItem?.discountPercent ?? 0}
        onSave={(note, discountPercent) => {
          setDraftItems((prev) =>
            prev.map((item) =>
              item.id === noteItemId
                ? { ...item, note: note || undefined, discountPercent: discountPercent || undefined }
                : item,
            ),
          )
          setNoteItemId(null)
        }}
        onClose={() => setNoteItemId(null)}
      />
    </aside>
  )
}
