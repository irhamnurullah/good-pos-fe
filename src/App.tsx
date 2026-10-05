import { useState, useEffect, useCallback } from "react"
import { AuthProvider, useAuth } from "@/contexts/auth-context"
import { LoginPage } from "@/components/pages/login-page"
import { PinPage } from "@/components/pages/pin-page"
import { KasirPage } from "@/components/pages/kasir-page"
import { PesananPage } from "@/components/pages/pesanan-page"
import { ProdukPage } from "@/components/pages/produk-page"
import type { OrderData } from "@/components/molecules/order-card"
import type { PaymentResult } from "@/components/molecules/payment-modal"
import {
  getOrdersApi,
  mapApiOrderToOrderData,
  type ApiOrder,
} from "@/lib/api"

export function AppContent() {
  const { user, isAuthenticated, isPinVerified, isLoading, logout } = useAuth()
  const [activeMenu, setActiveMenu] = useState<string>("cashier")
  const [orders, setOrders] = useState<OrderData[]>([])

  // Sinkronisasi data pesanan dari API backend hanya saat authenticated dan pin_verified true
  const loadOrders = useCallback(async () => {
    try {
      const apiOrders = await getOrdersApi()
      if (apiOrders) {
        setOrders(apiOrders.map(mapApiOrderToOrderData))
      }
    } catch (err) {
      console.error("Gagal memuat daftar pesanan dari server:", err)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated && isPinVerified) {
      loadOrders()
    }
  }, [isAuthenticated, isPinVerified, loadOrders])

  const handleOrderCreated = (
    orderOrPayment: PaymentResult | ApiOrder,
    createdApiOrder?: ApiOrder,
  ) => {
    if (createdApiOrder) {
      const mapped = mapApiOrderToOrderData(createdApiOrder)
      setOrders((prev) => [mapped, ...prev.filter((o) => o.id !== mapped.id)])
    } else if (
      orderOrPayment &&
      typeof orderOrPayment === "object" &&
      ("invoice" in orderOrPayment || "customer_name" in orderOrPayment)
    ) {
      const mapped = mapApiOrderToOrderData(orderOrPayment as ApiOrder)
      setOrders((prev) => [mapped, ...prev.filter((o) => o.id !== mapped.id)])
    } else {
      const payment = orderOrPayment as PaymentResult
      const newOrder: OrderData = {
        id: `ord-${Date.now()}`,
        orderNumber: `#${payment.transactionId}`,
        date: payment.date,
        diningOption: payment.diningOption as "Dine In" | "Take Away",
        customerName: payment.customerName || "Pelanggan",
        status: "Diproses",
        totalAmount: payment.totalAmount,
        paymentMethod: payment.paymentMethod,
        items: payment.items,
      }
      setOrders((prev) => [newOrder, ...prev])
    }

    // Refresh background dari API
    loadOrders().catch(() => {})
  }

  const handleSelectMenu = (menuId: string) => {
    if (menuId === "cashier" || menuId === "orders" || menuId === "products") {
      setActiveMenu(menuId)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-body text-subtle">
        Memuat sesi kasir...
      </div>
    )
  }

  // Jika belum login, tampilkan halaman Login.
  // Halaman Kasir, Pesanan, dan Produk tidak dapat diakses sebelum sesi ada.
  if (!isAuthenticated || !user) {
    return <LoginPage />
  }

  // Sudah login tetapi PIN belum diverifikasi: tampilkan PinPage.
  // Jangan panggil GET /order atau GET /product di state ini.
  if (!isPinVerified) {
    return <PinPage />
  }

  // Sesi aktif dan PIN terverifikasi: kasir terbuka dengan header nama & role dari profil
  if (activeMenu === "orders") {
    return (
      <PesananPage
        initialOrders={orders}
        onSelectMenu={handleSelectMenu}
        onOrdersChange={setOrders}
        userName={user.name}
        userRole={user.role}
        onLogout={logout}
      />
    )
  }

  if (activeMenu === "products") {
    return (
      <ProdukPage
        onSelectMenu={handleSelectMenu}
        userName={user.name}
        userRole={user.role}
        onLogout={logout}
      />
    )
  }

  return (
    <KasirPage
      onSelectMenu={handleSelectMenu}
      onOrderCreated={handleOrderCreated}
      userName={user.name}
      userRole={user.role}
      onLogout={logout}
    />
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
