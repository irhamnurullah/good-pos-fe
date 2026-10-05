import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderCard, type OrderData } from "./order-card"

describe("OrderCard", () => {
  const dummyOrder: OrderData = {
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
      { id: "1", name: "Iced Matcha", price: 25000, quantity: 2 },
      { id: "2", name: "Roti Bakar", price: 18000, quantity: 1 },
    ],
  }

  it("merender informasi pesanan dengan benar", () => {
    render(<OrderCard order={dummyOrder} onSelect={vi.fn()} />)

    expect(screen.getByText("#ORD-1001")).toBeInTheDocument()
    expect(screen.getByText("Dine In")).toBeInTheDocument()
    expect(screen.getByText("19 Ags 2026, 17:52")).toBeInTheDocument()
    expect(screen.getByText(/Budi Santoso/)).toBeInTheDocument()
    expect(screen.getByText(/Meja 04/)).toBeInTheDocument()
    expect(screen.getByText("Diproses")).toBeInTheDocument()
    expect(screen.getByText("3 produk")).toBeInTheDocument()
    expect(screen.getByText("Rp 68.000")).toBeInTheDocument()
  })

  it("memanggil onSelect saat kartu pesanan diklik", () => {
    const handleSelect = vi.fn()
    render(<OrderCard order={dummyOrder} onSelect={handleSelect} />)

    fireEvent.click(screen.getByRole("button"))
    expect(handleSelect).toHaveBeenCalledWith(dummyOrder)
  })

  it("menampilkan kelas aktif ketika isSelected true", () => {
    render(<OrderCard order={dummyOrder} isSelected={true} onSelect={vi.fn()} />)
    const btn = screen.getByRole("button")
    expect(btn.getAttribute("aria-pressed")).toBe("true")
    expect(btn.className).toContain("border-primary")
  })

  it("menampilkan badge Selesai ketika status pesanan Selesai", () => {
    const completedOrder: OrderData = {
      ...dummyOrder,
      status: "Selesai",
    }
    render(<OrderCard order={completedOrder} onSelect={vi.fn()} />)
    expect(screen.getByText("Selesai")).toBeInTheDocument()
  })
})
