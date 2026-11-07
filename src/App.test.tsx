import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"
import App from "./App"
import * as authApi from "@/lib/api/auth"
import * as productsApi from "@/lib/api/products"
import * as ordersApi from "@/lib/api/orders"
import * as categoriesApi from "@/lib/api/categories"
import * as tenantApi from "@/lib/api/tenant"
import * as inventoryApi from "@/lib/api/inventory"
import * as reportsApi from "@/lib/api/reports"
import { tokenStorage } from "@/lib/api/client"

const mockOrders = [
  {
    id: "ord-1",
    customer_name: "Budi Santoso",
    type_order: "dine-in",
    table_number: "04",
    status: "paid",
    method_payment: "cash",
    payment_amount: 68000,
    invoice: "#ORD-1001",
    created_at: "2026-08-19T17:52:00.000Z",
    updated_at: "2026-08-19T17:52:00.000Z",
    transaction_order: [
      {
        id: "t1",
        product_id: "p1",
        qty: 2,
        total_price: 50000,
        master_product: {
          id: "p1",
          name: "Iced Matcha",
          master_price: [{ price: 25000 }],
        },
      },
    ],
  },
]

describe("App", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
    vi.spyOn(productsApi, "getProductsApi").mockResolvedValue([])
    vi.spyOn(categoriesApi, "getCategoriesApi").mockResolvedValue([])
    vi.spyOn(tenantApi, "getTenantProfileApi").mockResolvedValue({
      id: "t-1",
      name: "Kopi Rembulan",
      initials: "KO",
      tax_percent: 11,
      service_charge_percent: 5,
      service_dine_in_only: true,
      rounding_unit: 100,
    })
    vi.spyOn(inventoryApi, "getInventoryApi").mockResolvedValue({
      items: [],
      summary: { total: 0, low_count: 0, out_count: 0, categories: [] },
    })
    vi.spyOn(ordersApi, "getOrdersApi").mockResolvedValue(
      mockOrders as unknown as ordersApi.ApiOrder[],
    )
    vi.spyOn(ordersApi, "getOrderByIdApi").mockImplementation(async (id) => {
      return (mockOrders.find((o) => o.id === id) ||
        mockOrders[0]) as unknown as ordersApi.ApiOrder
    })
  })

  it("merender LoginPage ketika belum ada sesi dan tidak merender Kasir/Pesanan/Produk", () => {
    render(<App />)

    // Pengguna harus melihat form Login
    expect(screen.getByRole("heading", { name: "Kopi Rembulan" })).toBeInTheDocument()
    expect(screen.getByLabelText("Email Kasir")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Masuk ke Kasir" })).toBeInTheDocument()

    // Halaman utama kasir tidak boleh muncul sebelum login
    expect(screen.queryByRole("heading", { name: "Kasir" })).not.toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Pesanan" })).not.toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Produk" })).not.toBeInTheDocument()
  })

  it("melakukan login email, tampil ke PinPage, verifikasi PIN, lalu kasir terbuka dan berpindah antar menu", async () => {
    const unverifiedToken = authApi.createMockJwt({ pin_verified: false })
    const verifiedToken = authApi.createMockJwt({ pin_verified: true })

    vi.spyOn(authApi, "loginApi").mockResolvedValue({
      access_token: unverifiedToken,
      user: { id: "u-1", name: "Ayu Lestari", email: "kasir@pos.com" },
    })
    vi.spyOn(authApi, "verifyPinApi").mockResolvedValue({
      access_token: verifiedToken,
      user: { id: "u-1", name: "Ayu Lestari", email: "kasir@pos.com", role: "Kasir" },
    })
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "u-1",
      name: "Ayu Lestari",
      email: "kasir@pos.com",
      role: "Kasir",
      tenant: {
        id: "t-1",
        name: "Kopi Rembulan",
        initials: "KO",
      },
    })

    render(<App />)

    // 1. Isi kredensial login email + password
    const emailInput = screen.getByLabelText("Email Kasir")
    const passInput = screen.getByLabelText("Kata Sandi")
    fireEvent.change(emailInput, { target: { value: "kasir@pos.com" } })
    fireEvent.change(passInput, { target: { value: "kasir123" } })

    const submitBtn = screen.getByRole("button", { name: "Masuk ke Kasir" })
    fireEvent.click(submitBtn)

    // 2. Setelah login email sukses, halaman PIN kasir tampil
    await waitFor(() => {
      expect(
        screen.getByText("Masukkan PIN pemilik untuk membuka kasir"),
      ).toBeInTheDocument()
      expect(screen.getByText("KO")).toBeInTheDocument()
    })

    // Pada state ini, kasir belum terbuka dan getOrdersApi belum dipanggil
    expect(screen.queryByRole("heading", { name: "Kasir" })).not.toBeInTheDocument()

    // 3. Masukkan 4 digit PIN kasir lewat keypad
    const btn3 = screen.getByRole("button", { name: "Angka 3" })
    const btn4 = screen.getByRole("button", { name: "Angka 4" })
    const btn5 = screen.getByRole("button", { name: "Angka 5" })
    const btn6 = screen.getByRole("button", { name: "Angka 6" })

    fireEvent.click(btn3)
    fireEvent.click(btn4)
    fireEvent.click(btn5)
    fireEvent.click(btn6)

    // 4. Setelah PIN terverifikasi, halaman Kasir terbuka dengan nama & role dari profil
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
      expect(screen.getByText("Ayu Lestari")).toBeInTheDocument()
      expect(screen.getAllByText("Kasir").length).toBeGreaterThan(0)
      expect(screen.getByText("AL")).toBeInTheDocument()
    })

    // 5. Berpindah ke menu Pesanan
    const ordersNavBtn = screen.getByRole("button", { name: "Pesanan" })
    fireEvent.click(ordersNavBtn)

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Pesanan" })).toBeInTheDocument()
      expect(screen.getAllByText("#ORD-1001").length).toBeGreaterThan(0)
      expect(screen.getByText("Ayu Lestari")).toBeInTheDocument()
    })

    // 6. Peran Kasir tidak melihat menu manajemen; bisa membuka Inventori
    expect(screen.queryByRole("button", { name: "Produk" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Laporan" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Dashboard" })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Inventori" }))
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Inventori" })).toBeInTheDocument()
    })
    expect(screen.getByText("Ayu Lestari")).toBeInTheDocument()

    // 7. Kembali ke menu Kasir
    const cashierNavBtn = screen.getByRole("button", { name: "Kasir" })
    fireEvent.click(cashierNavBtn)
    expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
  })

  it("refresh dengan token pin_verified false kembali ke PinPage tanpa memuat kasir", async () => {
    const unverifiedToken = authApi.createMockJwt({ pin_verified: false })
    tokenStorage.set(unverifiedToken)
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "u-1",
      name: "Ayu Lestari",
      email: "kasir@pos.com",
      role: "Kasir",
      tenant: {
        id: "t-1",
        name: "Kopi Rembulan",
        initials: "KO",
      },
    })

    render(<App />)

    await waitFor(() => {
      expect(
        screen.getByText("Masukkan PIN pemilik untuk membuka kasir"),
      ).toBeInTheDocument()
      expect(screen.queryByRole("heading", { name: "Kasir" })).not.toBeInTheDocument()
    })
  })

  it("keluar sesi menghapus token dan kembali ke halaman login", async () => {
    const verifiedToken = authApi.createMockJwt({ pin_verified: true })
    tokenStorage.set(verifiedToken)
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "u-1",
      name: "Ayu Lestari",
      email: "kasir@pos.com",
      role: "Kasir",
    })

    render(<App />)

    // Masuk otomatis karena token valid dan PIN terverifikasi
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
      expect(screen.getByText("Ayu Lestari")).toBeInTheDocument()
    })

    // Klik tombol Keluar di Header
    const logoutBtn = screen.getByRole("button", { name: "Keluar sesi" })
    fireEvent.click(logoutBtn)

    // Kembali ke halaman Login dan token terhapus
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Masuk ke Kasir" })).toBeInTheDocument()
      expect(screen.queryByRole("heading", { name: "Kasir" })).not.toBeInTheDocument()
      expect(tokenStorage.get()).toBeNull()
    })
  })
})

