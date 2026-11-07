import { useCallback, useEffect, useRef, useState } from "react"
import { KasirLayout } from "@/components/templates/kasir-layout"
import { OrderListView } from "@/components/organisms/order-list-view"
import { OrderDetailPanel } from "@/components/organisms/order-detail-panel"
import { ConfirmDialog } from "@/components/molecules/confirm-dialog"
import { OrderInfoModal, type OrderInfoValues } from "@/components/molecules/order-info-modal"
import { ReceiptModal } from "@/components/molecules/receipt-modal"
import { PaymentModal, type PaymentResult } from "@/components/molecules/payment-modal"
import type { OrderData, OrderLineItem } from "@/components/molecules/order-card"
import { formatItemName } from "@/components/molecules/order-helpers"
import { orderToReceiptData } from "@/components/molecules/order-receipt"
import {
  cancelOrderApi,
  getOrderByIdApi,
  getOrdersApi,
  mapApiOrderToOrderData,
  mapUiDiningOptionToApi,
  mapUiPaymentMethodToApi,
  payDraftOrderApi,
  replaceOrderItemsApi,
  updateOrderDetailsApi,
  updateOrderStatusApi,
  type UpdateOrderDetailsInput,
} from "@/lib/api"

const EMPTY_ORDERS: OrderData[] = []

export type PesananPageProps = {
  initialOrders?: OrderData[]
  skipInitialFetch?: boolean
  onSelectMenu?: (menuId: string) => void
  onOrdersChange?: (orders: OrderData[]) => void
  /** Buka pesanan Ditahan di Kasir untuk menambah produk. */
  onContinueOrder?: (order: OrderData) => void
  userName?: string
  userRole?: string
  onLogout?: () => void
  className?: string
}

function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback
}

/** Item pesanan → payload PUT /order/:id/items. */
function toItemsPayload(items: OrderLineItem[]) {
  return items.map((item) => ({
    product_id: item.productId as string,
    variant_id: item.variantId,
    qty: item.quantity,
    discount_percent: item.discountPercent ?? 0,
    notes: item.note,
  }))
}

