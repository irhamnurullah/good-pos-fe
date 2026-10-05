import { useState, useEffect } from "react"
import { Header } from "@/components/organisms/header"
import { Sidebar } from "@/components/organisms/sidebar"
import { OrderListView } from "@/components/organisms/order-list-view"
import { OrderDetailPanel } from "@/components/organisms/order-detail-panel"
import { CustomerModal } from "@/components/molecules/customer-modal"
import { ReceiptModal } from "@/components/molecules/receipt-modal"
import { PaymentModal, type PaymentResult } from "@/components/molecules/payment-modal"
import type { OrderData, OrderStatus } from "@/components/molecules/order-card"
import {
  getOrdersApi,
  getOrderByIdApi,
  updateOrderStatusApi,
  updateOrderPaymentApi,
  mapApiOrderToOrderData,
  mapUiPaymentMethodToApi,
} from "@/lib/api"
import { cn } from "@/lib/utils"

export const INITIAL_ORDERS: OrderData[] = [
  {
    id: "ord-1",
    orderNumber: "#ORD-1001",
    date: "19 Ags 2026, 17:52",
    diningOption: "Dine In",
    customerName: "Budi Santoso",
    tableNumber: "04",
    status: "Diproses",
    totalAmount: 68000,
    paymentMethod: "Tunai",
    items: [
      { id: "i1", name: "Iced Matcha", price: 25000, quantity: 2, note: "Less ice, sedikit gula" },
      { id: "i2", name: "Roti Bakar Cokelat", price: 18000, quantity: 1 },
    ],
  },
  {
    id: "ord-2",
    orderNumber: "#ORD-1002",
    date: "19 Ags 2026, 18:05",
    diningOption: "Take Away",
    customerName: "Siti Rahma",
    status: "Diproses",
    totalAmount: 49000,
    paymentMethod: "QRIS",
    items: [
      { id: "i3", name: "Croissant Butter", price: 24000, quantity: 1 },
      { id: "i4", name: "Iced Matcha", price: 25000, quantity: 1 },
    ],
  },
  {
    id: "ord-3",
    orderNumber: "#ORD-1003",
    date: "19 Ags 2026, 17:30",
    diningOption: "Dine In",
    customerName: "Rian Pratama",
    tableNumber: "02",
    status: "Selesai",
    totalAmount: 95000,
    paymentMethod: "Transfer/Bank",
    items: [
      { id: "i5", name: "Matcha Mille Crepes", price: 35000, quantity: 2 },
      { id: "i6", name: "Iced Matcha", price: 25000, quantity: 1 },
    ],
  },
  {
    id: "ord-4",
    orderNumber: "#ORD-1004",
    date: "19 Ags 2026, 17:15",
    diningOption: "Take Away",
    customerName: "Dewi Lestari",
    status: "Selesai",
    totalAmount: 32000,
    paymentMethod: "Tunai",
    items: [
      { id: "i7", name: "Cheesecake Slice", price: 32000, quantity: 1 },
    ],
  },
]

export type PesananPageProps = {
  initialOrders?: OrderData[]
  skipInitialFetch?: boolean
  onSelectMenu?: (menuId: string) => void
  onOrdersChange?: (orders: OrderData[]) => void
  userName?: string
  userRole?: string
  onLogout?: () => void
  className?: string
}

