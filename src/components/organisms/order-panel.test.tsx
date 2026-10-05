import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderPanel } from "./order-panel"

describe("OrderPanel", () => {
  it("merender panel pesanan dalam kondisi kosong", () => {
    render(
      <OrderPanel
        items={[]}
        onIncreaseItem={vi.fn()}
        onDecreaseItem={vi.fn()}
      />,
    )
    expect(screen.getByText("Pesanan")).toBeInTheDocument()
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(screen.getByText("0")).toBeInTheDocument()
    expect(screen.getByText("Rp0")).toBeInTheDocument()
  })

  it("merender daftar item ketika keranjang terisi", () => {
    const items = [
      { id: "1", name: "Iced Matcha", price: 25000, quantity: 1 },
    ]
    render(
      <OrderPanel
        items={items}
        onIncreaseItem={vi.fn()}
        onDecreaseItem={vi.fn()}
      />,
    )
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getAllByText("1").length).toBe(2)
    expect(screen.getAllByText(/25\.000/).length).toBeGreaterThan(0)
  })
})