describe("App — peran Pemilik", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("setelah PIN, Pemilik masuk ke Dashboard dan melihat menu manajemen", async () => {
    tokenStorage.set(authApi.createMockJwt({ pin_verified: true }))
    vi.spyOn(authApi, "getProfileApi").mockResolvedValue({
      id: "u-9",
      name: "Rina Kartika",
      email: "pemilik@pos.com",
      role: "Pemilik",
    })
    vi.spyOn(ordersApi, "getOrdersApi").mockResolvedValue([])
    vi.spyOn(tenantApi, "getTenantProfileApi").mockResolvedValue({
      id: "t-1",
      name: "Kopi Rembulan",
      initials: "KO",
      tax_percent: 11,
      service_charge_percent: 5,
      service_dine_in_only: true,
      rounding_unit: 100,
    })
    vi.spyOn(reportsApi, "getDashboardApi").mockResolvedValue({
      date: "2026-11-07",
      today: {
        transactions: 0, subtotal: 0, service_charge: 0, tax: 0, rounding: 0,
        total: 0, items_sold: 0, average: 0,
      },
      top_products: [],
      recent_orders: [],
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument()
    })
    for (const menu of ["Produk", "Laporan", "Pengguna", "Profil"]) {
      expect(screen.getByRole("button", { name: menu })).toBeInTheDocument()
    }
  })
})