export function PesananPage({
  initialOrders = INITIAL_ORDERS,
  skipInitialFetch = false,
  onSelectMenu,
  onOrdersChange,
  userName,
  userRole,
  onLogout,
  className,
}: PesananPageProps) {
  const [orders, setOrders] = useState<OrderData[]>(() =>
    initialOrders.length > 0 ? initialOrders : INITIAL_ORDERS,
  )
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    () => (initialOrders.length > 0 ? initialOrders[0].id : INITIAL_ORDERS[0]?.id || ""),
  )
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<OrderData | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [editingOrder, setEditingOrder] = useState<OrderData | null>(null)
  const [payingDraftOrder, setPayingDraftOrder] = useState<OrderData | null>(null)
  const [receiptOrder, setReceiptOrder] = useState<PaymentResult | null>(null)
  const [notification, setNotification] = useState<string | null>(null)

  const showNotification = (msg: string) => {
    setNotification(msg)
    setTimeout(() => setNotification(null), 3000)
  }

  // Sinkronisasi jika initialOrders dari parent diperbarui
  useEffect(() => {
    if (initialOrders && initialOrders.length > 0) {
      setOrders(initialOrders)
      setSelectedOrderId((prev) => {
        const exists = initialOrders.some((o) => o.id === prev)
        return exists ? prev : initialOrders[0].id
      })
    }
  }, [initialOrders])

  // 1. Membaca daftar pesanan dari server (GET /order)
  useEffect(() => {
    if (skipInitialFetch) return

    let isMounted = true
    getOrdersApi()
      .then((apiOrders) => {
        if (isMounted && apiOrders) {
          const mappedOrders = apiOrders.map(mapApiOrderToOrderData)
          setOrders(mappedOrders)
          onOrdersChange?.(mappedOrders)
          if (mappedOrders.length > 0) {
            setSelectedOrderId((prev) => {
              const exists = mappedOrders.some((o) => o.id === prev)
              return exists ? prev : mappedOrders[0].id
            })
          }
        }
      })
      .catch((err) => {
        console.error("Gagal memuat daftar pesanan dari server:", err)
      })

    return () => {
      isMounted = false
    }
  }, [skipInitialFetch, onOrdersChange])

  // 2. Membaca detail lengkap pesanan aktif (GET /order/:id)
  useEffect(() => {
    if (!selectedOrderId || skipInitialFetch) return

    let isMounted = true
    getOrderByIdApi(selectedOrderId)
      .then((apiOrder) => {
        if (isMounted && apiOrder) {
          const mapped = mapApiOrderToOrderData(apiOrder)
          const detail: OrderData = {
            ...mapped,
            id: selectedOrderId,
          }
          setSelectedOrderDetail(detail)
          setOrders((prev) =>
            prev.map((o) => (o.id === selectedOrderId ? detail : o)),
          )
        }
      })
      .catch((err) => {
        console.error(`Gagal memuat detail pesanan #${selectedOrderId}:`, err)
      })

    return () => {
      isMounted = false
    }
  }, [selectedOrderId, skipInitialFetch])

  const selectedOrder =
    (selectedOrderDetail &&
      (selectedOrderDetail.id === selectedOrderId ||
        selectedOrderDetail.orderNumber ===
          orders.find((o) => o.id === selectedOrderId)?.orderNumber))
      ? selectedOrderDetail
      : orders.find((o) => o.id === selectedOrderId) || null

  // 3. Ubah status pesanan memakai PATCH /order/:id/status
  //    dan pembayaran draft menyusul lewat PATCH status ke paid, lalu PATCH /order/:id/payment
  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    const target = orders.find((o) => o.id === orderId) || selectedOrder

    try {
      if (newStatus === "Selesai") {
        await updateOrderStatusApi(orderId, "completed")
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: "Selesai" } : o)),
        )
        if (selectedOrderDetail && selectedOrderDetail.id === orderId) {
          setSelectedOrderDetail({ ...selectedOrderDetail, status: "Selesai" })
        }
        showNotification("Status pesanan berhasil diperbarui menjadi Selesai.")
      } else if (newStatus === "Diproses") {
        // Alur pembayaran draft menyusul:
        // Langkah 1: PATCH status ke 'paid'
        await updateOrderStatusApi(orderId, "paid")

        // Langkah 2: PATCH payment
        const defaultMethod =
          target?.paymentMethod && target.paymentMethod !== "-"
            ? mapUiPaymentMethodToApi(target.paymentMethod) || "cash"
            : "cash"

        await updateOrderPaymentApi(orderId, {
          method_payment: defaultMethod,
          amount_paid: target?.totalAmount || 0,
          change_amount: 0,
        })

        // Ambil data terbaru dari GET /order/:id
        const fresh = await getOrderByIdApi(orderId)
        const mappedFresh: OrderData = {
          ...mapApiOrderToOrderData(fresh),
          id: orderId,
        }

        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? mappedFresh : o)),
        )
        setSelectedOrderDetail(mappedFresh)
        showNotification("Pesanan berhasil diproses dan pembayaran tercatat.")
      }
    } catch (err) {
      console.error("Gagal memperbarui status pesanan:", err)
      showNotification(
        err instanceof Error ? err.message : "Gagal memperbarui status pesanan.",
      )
    }
  }

  // Pembayaran draft pesanan melalui PaymentModal
  const handleCompleteDraftPayment = async (result: PaymentResult) => {
    if (!payingDraftOrder) return

    try {
      // 1. PATCH status ke paid
      await updateOrderStatusApi(payingDraftOrder.id, "paid")

      // 2. PATCH /order/:id/payment
      await updateOrderPaymentApi(payingDraftOrder.id, {
        method_payment: mapUiPaymentMethodToApi(result.paymentMethod) || "cash",
        amount_paid: result.amountPaid,
        change_amount: result.change,
        bank_name: result.bankName,
      })

      // 3. Ambil data pesanan terbaru via GET /order/:id
      const fresh = await getOrderByIdApi(payingDraftOrder.id)
      const mappedFresh: OrderData = {
        ...mapApiOrderToOrderData(fresh),
        id: payingDraftOrder.id,
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === payingDraftOrder.id ? mappedFresh : o)),
      )
      setSelectedOrderDetail(mappedFresh)
      setPayingDraftOrder(null)

      setReceiptOrder(result)
      showNotification("Pembayaran pesanan draft berhasil diselesaikan!")
    } catch (err) {
      console.error("Gagal menyelesaikan pembayaran draft:", err)
      showNotification(
        err instanceof Error
          ? err.message
          : "Gagal menyelesaikan pembayaran draft.",
      )
    }
  }

  const handleSaveCustomer = (name: string, table: string) => {
    if (!editingOrder) return
    setOrders((prev) =>
      prev.map((o) =>
        o.id === editingOrder.id
          ? { ...o, customerName: name, tableNumber: table || undefined }
          : o,
      ),
    )
    if (selectedOrderDetail && selectedOrderDetail.id === editingOrder.id) {
      setSelectedOrderDetail({
        ...selectedOrderDetail,
        customerName: name,
        tableNumber: table || undefined,
      })
    }
    setEditingOrder(null)
    showNotification("Data pelanggan berhasil diperbarui.")
  }

  const handlePrintReceipt = (order: OrderData) => {
    const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0)
    const totalDiscount = Math.max(0, subtotal - order.totalAmount)

    const paymentResult: PaymentResult = {
      transactionId: order.orderNumber,
      date: order.date,
      items: order.items,
      diningOption: order.diningOption,
      customerName: order.customerName,
      subtotal,
      totalDiscount,
      totalAmount: order.totalAmount,
      paymentMethod: (order.paymentMethod as "Tunai" | "QRIS" | "Transfer/Bank") || "Tunai",
      amountPaid: order.totalAmount,
      change: 0,
    }

    setReceiptOrder(paymentResult)
  }

  return (
    <div
      className={cn(
        "flex h-screen w-screen overflow-hidden bg-surface-alt font-sans text-foreground",
        className,
      )}
    >
      <Sidebar
        activeId="orders"
        collapsed={sidebarCollapsed}
        onSelectMenu={onSelectMenu}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onLogout={onLogout}
      />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          title="Pesanan"
          userName={userName}
          userRole={userRole}
          onLogout={onLogout}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        />

        <div className="flex h-[calc(100vh-68px)] min-h-0 w-full overflow-hidden">
          {notification && (
            <div className="absolute top-20 right-96 z-40 rounded-control bg-foreground px-4 py-2 text-body text-background shadow-lg transition-opacity">
              {notification}
            </div>
          )}

          <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
            <OrderListView
              orders={orders}
              selectedOrderId={selectedOrderId}
              onSelectOrder={(ord) => {
                setSelectedOrderId(ord.id)
                setSelectedOrderDetail(ord)
              }}
            />
          </main>

          <OrderDetailPanel
            order={selectedOrder}
            onUpdateStatus={handleUpdateStatus}
            onEditCustomer={(ord) => setEditingOrder(ord)}
            onPrintReceipt={handlePrintReceipt}
          />
        </div>
      </div>

      {/* Pop-up Data Pelanggan */}
      <CustomerModal
        isOpen={Boolean(editingOrder)}
        initialName={editingOrder?.customerName || ""}
        initialTable={editingOrder?.tableNumber || ""}
        onSave={handleSaveCustomer}
        onClose={() => setEditingOrder(null)}
      />

      {/* Modal Pembayaran Draft Pesanan */}
      {payingDraftOrder && (
        <PaymentModal
          isOpen={Boolean(payingDraftOrder)}
          items={payingDraftOrder.items}
          diningOption={payingDraftOrder.diningOption}
          customerName={payingDraftOrder.customerName}
          onSuccess={handleCompleteDraftPayment}
          onClose={() => setPayingDraftOrder(null)}
        />
      )}

      {/* Modal Preview Struk */}
      <ReceiptModal
        isOpen={Boolean(receiptOrder)}
        data={receiptOrder}
        onNewTransaction={() => setReceiptOrder(null)}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  )
}
