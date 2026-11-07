import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { InventoryRow, type InventoryItem } from "./inventory-row"

const item: InventoryItem = {
  id: "enc-1",
  rowKey: "Kopi Susu|KPI-001",
  name: "Kopi Susu",
  sku: "KPI-001",
  category: "Kopi",
  stock: 64,
  lowStockThreshold: 5,
  status: "safe",
}

describe("InventoryRow", () => {
  it("merender nama, SKU, badge kategori & status, serta stok", () => {
    render(<InventoryRow item={item} />)
    expect(screen.getByText("Kopi Susu")).toBeInTheDocument()
    expect(screen.getByText("KPI-001")).toBeInTheDocument()
    expect(screen.getByText("Kopi").className).toContain("bg-info-subtle")
    expect(screen.getByText("Aman").className).toContain("bg-positive-subtle")
    expect(screen.getByText("64")).toBeInTheDocument()
  })

  it("varian badge untuk Menipis dan Habis", () => {
    const { rerender } = render(<InventoryRow item={{ ...item, status: "low", stock: 3 }} />)
    expect(screen.getByText("Menipis").className).toContain("bg-warning-subtle")
    rerender(<InventoryRow item={{ ...item, status: "out", stock: 0 }} />)
    expect(screen.getByText("Habis").className).toContain("bg-danger-subtle")
  })

  it("memanggil onAdjust dan onToggleExpand", () => {
    const onAdjust = vi.fn()
    const onToggleExpand = vi.fn()
    render(<InventoryRow item={item} onAdjust={onAdjust} onToggleExpand={onToggleExpand} />)
    fireEvent.click(screen.getByRole("button", { name: "Sesuaikan stok Kopi Susu" }))
    fireEvent.click(screen.getByRole("button", { name: "Lihat riwayat stok Kopi Susu" }))
    expect(onAdjust).toHaveBeenCalledWith(item)
    expect(onToggleExpand).toHaveBeenCalledWith(item)
  })

  it("menampilkan riwayat pergerakan saat diperluas", () => {
    render(
      <InventoryRow
        item={item}
        expanded
        movements={{
          isLoading: false,
          items: [
            {
              id: "m1",
              type: "sale",
              qtyChange: -2,
              stockAfter: 62,
              createdAt: "2026-11-07T10:00:00",
              userName: "Rina",
              invoice: "INV-20261107-0001",
            },
            { id: "m2", type: "restock", qtyChange: 10, stockAfter: 64, createdAt: "2026-11-07T11:00:00", note: "Supplier" },
          ],
        }}
      />,
    )
    expect(screen.getByRole("button", { name: "Tutup riwayat stok Kopi Susu" })).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Penjualan")).toBeInTheDocument()
    expect(screen.getByText("-2")).toBeInTheDocument()
    expect(screen.getByText("oleh Rina · INV-20261107-0001")).toBeInTheDocument()
    expect(screen.getByText("Restock")).toBeInTheDocument()
    expect(screen.getByText("+10")).toBeInTheDocument()
    expect(screen.getByText("Supplier")).toBeInTheDocument()
  })

  it("state memuat, error, dan kosong pada riwayat", () => {
    const { rerender } = render(<InventoryRow item={item} expanded movements={{ isLoading: true, items: [] }} />)
    expect(screen.getByText("Memuat riwayat...")).toBeInTheDocument()
    rerender(<InventoryRow item={item} expanded movements={{ isLoading: false, error: "Gagal", items: [] }} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal")
    rerender(<InventoryRow item={item} expanded movements={{ isLoading: false, items: [] }} />)
    expect(screen.getByText("Belum ada pergerakan stok.")).toBeInTheDocument()
  })
})
