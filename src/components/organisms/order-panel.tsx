import { useMemo, useState } from "react"
import { Badge } from "@/components/atoms/badge"
import { CancelOrderDialog } from "@/components/molecules/cancel-order-dialog"
import { CustomerModal } from "@/components/molecules/customer-modal"
import { OrderDiningOption, type DiningOption } from "@/components/molecules/order-dining-option"
import { OrderEmptyState } from "@/components/molecules/order-empty-state"
import { OrderItemRow, type OrderItem } from "@/components/molecules/order-item-row"
import { OrderSummaryFooter } from "@/components/molecules/order-summary-footer"
import { OrderTypeModal } from "@/components/molecules/order-type-modal"
import { TablePaxModal } from "@/components/molecules/table-pax-modal"
import { useTenant } from "@/contexts/tenant-context"
import { mapUiDiningOptionToApi } from "@/lib/api/mappers"
import { calcOrderTotals, type PricingSettings } from "@/lib/order-calc"
import { cn } from "@/lib/utils"

export type OrderPanelProps = {
  items: OrderItem[]
  diningOption?: DiningOption
  customerName?: string
  customerPhone?: string
  /** Catatan tipe order (Dine In/Takeaway → catatan, Delivery → platform). */
  typeNote?: string
  tableNumber?: string
  pax?: number
  onDiningOptionChange?: (val: DiningOption) => void
  onCustomerChange?: (val: string) => void
  /** Simpan dari modal "Data Pelanggan" (nama + nomor WhatsApp +62). */
  onCustomerInfoChange?: (name: string, phone: string) => void
  /** Simpan dari modal "Tipe Order". */
  onOrderTypeChange?: (option: DiningOption, note: string) => void
  /** Simpan dari modal "Pilih meja & pax". Bila kosong, baris meja disembunyikan. */
  onTableChange?: (table: string, pax: number | undefined) => void
  onIncreaseItem: (id: string) => void
  onDecreaseItem: (id: string) => void
  onEditItem?: (item: OrderItem) => void
  onSaveOrder?: () => void
  /** Proses sekarang, bayar di akhir. */
  onProcessOrder?: () => void
  onPayOrder?: () => void
  /** Konfirmasi "Batalkan pesanan?" → hapus semua detail & produk. */
  onCancelOrder?: () => void
  /** Hapus semua produk di keranjang. */
  onClearItems?: () => void
  /** Apakah tombol tambah item boleh aktif (mis. cek stok). */
  canIncreaseItem?: (item: OrderItem) => boolean
  isSubmitting?: boolean
  /** Override setting pajak (default dari profil usaha). */
  pricing?: PricingSettings
  className?: string
}

type OpenModal = "type" | "customer" | "table" | "cancel" | null

