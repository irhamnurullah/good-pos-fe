import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DashboardPage } from "./dashboard-page"
import * as reportsApi from "@/lib/api/reports"
import * as csv from "./report-csv"
import type { ApiDashboard } from "@/lib/api/reports"

const dashboard: ApiDashboard = {
  date: "2026-10-05",
  today: {
    transactions: 3,
    subtotal: 90000,
    service_charge: 4500,
    tax: 10395,
    rounding: 5,
    total: 104900,
    items_sold: 5,
    average: 34967,
  },
  top_products: [
    { name: "Nasi Goreng Spesial", qty: 30, total: 960000 },
    { name: "Cappuccino", qty: 27, total: 750000 },
  ],
  recent_orders: [
    {
      id: "enc:1",
      invoice: "TRX-00080",
      customer_name: "",
      type_order: "dine-in",
      method_payment: "cash",
      status: "paid",
      payment_amount: 30303,
      created_at: "2026-10-05T16:49:00",
    },
    {
      id: "enc:2",
      invoice: "TRX-00075",
      customer_name: "Nadia",
      type_order: "delivery",
      method_payment: "qris",
      status: "completed",
      payment_amount: 29970,
      created_at: "2026-10-05T17:59:00",
    },
  ],
}

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(reportsApi, "getDashboardApi").mockResolvedValue(dashboard)
  })

  it("merender sapaan, ringkasan, produk terlaris, dan transaksi terakhir", async () => {
    render(<DashboardPage onSelectMenu={vi.fn()} userName="Rina Kartika" userRole="Pemilik" />)
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument()
    expect(screen.getByText(/Selamat datang kembali/)).toHaveTextContent("Selamat datang kembali, Rina Kartika")
    expect(await screen.findByText("Nasi Goreng Spesial")).toBeInTheDocument()
    expect(screen.getByText("30 terjual · Rp 960.000")).toBeInTheDocument()
    expect(screen.getAllByText("Rp 104.900").length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText("Rp 34.967")).toBeInTheDocument()
    expect(screen.getByText("Tamu")).toBeInTheDocument()
    expect(screen.getByText("TRX-00080 · 16.49 · Dine In")).toBeInTheDocument()
    expect(screen.getByText("TRX-00075 · 17.59 · Delivery")).toBeInTheDocument()
    expect(screen.getByText("Tunai")).toBeInTheDocument()
    expect(screen.getByText("QRIS")).toBeInTheDocument()
    expect(screen.getByText("Rp 10.395")).toBeInTheDocument()
  })

  it("navigasi tombol Buka Kasir, Laporan lengkap, dan Lihat semua", async () => {
    const onSelectMenu = vi.fn()
    render(<DashboardPage onSelectMenu={onSelectMenu} />)
    await screen.findByText("Nasi Goreng Spesial")
    fireEvent.click(screen.getByRole("button", { name: "Buka Kasir" }))
    fireEvent.click(screen.getByRole("button", { name: "Laporan lengkap" }))
    fireEvent.click(screen.getByRole("button", { name: "Lihat semua" }))
    expect(onSelectMenu.mock.calls.map((c) => c[0])).toEqual(["cashier", "reports", "transactions"])
  })

  it("mengunduh CSV ringkasan hari ini", async () => {
    const download = vi.spyOn(csv, "downloadCsv").mockImplementation(() => {})
    render(<DashboardPage onSelectMenu={vi.fn()} />)
    await screen.findByText("Nasi Goreng Spesial")
    fireEvent.click(screen.getByRole("button", { name: "Unduh CSV" }))
    expect(download).toHaveBeenCalledWith("laporan-2026-10-05.csv", expect.stringContaining("Total diterima,104900"))
  })

  it("menonaktifkan Unduh CSV bila belum ada transaksi", async () => {
    vi.spyOn(reportsApi, "getDashboardApi").mockResolvedValue({
      ...dashboard,
      today: { ...dashboard.today, transactions: 0, total: 0 },
      top_products: [],
      recent_orders: [],
    })
    render(<DashboardPage onSelectMenu={vi.fn()} />)
    expect(await screen.findByText("Belum ada transaksi.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Unduh CSV" })).toBeDisabled()
  })

  it("menampilkan error dan bisa memuat ulang", async () => {
    const spy = vi.spyOn(reportsApi, "getDashboardApi").mockRejectedValueOnce(new Error("Server tidak tersedia"))
    render(<DashboardPage onSelectMenu={vi.fn()} />)
    expect(await screen.findByRole("alert")).toHaveTextContent("Server tidak tersedia")
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }))
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
  })
})
