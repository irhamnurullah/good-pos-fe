import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { InventoryItem } from "@/components/molecules/inventory-row"
import { InventoryList, type InventorySummary } from "./inventory-list"

const mk = (name: string, sku: string, category: string, stock: number, status: InventoryItem["status"]): InventoryItem => ({
  id: `enc-${sku}`,
  rowKey: `${name}|${sku}`,
  name,
  sku,
  category,
  stock,
  lowStockThreshold: 5,
  status,
})

const items = [
  mk("Kopi Susu", "KPI-001", "Kopi", 64, "safe"),
  mk("Cappuccino", "KPI-003", "Kopi", 3, "low"),
  mk("Croissant", "MKN-001", "Makanan", 0, "out"),
]

const summary: InventorySummary = {
  total: 3,
  lowCount: 1,
  outCount: 1,
  categories: [
    { name: "Kopi", count: 2 },
    { name: "Makanan", count: 1 },
  ],
}

const names = () => screen.queryAllByTestId("inventory-row").map((r) => r.querySelector("p")?.textContent)

describe("InventoryList", () => {
  it("menampilkan banner restock dan pill kategori dengan jumlah", () => {
    render(<InventoryList items={items} summary={summary} />)
    expect(screen.getByText("2 produk perlu restock segera")).toBeInTheDocument()
    expect(screen.getByText("Stok di bawah 5 unit berisiko habis saat jam ramai.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /^Semua/ })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: /^Kopi/ })).toHaveTextContent("Kopi2")
    expect(names()).toEqual(["Kopi Susu", "Cappuccino", "Croissant"])
  })

  it("tombol Lihat dan toggle mengaktifkan filter stok menipis", () => {
    render(<InventoryList items={items} summary={summary} />)
    fireEvent.click(screen.getByRole("button", { name: "Lihat" }))
    const toggle = screen.getByRole("button", { name: "Hanya stok menipis" })
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(names()).toEqual(["Cappuccino", "Croissant"])
    fireEvent.click(toggle)
    expect(names()).toHaveLength(3)
  })

  it("filter kategori (berdasarkan nama) dan pencarian", () => {
    render(<InventoryList items={items} summary={summary} />)
    fireEvent.click(screen.getByRole("button", { name: /^Makanan/ }))
    expect(names()).toEqual(["Croissant"])
    fireEvent.click(screen.getByRole("button", { name: /^Semua/ }))
    fireEvent.change(screen.getByPlaceholderText("Cari produk…"), { target: { value: "kpi-003" } })
    expect(names()).toEqual(["Cappuccino"])
    fireEvent.change(screen.getByPlaceholderText("Cari produk…"), { target: { value: "xyz" } })
    expect(screen.getByText("Tidak ada produk yang cocok")).toBeInTheDocument()
  })

  it("memperluas baris memanggil onExpand sekali dan meneruskan onAdjust", () => {
    const onExpand = vi.fn()
    const onAdjust = vi.fn()
    render(<InventoryList items={items} summary={summary} onExpand={onExpand} onAdjust={onAdjust} />)
    fireEvent.click(screen.getByRole("button", { name: "Lihat riwayat stok Kopi Susu" }))
    expect(onExpand).toHaveBeenCalledWith(items[0])
    expect(screen.getByText("Memuat riwayat...")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tutup riwayat stok Kopi Susu" }))
    expect(onExpand).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan stok Croissant" }))
    expect(onAdjust).toHaveBeenCalledWith(items[2])
  })

  it("state memuat, error, kosong, dan tanpa banner bila stok aman", () => {
    const onRetry = vi.fn()
    const empty = { total: 0, lowCount: 0, outCount: 0, categories: [] }
    const { rerender } = render(<InventoryList items={[]} summary={empty} isLoading />)
    expect(screen.getByText("Memuat inventori...")).toBeInTheDocument()
    rerender(<InventoryList items={[]} summary={empty} error="Gagal memuat" onRetry={onRetry} />)
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(onRetry).toHaveBeenCalled()
    rerender(<InventoryList items={[]} summary={empty} />)
    expect(screen.getByText("Belum ada produk")).toBeInTheDocument()
    expect(screen.queryByText(/perlu restock/)).not.toBeInTheDocument()
  })
})
