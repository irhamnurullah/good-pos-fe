import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderListView } from "./order-list-view"
import type { OrderData } from "@/components/molecules/order-card"

describe("OrderListView", () => {
  const dummyOrders: OrderData[] = [
    {
      id: "ord-1",
      orderNumber: "#ORD-1001",
      date: "19 Ags 2026, 17:52",
      diningOption: "Dine In",
      customerName: "Budi Santoso",
      tableNumber: "04",
      status: "Diproses",
      totalAmount: 68000,
      paymentMethod: "Tunai",
      items: [{ id: "1", name: "Iced Matcha", price: 25000, quantity: 2 }],
    },
    {
      id: "ord-2",
      orderNumber: "#ORD-1002",
      date: "19 Ags 2026, 18:00",
      diningOption: "Take Away",
      customerName: "Siti Rahma",
      status: "Selesai",
      totalAmount: 35000,
      paymentMethod: "QRIS",
      items: [{ id: "2", name: "Roti Bakar", price: 35000, quantity: 1 }],
    },
  ]

  it("merender daftar pesanan dan input pencarian", () => {
    render(
      <OrderListView
        orders={dummyOrders}
        onSelectOrder={vi.fn()}
      />,
    )

    expect(screen.getByPlaceholderText("Cari pesanan, pelanggan, atau meja")).toBeInTheDocument()
    expect(screen.getByText("#ORD-1001")).toBeInTheDocument()
    expect(screen.getByText("#ORD-1002")).toBeInTheDocument()
  })

  it("memfilter pesanan berdasarkan tab status", () => {
    render(
      <OrderListView
        orders={dummyOrders}
        onSelectOrder={vi.fn()}
      />,
    )

    const completedTab = screen.getByRole("button", { name: "Selesai" })
    fireEvent.click(completedTab)

    expect(screen.queryByText("#ORD-1001")).not.toBeInTheDocument()
    expect(screen.getByText("#ORD-1002")).toBeInTheDocument()
  })

  it("memfilter pesanan berdasarkan pencarian teks", () => {
    render(
      <OrderListView
        orders={dummyOrders}
        onSelectOrder={vi.fn()}
      />,
    )

    const input = screen.getByPlaceholderText("Cari pesanan, pelanggan, atau meja")
    fireEvent.change(input, { target: { value: "Budi" } })

    expect(screen.getByText("#ORD-1001")).toBeInTheDocument()
    expect(screen.queryByText("#ORD-1002")).not.toBeInTheDocument()
  })

  it("menampilkan empty state jika pencarian nihil dan dapat di-reset", () => {
    render(
      <OrderListView
        orders={dummyOrders}
        onSelectOrder={vi.fn()}
      />,
    )

    const input = screen.getByPlaceholderText("Cari pesanan, pelanggan, atau meja")
    fireEvent.change(input, { target: { value: "TidakAda" } })

    expect(screen.getByTestId("empty-orders-state")).toBeInTheDocument()
    expect(screen.getByText("Pesanan tidak ditemukan")).toBeInTheDocument()

    const resetBtn = screen.getByRole("button", { name: "Reset Filter" })
    fireEvent.click(resetBtn)

    expect(screen.queryByTestId("empty-orders-state")).not.toBeInTheDocument()
    expect(screen.getByText("#ORD-1001")).toBeInTheDocument()
  })
})
