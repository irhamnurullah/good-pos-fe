import { useState, useEffect, useCallback, useMemo } from "react"
import { AuthProvider, useAuth } from "@/contexts/auth-context"
import { TenantProvider } from "@/contexts/tenant-context"
import { NavBadgesContext } from "@/contexts/nav-context"
import { canAccessMenu, defaultMenuForRole, type MenuId } from "@/lib/permissions"
import { DashboardPage } from "@/components/pages/dashboard-page"
import { TransaksiPage } from "@/components/pages/transaksi-page"
import { InventoriPage } from "@/components/pages/inventori-page"
import { LaporanPage } from "@/components/pages/laporan-page"
import { PenggunaPage } from "@/components/pages/pengguna-page"
import { ProfilPage } from "@/components/pages/profil-page"
import { LoginPage } from "@/components/pages/login-page"
import { PinPage } from "@/components/pages/pin-page"
import { KasirPage } from "@/components/pages/kasir-page"
import { PesananPage } from "@/components/pages/pesanan-page"
import { ProdukPage } from "@/components/pages/produk-page"
import type { OrderData } from "@/components/molecules/order-card"
import {
  getOrdersApi,
  mapApiOrderToOrderData,
  type ApiOrder,
} from "@/lib/api"

export function AppContent() {
  const { user, isAuthenticated, isPinVerified, isLoading, logout } = useAuth()
  const [activeMenu, setActiveMenu] = useState<MenuId>("cashier")
  const [orders, setOrders] = useState<OrderData[]>([])
  // Pesanan Ditahan yang dilanjutkan di Kasir (tambah produk)
  const [continueOrder, setContinueOrder] = useState<OrderData | null>(null)
  const role = user?.role
  const clearContinueOrder = useCallback(() => setContinueOrder(null), [])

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

  // Setelah PIN: buka menu default sesuai peran (Kasir → kasir; lainnya → dashboard)
  useEffect(() => {
    if (isAuthenticated && isPinVerified) {
      setActiveMenu(defaultMenuForRole(role))
    }
  }, [isAuthenticated, isPinVerified, role])

  const navBadges = useMemo(
    // Pesanan aktif yang belum lunas (ditahan + open bill)
    () => ({
      orders: orders.filter(
        (o) => !o.isPaid && (o.status === "Menunggu" || o.status === "Diproses"),
      ).length,
    }),
    [orders],
  )

  // Kasir memanggil dengan ApiOrder hasil POST /order (Simpan maupun Bayar)
  const handleOrderCreated = (_order: unknown, createdApiOrder?: ApiOrder) => {
    if (createdApiOrder) {
      const mapped = mapApiOrderToOrderData(createdApiOrder)
      setOrders((prev) => [mapped, ...prev.filter((o) => o.orderNumber !== mapped.orderNumber)])
    }
    // Refresh background dari API
    loadOrders().catch(() => {})
  }

  const handleSelectMenu = (menuId: string) => {
    if (canAccessMenu(role, menuId as MenuId)) {
      setActiveMenu(menuId as MenuId)
      // Muat ulang pesanan saat kembali ke Pesanan agar sinkron dengan perubahan dari halaman lain
      if (menuId === "orders") loadOrders().catch(() => {})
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

  // Sesi aktif dan PIN terverifikasi: render halaman sesuai menu (dibatasi peran)
  const pageProps = {
    onSelectMenu: handleSelectMenu,
    userName: user.name,
    userRole: user.role,
    onLogout: logout,
  }
  const menu = canAccessMenu(role, activeMenu) ? activeMenu : "cashier"

  let page
  switch (menu) {
    case "orders":
      page = (
        <PesananPage
          initialOrders={orders}
          onOrdersChange={setOrders}
          onContinueOrder={(order) => {
            setContinueOrder(order)
            setActiveMenu("cashier")
          }}
          {...pageProps}
        />
      )
      break
    case "products":
      page = <ProdukPage {...pageProps} />
      break
    case "dashboard":
      page = <DashboardPage {...pageProps} />
      break
    case "transactions":
      page = <TransaksiPage {...pageProps} />
      break
    case "inventory":
      page = <InventoriPage {...pageProps} />
      break
    case "reports":
      page = <LaporanPage {...pageProps} />
      break
    case "users":
      page = <PenggunaPage {...pageProps} />
      break
    case "profile":
      page = <ProfilPage {...pageProps} />
      break
    default:
      page = (
        <KasirPage
          onOrderCreated={handleOrderCreated}
          continueOrder={continueOrder}
          onContinueOrderLoaded={clearContinueOrder}
          {...pageProps}
        />
      )
  }

  return <NavBadgesContext.Provider value={navBadges}>{page}</NavBadgesContext.Provider>
}

function TenantGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isPinVerified } = useAuth()
  return <TenantProvider enabled={isAuthenticated && isPinVerified}>{children}</TenantProvider>
}

export default function App() {
  return (
    <AuthProvider>
      <TenantGate>
        <AppContent />
      </TenantGate>
    </AuthProvider>
  )
}
