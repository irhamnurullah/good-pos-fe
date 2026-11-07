import { render, screen, fireEvent, within } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderListView } from "./order-list-view"
import type { OrderData } from "@/components/molecules/order-card"

const base = {
  date: "19 Ags 2026, 17:52",
  paymentMethod: "-",
  totalAmount: 25000,
  items: [{ id: "i1", name: "Cappuccino", price: 25000, quantity: 1 }],
}

const orders: OrderData[] = [
  { ...base, id: "a", orderNumber: "INV-001", customerName: "Budi", diningOption: "Dine In", tableNumber: "04", status: "Menunggu" },
  { ...base, id: "b", orderNumber: "INV-002", customerName: "Siti", diningOption: "Take Away", status: "Diproses" },
  { ...base, id: "c", orderNumber: "INV-003", customerName: "Rian", diningOption: "Delivery", status: "Selesai" },
  { ...base, id: "d", orderNumber: "INV-004", customerName: "Nadia", diningOption: "Delivery", status: "Dibatalkan" },
]

describe("OrderListView", () => {
  it("merender pencarian sesuai Figma dan seluruh kartu", () => {
    render(<OrderListView orders={orders} onSelectOrder={vi.fn()} />)
    expect(screen.getByPlaceholderText("Cari nomor transaksi atau nama pelanggan")).toBeInTheDocument()
    expect(screen.getAllByTestId("order-card")).toHaveLength(4)
  })

  it("memfilter berdasarkan status termasuk Ditahan dan Dibatalkan", () => {
    render(<OrderListView orders={orders} onSelectOrder={vi.fn()} />)
    const group = screen.getByRole("group", { name: "Filter status" })

    fireEvent.click(within(group).getByRole("button", { name: "Ditahan" }))
    expect(screen.getAllByTestId("order-card")).toHaveLength(1)
    expect(screen.getByText("INV-001")).toBeInTheDocument()

    fireEvent.click(within(group).getByRole("button", { name: "Dibatalkan" }))
    expect(screen.getAllByTestId("order-card")).toHaveLength(1)
    expect(screen.getByText("INV-004")).toBeInTheDocument()
  })

  it("memfilter berdasarkan nomor transaksi atau nama pelanggan", () => {
    render(<OrderListView orders={orders} onSelectOrder={vi.fn()} />)
    const input = screen.getByRole("searchbox", { name: "Cari pesanan" })

    fireEvent.change(input, { target: { value: "siti" } })
    expect(screen.getAllByTestId("order-card")).toHaveLength(1)

    fireEvent.change(input, { target: { value: "inv-003" } })
    expect(screen.getByText("INV-003")).toBeInTheDocument()
    expect(screen.getAllByTestId("order-card")).toHaveLength(1)
  })

  it("menandai kartu aktif via nomor invoice & meneruskan klik", () => {
    const onSelect = vi.fn()
    render(<OrderListView orders={orders} selectedOrderNumber="INV-002" onSelectOrder={onSelect} />)
    const cards = screen.getAllByTestId("order-card")
    expect(cards[1]).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(cards[2])
    expect(onSelect).toHaveBeenCalledWith(orders[2])
  })

  it("menampilkan empty state dan dapat reset filter", () => {
    render(<OrderListView orders={orders} onSelectOrder={vi.fn()} />)
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } })
    expect(screen.getByTestId("empty-orders-state")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }))
    expect(screen.getAllByTestId("order-card")).toHaveLength(4)
  })

  it("menampilkan state memuat saat belum ada data", () => {
    render(<OrderListView orders={[]} isLoading onSelectOrder={vi.fn()} />)
    expect(screen.getByText("Memuat pesanan...")).toBeInTheDocument()
  })
})
