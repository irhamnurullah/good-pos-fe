import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderCard, type OrderData } from "./order-card"
import { formatItemName, lineTotal } from "./order-helpers"

const dummyOrder: OrderData = {
  id: "ord-1",
  orderNumber: "INV-20260819-0001",
  date: "19 Ags 2026, 17:52",
  diningOption: "Take Away",
  customerName: "Guest",
  status: "Menunggu",
  totalAmount: 62000,
  paymentMethod: "-",
  items: [
    { id: "1", name: "Cappuccino", variantName: "Regular", price: 25000, quantity: 1 },
    { id: "2", name: "Latte", price: 20000, quantity: 2, discountPercent: 10 },
    { id: "3", name: "Croissant", price: 18000, quantity: 1 },
    { id: "4", name: "Brownies", price: 15000, quantity: 1 },
  ],
}

describe("OrderCard", () => {
  it("merender nomor, tanggal, tipe • pelanggan, ringkasan item dan total", () => {
    render(<OrderCard order={dummyOrder} onSelect={vi.fn()} />)

    expect(screen.getByText("INV-20260819-0001")).toBeInTheDocument()
    expect(screen.getByText("19 Ags 2026, 17:52")).toBeInTheDocument()
    expect(screen.getByText(/Takeaway • Guest/)).toBeInTheDocument()
    expect(screen.getByText("1× Cappuccino (Regular)")).toBeInTheDocument()
    expect(screen.getByText("2× Latte")).toBeInTheDocument()
    expect(screen.getByText("Rp36.000")).toBeInTheDocument()
    expect(screen.getByText("+2 produk lagi")).toBeInTheDocument()
    expect(screen.queryByText(/Croissant/)).not.toBeInTheDocument()
    expect(screen.getByText("Rp62.000")).toBeInTheDocument()
  })

  it("menampilkan badge status sesuai label Figma (pending = Ditahan)", () => {
    const { rerender } = render(<OrderCard order={dummyOrder} onSelect={vi.fn()} />)
    expect(screen.getByText("Ditahan").className).toContain("bg-warning-subtle")

    rerender(<OrderCard order={{ ...dummyOrder, status: "Dibatalkan" }} onSelect={vi.fn()} />)
    expect(screen.getByText("Dibatalkan").className).toContain("bg-danger-subtle")

    rerender(<OrderCard order={{ ...dummyOrder, status: "Selesai" }} onSelect={vi.fn()} />)
    expect(screen.getByText("Selesai").className).toContain("bg-positive-subtle")
  })

  it("memanggil onSelect saat kartu diklik", () => {
    const handleSelect = vi.fn()
    render(<OrderCard order={dummyOrder} onSelect={handleSelect} />)
    fireEvent.click(screen.getByRole("button"))
    expect(handleSelect).toHaveBeenCalledWith(dummyOrder)
  })

  it("menerapkan kelas aktif ketika isSelected", () => {
    render(<OrderCard order={dummyOrder} isSelected onSelect={vi.fn()} />)
    const card = screen.getByRole("button")
    expect(card).toHaveAttribute("aria-pressed", "true")
    expect(card.className).toContain("border-primary")
    expect(card.className).toContain("bg-primary-subtle")
  })

  it("helper formatItemName & lineTotal", () => {
    expect(formatItemName({ name: "Kopi", variantName: "Large" })).toBe("Kopi (Large)")
    expect(formatItemName({ name: "Kopi (Large)", variantName: "Large" })).toBe("Kopi (Large)")
    expect(lineTotal({ price: 10000, quantity: 3, discountPercent: 10 })).toBe(27000)
  })
})
