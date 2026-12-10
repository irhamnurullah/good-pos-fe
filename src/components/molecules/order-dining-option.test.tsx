import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderDiningOption } from "./order-dining-option"

describe("OrderDiningOption", () => {
  it("merender opsi Dine In dan ajakan tambah customer secara default", () => {
    render(<OrderDiningOption />)
    expect(screen.getByText("Dine In")).toBeInTheDocument()
    expect(screen.getByText("Tambah customer")).toBeInTheDocument()
  })

  it("tanpa onOpenOrderType, klik mengganti tipe secara bergiliran", () => {
    const handleChange = vi.fn()
    render(<OrderDiningOption diningOption="Dine In" onDiningOptionChange={handleChange} />)
    fireEvent.click(screen.getByText("Dine In"))
    expect(handleChange).toHaveBeenCalledWith("Take Away")
  })

  it("menampilkan catatan tipe order, data pelanggan, dan memanggil pembuka modal", () => {
    const openType = vi.fn()
    const openCustomer = vi.fn()
    render(
      <OrderDiningOption
        diningOption="Delivery"
        typeNote="Shopee Food"
        customerName="Jaja Jatnika"
        customerPhone="+6285157776842"
        onOpenOrderType={openType}
        onOpenCustomer={openCustomer}
      />,
    )
    expect(screen.getByText("Delivery")).toBeInTheDocument()
    expect(screen.getByText("Catatan: Shopee Food")).toBeInTheDocument()
    expect(screen.getByText("Jaja Jatnika")).toBeInTheDocument()
    expect(screen.getByText("+6285157776842")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Tipe order: Delivery" }))
    expect(openType).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByText("Jaja Jatnika"))
    expect(openCustomer).toHaveBeenCalledTimes(1)
  })

  it("baris meja & pax hanya tampil untuk Dine In", () => {
    const openTable = vi.fn()
    const { rerender } = render(<OrderDiningOption diningOption="Dine In" onOpenTable={openTable} />)
    fireEvent.click(screen.getByText("Pilih meja & pax"))
    expect(openTable).toHaveBeenCalledTimes(1)

    rerender(<OrderDiningOption diningOption="Dine In" tableNumber="2" pax={3} onOpenTable={openTable} />)
    expect(screen.getByText("Meja 2 · 3 pax")).toBeInTheDocument()

    rerender(<OrderDiningOption diningOption="Take Away" onOpenTable={openTable} />)
    expect(screen.getByText("Takeaway")).toBeInTheDocument()
    expect(screen.queryByText("Pilih meja & pax")).not.toBeInTheDocument()
  })
})
