import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { InventoriPage } from "./inventori-page"
import { mapInventoryItems } from "./inventori-mappers"
import * as api from "@/lib/api"
import { ApiError } from "@/lib/api"

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>()
  return {
    ...actual,
    getInventoryApi: vi.fn(),
    adjustStockApi: vi.fn(),
    setLowStockThresholdApi: vi.fn(),
    getStockMovementsApi: vi.fn(),
  }
})

const inventory: api.ApiInventoryResponse = {
  items: [
    {
      id: "enc-1",
      name: "Kopi Susu Gula Aren",
      sku: "KPI-001",
      stock: 64,
      low_stock_threshold: 5,
      is_active: true,
      master_category: { id: "enc-c1", name: "Kopi" },
      stock_status: "safe",
    },
    {
      id: "enc-2",
      name: "Cappuccino",
      sku: "KPI-003",
      stock: 3,
      low_stock_threshold: 5,
      is_active: true,
      master_category: { id: "enc-c1b", name: "Kopi" },
      stock_status: "low",
    },
  ],
  summary: { total: 2, low_count: 1, out_count: 0, categories: [{ id: "enc-c1c", name: "Kopi", count: 2 }] },
}

const props = { onSelectMenu: vi.fn(), userName: "Rina", userRole: "Pemilik" }

describe("InventoriPage", () => {
  beforeEach(() => {
    vi.mocked(api.getInventoryApi).mockResolvedValue(inventory)
    vi.mocked(api.adjustStockApi).mockResolvedValue({ id: "enc-2", stock: 13, stock_status: "safe" })
    vi.mocked(api.setLowStockThresholdApi).mockResolvedValue({ id: "enc-2", low_stock_threshold: 8 })
    vi.mocked(api.getStockMovementsApi).mockResolvedValue([
      {
        id: "m1",
        product_id: "enc-2",
        type: "sale",
        qty_change: -2,
        stock_after: 3,
        created_at: "2026-11-07T09:00:00",
        master_user: { id: "u", name: "Rina" },
        customer_order: { id: "o", invoice: "INV-20261107-0001" },
      },
    ])
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it("memuat inventori, banner restock, dan pill kategori", async () => {
    render(<InventoriPage {...props} />)
    expect(screen.getByRole("heading", { name: "Inventori" })).toBeInTheDocument()
    expect(await screen.findByText("Kopi Susu Gula Aren")).toBeInTheDocument()
    expect(screen.getByText("1 produk perlu restock segera")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /^Semua/ })).toHaveTextContent("Semua2")
    expect(screen.getByText("Menipis")).toBeInTheDocument()
  })

  it("menampilkan error dan coba lagi", async () => {
    vi.mocked(api.getInventoryApi).mockRejectedValueOnce(new Error("Koneksi gagal"))
    render(<InventoriPage {...props} />)
    expect(await screen.findByText("Koneksi gagal")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(await screen.findByText("Cappuccino")).toBeInTheDocument()
  })

  it("membuka riwayat pergerakan stok", async () => {
    render(<InventoriPage {...props} />)
    await screen.findByText("Cappuccino")
    fireEvent.click(screen.getByRole("button", { name: "Lihat riwayat stok Cappuccino" }))
    expect(await screen.findByText("Penjualan")).toBeInTheDocument()
    expect(api.getStockMovementsApi).toHaveBeenCalledWith("enc-2")
    expect(screen.getByText("oleh Rina · INV-20261107-0001")).toBeInTheDocument()
  })

  it("menyesuaikan stok dan batas stok lalu memuat ulang", async () => {
    render(<InventoriPage {...props} />)
    await screen.findByText("Cappuccino")
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan stok Cappuccino" }))
    const dialog = screen.getByRole("dialog")
    fireEvent.change(within(dialog).getByLabelText("Jumlah"), { target: { value: "10" } })
    fireEvent.change(within(dialog).getByLabelText(/^Batas Stok Menipis/), { target: { value: "8" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }))

    await waitFor(() =>
      expect(api.adjustStockApi).toHaveBeenCalledWith("enc-2", { mode: "add", qty: 10, note: undefined }),
    )
    expect(api.setLowStockThresholdApi).toHaveBeenCalledWith("enc-2", 8)
    expect(await screen.findByText('Stok "Cappuccino" berhasil diperbarui.')).toBeInTheDocument()
    expect(api.getInventoryApi).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("menampilkan pesan error server di modal", async () => {
    vi.mocked(api.adjustStockApi).mockRejectedValue(new ApiError("Stok tidak boleh kurang dari 0", 400))
    render(<InventoriPage {...props} />)
    await screen.findByText("Cappuccino")
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan stok Cappuccino" }))
    fireEvent.change(screen.getByLabelText("Jumlah"), { target: { value: "1" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByText("Stok tidak boleh kurang dari 0")).toBeInTheDocument()
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("Kasir boleh menyesuaikan stok tetapi tidak melihat batas stok", async () => {
    render(<InventoriPage {...props} userRole="Kasir" />)
    await screen.findByText("Cappuccino")
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan stok Cappuccino" }))
    expect(screen.getByLabelText("Jumlah")).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Batas Stok Menipis/)).not.toBeInTheDocument()
  })

  it("mapInventoryItems memberi rowKey unik untuk produk kembar", () => {
    const dup = mapInventoryItems([inventory.items[0], { ...inventory.items[0], id: "enc-x" }])
    expect(dup[0].rowKey).not.toBe(dup[1].rowKey)
  })
})
