import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderItemRow, orderItemDisplayName, orderItemLineTotal } from "./order-item-row"

describe("OrderItemRow", () => {
  const item = { id: "item-1", name: "Iced Matcha", price: 25000, quantity: 2 }

  it("merender nama, harga satuan, qty, dan ajakan tambah catatan", () => {
    render(<OrderItemRow item={item} onIncrease={vi.fn()} onDecrease={vi.fn()} />)
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("Rp25.000")).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("Tambahkan catatan")).toBeInTheDocument()
  })

  it("memanggil callback tambah dan kurang", () => {
    const handleIncrease = vi.fn()
    const handleDecrease = vi.fn()
    render(<OrderItemRow item={item} onIncrease={handleIncrease} onDecrease={handleDecrease} />)
    fireEvent.click(screen.getByRole("button", { name: "Tambah Iced Matcha" }))
    expect(handleIncrease).toHaveBeenCalledWith("item-1")
    fireEvent.click(screen.getByRole("button", { name: "Kurangi Iced Matcha" }))
    expect(handleDecrease).toHaveBeenCalledWith("item-1")
  })

  it("menampilkan nama varian, catatan, diskon, dan membuka edit catatan", () => {
    const handleEdit = vi.fn()
    const detailed = { ...item, variantName: "Large", note: "Gulanya sedikit", discountPercent: 10 }
    render(
      <OrderItemRow item={detailed} onIncrease={vi.fn()} onDecrease={vi.fn()} onEdit={handleEdit} />,
    )
    expect(screen.getByText("Iced Matcha (Large)")).toBeInTheDocument()
    expect(screen.getByText("Gulanya sedikit")).toBeInTheDocument()
    expect(screen.getByText("-10%")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Ubah catatan Iced Matcha (Large)" }))
    expect(handleEdit).toHaveBeenCalledWith(detailed)
  })

  it("menonaktifkan tombol tambah saat disableIncrease (stok habis)", () => {
    const handleIncrease = vi.fn()
    render(<OrderItemRow item={item} onIncrease={handleIncrease} onDecrease={vi.fn()} disableIncrease />)
    const btn = screen.getByRole("button", { name: "Tambah Iced Matcha" })
    expect(btn).toBeDisabled()
  })

  it("helper nama tampilan & subtotal baris", () => {
    expect(orderItemDisplayName({ name: "Latte", variantName: "Hot" })).toBe("Latte (Hot)")
    expect(orderItemDisplayName({ name: "Latte" })).toBe("Latte")
    expect(orderItemLineTotal({ price: 25000, quantity: 2, discountPercent: 10 })).toBe(45000)
  })
})