export function PesananPage({
  initialOrders = EMPTY_ORDERS,
  skipInitialFetch = false,
  onSelectMenu,
  onOrdersChange,
  onContinueOrder,
  userName,
  userRole,
  onLogout,
  className,
}: PesananPageProps) {
  const [orders, setOrders] = useState<OrderData[]>(initialOrders)
  // ID terenkripsi berubah di tiap respons → pesanan aktif dicocokkan lewat nomor invoice
  const [selectedNumber, setSelectedNumber] = useState<string>(
    () => initialOrders[0]?.orderNumber ?? "",
  )
  const [isLoading, setIsLoading] = useState(!skipInitialFetch)
  const [isBusy, setIsBusy] = useState(false)
  const [infoOrder, setInfoOrder] = useState<OrderData | null>(null)
  const [cancelTarget, setCancelTarget] = useState<OrderData | null>(null)
  const [payTarget, setPayTarget] = useState<OrderData | null>(null)
  const [receipt, setReceipt] = useState<PaymentResult | null>(null)
  const [receiptTitle, setReceiptTitle] = useState<string | undefined>(undefined)
  const [payError, setPayError] = useState<string | null>(null)
  const [notification, setNotification] = useState<string | null>(null)

  const ordersRef = useRef(orders)
  ordersRef.current = orders
  const onOrdersChangeRef = useRef(onOrdersChange)
  onOrdersChangeRef.current = onOrdersChange
  const notifTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showNotification = useCallback((msg: string) => {
    setNotification(msg)
    if (notifTimer.current) clearTimeout(notifTimer.current)
    notifTimer.current = setTimeout(() => setNotification(null), 3500)
  }, [])

  useEffect(() => () => {
    if (notifTimer.current) clearTimeout(notifTimer.current)
  }, [])

  const commitOrders = useCallback((next: OrderData[]) => {
    ordersRef.current = next
    setOrders(next)
    onOrdersChangeRef.current?.(next)
  }, [])

  /** Ganti satu pesanan di daftar (dicocokkan via nomor invoice). */
  const upsertOrder = useCallback(
    (fresh: OrderData) => {
      const prev = ordersRef.current
      const exists = prev.some((o) => o.orderNumber === fresh.orderNumber)
      commitOrders(
        exists
          ? prev.map((o) => (o.orderNumber === fresh.orderNumber ? fresh : o))
          : [fresh, ...prev],
      )
    },
    [commitOrders],
  )

  // Sinkronisasi bila daftar dari parent (App) diperbarui
  useEffect(() => {
    if (initialOrders.length === 0) return
    ordersRef.current = initialOrders
    setOrders(initialOrders)
    setSelectedNumber((prev) =>
      initialOrders.some((o) => o.orderNumber === prev) ? prev : initialOrders[0].orderNumber,
    )
  }, [initialOrders])

  // 1. Daftar pesanan (GET /order)
  useEffect(() => {
    if (skipInitialFetch) return
    let isMounted = true
    setIsLoading(true)
    getOrdersApi()
      .then((apiOrders) => {
        if (!isMounted) return
        const mapped = (apiOrders ?? []).map(mapApiOrderToOrderData)
        commitOrders(mapped)
        setSelectedNumber((prev) =>
          mapped.some((o) => o.orderNumber === prev) ? prev : (mapped[0]?.orderNumber ?? ""),
        )
      })
      .catch((err) => {
        console.error("Gagal memuat daftar pesanan:", err)
        if (isMounted) showNotification(errorMessage(err, "Gagal memuat daftar pesanan."))
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => {
      isMounted = false
    }
  }, [skipInitialFetch, commitOrders, showNotification])

  // 2. Detail lengkap pesanan aktif (GET /order/:id)
  useEffect(() => {
    if (!selectedNumber || skipInitialFetch) return
    const target = ordersRef.current.find((o) => o.orderNumber === selectedNumber)
    if (!target) return
    let isMounted = true
    getOrderByIdApi(target.id)
      .then((apiOrder) => {
        if (isMounted && apiOrder) upsertOrder(mapApiOrderToOrderData(apiOrder))
      })
      .catch((err) => console.error(`Gagal memuat detail pesanan ${selectedNumber}:`, err))
    return () => {
      isMounted = false
    }
  }, [selectedNumber, skipInitialFetch, upsertOrder])

  const selectedOrder = orders.find((o) => o.orderNumber === selectedNumber) ?? null

  /** Ambil data terbaru satu pesanan dari server lalu perbarui daftar. */
  const refreshOrder = async (order: OrderData): Promise<OrderData> => {
    const fresh = mapApiOrderToOrderData(await getOrderByIdApi(order.id))
    upsertOrder(fresh)
    return fresh
  }

  /** Jalankan aksi async dengan status sibuk + notifikasi error. */
  const runAction = async <T,>(
    action: () => Promise<T>,
    fallbackError: string,
    onError?: (message: string) => void,
  ) => {
    setIsBusy(true)
    try {
      return await action()
    } catch (err) {
      console.error(fallbackError, err)
      const message = errorMessage(err, fallbackError)
      showNotification(message)
      onError?.(message)
      return undefined
    } finally {
      setIsBusy(false)
    }
  }

  const handleSaveItems = async (order: OrderData, items: OrderLineItem[]) => {
    const fresh = await runAction(async () => {
      await replaceOrderItemsApi(order.id, toItemsPayload(items))
      return refreshOrder(order)
    }, "Gagal menyimpan perubahan item pesanan.")
    if (fresh) showNotification("Perubahan pesanan berhasil disimpan.")
    return fresh
  }

  const handlePay = async (order: OrderData, editedItems: OrderLineItem[] | null) => {
    let target: OrderData | undefined = order
    if (editedItems) target = await handleSaveItems(order, editedItems)
    if (target) {
      setPayError(null)
      setPayTarget(target)
    }
  }

  const handlePaymentSuccess = async (result: PaymentResult) => {
    const order = payTarget
    if (!order) return
    const method = mapUiPaymentMethodToApi(result.paymentMethod) ?? "cash"
    setPayError(null)
    const fresh = await runAction(async () => {
      await payDraftOrderApi(order.id, {
        method_payment: method,
        // Non-tunai dibayar pas sesuai total server; tunai memakai nominal yang diterima
        amount_paid: method === "cash" ? result.amountPaid : order.totalAmount,
        bank_name: result.bankName,
      })
      return refreshOrder(order)
    }, "Gagal memproses pembayaran pesanan.", setPayError)
    if (!fresh) return
    setPayTarget(null)
    setReceiptTitle(undefined)
    setReceipt(orderToReceiptData(fresh))
    showNotification("Pembayaran pesanan berhasil.")
  }

  const handleComplete = async (order: OrderData) => {
    const fresh = await runAction(async () => {
      await updateOrderStatusApi(order.id, "completed")
      return refreshOrder(order)
    }, "Gagal menyelesaikan pesanan.")
    if (fresh) showNotification("Pesanan ditandai selesai.")
  }

  /** Proses pesanan Ditahan tanpa menunggu pembayaran (bayar di akhir). Stok dipotong server. */
  const handleProcess = async (order: OrderData) => {
    const fresh = await runAction(async () => {
      await updateOrderStatusApi(order.id, "processing")
      return refreshOrder(order)
    }, "Gagal memproses pesanan.")
    if (fresh) showNotification(`${order.orderNumber} diproses. Pembayaran bisa dilakukan di akhir.`)
  }

  const handleConfirmCancel = async () => {
    const order = cancelTarget
    if (!order) return
    const fresh = await runAction(async () => {
      await cancelOrderApi(order.id)
      return refreshOrder(order)
    }, "Gagal membatalkan pesanan.")
    setCancelTarget(null)
    if (fresh) showNotification("Pesanan berhasil dibatalkan.")
  }

  const handleSaveInfo = async (values: OrderInfoValues) => {
    const order = infoOrder
    if (!order) return
    // Tipe order (mempengaruhi service charge) hanya bisa diubah selama belum lunas
    const canChangeType = !order.isPaid
    const dineIn = values.diningOption === "Dine In"
    const payload: UpdateOrderDetailsInput = {
      customer_name: values.customerName,
      customer_phone: values.customerPhone.trim() || undefined,
      table_number: dineIn ? values.tableNumber.trim() || undefined : undefined,
      pax: dineIn && values.pax ? Number(values.pax) : undefined,
      delivery_platform:
        values.diningOption === "Delivery" ? values.deliveryPlatform.trim() || undefined : undefined,
      notes: values.notes.trim() || undefined,
    }
    if (canChangeType && values.diningOption !== order.diningOption) {
      payload.type_order = mapUiDiningOptionToApi(values.diningOption)
    }
    const fresh = await runAction(async () => {
      await updateOrderDetailsApi(order.id, payload)
      return refreshOrder(order)
    }, "Gagal menyimpan data pesanan.")
    if (!fresh) return
    setInfoOrder(null)
    showNotification("Data pesanan berhasil diperbarui.")
  }

  return (
    <KasirLayout
      headerTitle="Pesanan"
      activeMenu="orders"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
      className={className}
      orderPanel={
        <OrderDetailPanel
          order={selectedOrder}
          isBusy={isBusy}
          onSaveItems={handleSaveItems}
          onPay={handlePay}
          onComplete={handleComplete}
          onProcess={handleProcess}
          onCancel={(order) => setCancelTarget(order)}
          onEditInfo={(order) => setInfoOrder(order)}
          onContinue={onContinueOrder}
          onPrintReceipt={(order) => {
            setReceiptTitle(order.isPaid ? "Struk Pesanan" : "Tagihan Sementara")
            setReceipt(orderToReceiptData(order))
          }}
        />
      }
    >
      <OrderListView
        orders={orders}
        isLoading={isLoading}
        selectedOrderNumber={selectedNumber}
        onSelectOrder={(order) => setSelectedNumber(order.orderNumber)}
      />

      {notification && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-control bg-foreground px-4 py-2 text-body text-background shadow-lg"
        >
          {notification}
        </div>
      )}

      <OrderInfoModal
        isOpen={Boolean(infoOrder)}
        order={infoOrder}
        canChangeType={Boolean(infoOrder) && !infoOrder?.isPaid}
        isSaving={isBusy}
        onSave={handleSaveInfo}
        onClose={() => setInfoOrder(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        tone="danger"
        title="Batalkan pesanan?"
        description={
          cancelTarget?.status === "Diproses"
            ? `Pesanan ${cancelTarget.orderNumber} sedang diproses${cancelTarget.isPaid ? " dan sudah dibayar" : ""}. Stok produk akan dikembalikan.`
            : `Pesanan ${cancelTarget?.orderNumber ?? ""} akan dibatalkan dan tidak dapat diubah lagi.`
        }
        confirmLabel="Ya, Batalkan"
        isLoading={isBusy}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />

      {payTarget && (
        <PaymentModal
          isOpen
          items={payTarget.items.map((item) => ({
            id: item.id,
            name: formatItemName(item),
            price: item.price,
            quantity: item.quantity,
            note: item.note,
            discountPercent: item.discountPercent,
          }))}
          diningOption={payTarget.diningOption}
          customerName={payTarget.customerName}
          tableNumber={payTarget.tableNumber}
          totals={{
            subtotal: payTarget.subtotal,
            discountTotal: payTarget.discountTotal,
            serviceCharge: payTarget.serviceCharge,
            tax: payTarget.taxAmount,
            rounding: payTarget.rounding,
            total: payTarget.totalAmount,
          }}
          isSubmitting={isBusy}
          errorMessage={payError}
          onSuccess={handlePaymentSuccess}
          onClose={() => setPayTarget(null)}
        />
      )}

      <ReceiptModal
        isOpen={Boolean(receipt)}
        data={receipt}
        title={receiptTitle}
        newTransactionLabel="Tutup"
        onNewTransaction={() => setReceipt(null)}
        onClose={() => setReceipt(null)}
      />
    </KasirLayout>
  )
}