export function OrderPanel({
  items,
  diningOption: controlledDiningOption,
  customerName: controlledCustomerName,
  customerPhone,
  typeNote,
  tableNumber,
  pax,
  onDiningOptionChange,
  onCustomerChange,
  onCustomerInfoChange,
  onOrderTypeChange,
  onTableChange,
  onIncreaseItem,
  onDecreaseItem,
  onEditItem,
  onSaveOrder,
  onProcessOrder,
  onPayOrder,
  onCancelOrder,
  onClearItems,
  canIncreaseItem,
  isSubmitting = false,
  pricing: pricingOverride,
  className,
}: OrderPanelProps) {
  const { pricing: tenantPricing } = useTenant()
  const pricing = pricingOverride ?? tenantPricing

  const [internalDiningOption, setInternalDiningOption] = useState<DiningOption>("Dine In")
  const [internalCustomerName, setInternalCustomerName] = useState("")
  const [openModal, setOpenModal] = useState<OpenModal>(null)

  const diningOption = controlledDiningOption ?? internalDiningOption
  const customerName = controlledCustomerName ?? internalCustomerName

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)
  const totals = useMemo(
    () =>
      calcOrderTotals(
        items.map((i) => ({ price: i.price, quantity: i.quantity, discountPercent: i.discountPercent })),
        mapUiDiningOptionToApi(diningOption),
        pricing,
      ),
    [items, diningOption, pricing],
  )

  const handleOrderTypeSave = (option: DiningOption, note: string) => {
    if (onOrderTypeChange) onOrderTypeChange(option, note)
    else if (onDiningOptionChange) onDiningOptionChange(option)
    else setInternalDiningOption(option)
    setOpenModal(null)
  }

  const handleCustomerSave = (name: string, _table: string, phone?: string) => {
    if (onCustomerInfoChange) onCustomerInfoChange(name, phone ?? "")
    else if (onCustomerChange) onCustomerChange(name)
    else setInternalCustomerName(name)
    setOpenModal(null)
  }

  const hasContent =
    items.length > 0 || Boolean(customerName || customerPhone || typeNote || tableNumber || pax)

  return (
    <aside
      aria-label="Panel pesanan"
      className={cn(
        "flex h-full w-[388px] shrink-0 flex-col gap-1 border-l border-border bg-surface",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 bg-background p-4">
        <h2 className="text-title font-semibold text-foreground">Pesanan</h2>
        {onCancelOrder && hasContent && (
          <button
            type="button"
            onClick={() => setOpenModal("cancel")}
            className="rounded-input text-body font-semibold text-danger outline-none hover:underline focus-visible:ring-2 focus-visible:ring-danger/30"
          >
            Batalkan
          </button>
        )}
      </div>

      <OrderDiningOption
        diningOption={diningOption}
        customerName={customerName}
        customerPhone={customerPhone}
        typeNote={typeNote}
        tableNumber={tableNumber}
        pax={pax}
        onOpenOrderType={() => setOpenModal("type")}
        onOpenCustomer={() => setOpenModal("customer")}
        onOpenTable={onTableChange ? () => setOpenModal("table") : undefined}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
        <div className="flex items-center justify-between gap-2 p-4">
          <div className="flex items-center gap-2">
            <span className="text-action font-semibold text-foreground">Produk</span>
            <Badge variant="brand" size="small" className="min-w-6 justify-center">
              {totalQuantity}
            </Badge>
          </div>
          {onClearItems && items.length > 0 && (
            <button
              type="button"
              onClick={onClearItems}
              className="rounded-input text-body font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              Hapus Semua
            </button>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {items.length === 0 ? (
            <OrderEmptyState />
          ) : (
            <div className="flex flex-col">
              {items.map((item) => (
                <OrderItemRow
                  key={item.id}
                  item={item}
                  onIncrease={onIncreaseItem}
                  onDecrease={onDecreaseItem}
                  onEdit={onEditItem}
                  disableIncrease={canIncreaseItem ? !canIncreaseItem(item) : false}
                />
              ))}
            </div>
          )}
        </div>

        <OrderSummaryFooter
          total={items.length > 0 ? totals.total : 0}
          breakdown={
            items.length > 0
              ? {
                  subtotal: totals.subtotal,
                  discountTotal: totals.discountTotal,
                  serviceCharge: totals.serviceCharge,
                  tax: totals.tax,
                  taxPercent: pricing.taxPercent,
                  rounding: totals.rounding,
                }
              : undefined
          }
          isSubmitting={isSubmitting}
          onSave={onSaveOrder}
          onProcess={onProcessOrder}
          onPay={onPayOrder}
        />
      </div>

      <OrderTypeModal
        isOpen={openModal === "type"}
        initialOption={diningOption}
        initialNote={typeNote ?? ""}
        onSave={handleOrderTypeSave}
        onClose={() => setOpenModal(null)}
      />

      <CustomerModal
        isOpen={openModal === "customer"}
        initialName={customerName}
        initialPhone={customerPhone ?? ""}
        showTable={false}
        showPhone
        showCancel={false}
        saveLabel="Simpan"
        onSave={handleCustomerSave}
        onClose={() => setOpenModal(null)}
      />

      <TablePaxModal
        isOpen={openModal === "table"}
        initialTable={tableNumber ?? ""}
        initialPax={pax}
        onSave={(table, nextPax) => {
          onTableChange?.(table, nextPax)
          setOpenModal(null)
        }}
        onClose={() => setOpenModal(null)}
      />

      <CancelOrderDialog
        isOpen={openModal === "cancel"}
        onConfirm={() => {
          onCancelOrder?.()
          setOpenModal(null)
        }}
        onClose={() => setOpenModal(null)}
      />
    </aside>
  )
}
