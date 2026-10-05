import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderItemRow } from "./order-item-row"

describe("OrderItemRow", () => {
  const item = {
    id: "item-1",
    name: "Iced Matcha",
    price: 25000,
    quantity: 2,
  }

  it("merender rincian pesanan dan total harga", () => {
    render(<OrderItemRow item={item} onIncrease={vi.fn()} onDecrease={vi.fn()} />)
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByText("Rp 50.000")).toBeInTheDocument()
  })

  it("memanggil callback tambah dan kurang", () => {
    const handleIncrease = vi.fn()
    const handleDecrease = vi.fn()
    render(
      <OrderItemRow
        item={item}
        onIncrease={handleIncrease}
        onDecrease={handleDecrease}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Tambah Iced Matcha" }))
    expect(handleIncrease).toHaveBeenCalledWith("item-1")

    fireEvent.click(screen.getByRole("button", { name: "Kurangi Iced Matcha" }))
    expect(handleDecrease).toHaveBeenCalledWith("item-1")
  })

  it("menampilkan catatan dan persentase diskon dengan kalkulasi harga yang tepat", () => {
    const itemWithDiscountAndNote = {
      ...item,
      discountPercent: 10,
      note: "Less sugar, no ice",
    }
    const handleEdit = vi.fn()

    render(
      <OrderItemRow
        item={itemWithDiscountAndNote}
        onIncrease={vi.fn()}
        onDecrease={vi.fn()}
        onEdit={handleEdit}
      />,
    )

    expect(screen.getByText("-10%")).toBeInTheDocument()
    expect(screen.getByText('"Less sugar, no ice"')).toBeInTheDocument()
    // 25000 * 0.9 = 22500 * 2 = 45000
    expect(screen.getByText("Rp 45.000")).toBeInTheDocument()

    const editBtn = screen.getByText("Ubah Catatan/Diskon")
    fireEvent.click(editBtn)
    expect(handleEdit).toHaveBeenCalledWith(itemWithDiscountAndNote)
  })
})
