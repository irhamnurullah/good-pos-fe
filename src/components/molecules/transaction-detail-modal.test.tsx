import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { TransactionDetailModal } from "./transaction-detail-modal"
import type { OrderData } from "./order-card"

const order: OrderData = {
  id: "o1",
  orderNumber: "INV-20260819-0001",
  date: "19 Ags 2026, 17:52",
  diningOption: "Dine In",
  tableNumber: "03",
  customerName: "Meli",
  cashierName: "Rina",
  status: "Selesai",
  isPaid: true,
  subtotal: 45000,
  discountTotal: 5000,
  serviceCharge: 2250,
  taxAmount: 5198,
  rounding: 52,
  totalAmount: 52500,
  paymentMethod: "Tunai",
  amountPaid: 60000,
  changeAmount: 7500,
  items: [
    { id: "i1", name: "Cappuccino", variantName: "Large", price: 25000, quantity: 2, discountPercent: 10, note: "Panas" },
  ],
}

describe("TransactionDetailModal", () => {
  it("tidak merender saat tertutup", () => {
    render(<TransactionDetailModal isOpen={false} order={order} onClose={vi.fn()} />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("menampilkan rincian item, biaya dan pembayaran", () => {
    render(<TransactionDetailModal isOpen order={order} onClose={vi.fn()} onPrint={vi.fn()} />)
    expect(screen.getByRole("dialog", { name: "INV-20260819-0001" })).toBeInTheDocument()
    expect(screen.getByText("2× Cappuccino (Large)")).toBeInTheDocument()
    expect(screen.getByText("Rp45.000")).toBeInTheDocument()
    expect(screen.getByText("Rp50.000")).toBeInTheDocument()
    expect(screen.getByText("-Rp5.000")).toBeInTheDocument()
    expect(screen.getByText("Rp2.250")).toBeInTheDocument()
    expect(screen.getByText("Rp5.198")).toBeInTheDocument()
    expect(screen.getByText("Rp52")).toBeInTheDocument()
    expect(screen.getByText("Rp52.500")).toBeInTheDocument()
    expect(screen.getByText("Rp60.000")).toBeInTheDocument()
    expect(screen.getByText("Rp7.500")).toBeInTheDocument()
    expect(screen.getByText("Rina")).toBeInTheDocument()
    expect(screen.getByText("Lunas")).toBeInTheDocument()
  })

  it("Cetak Struk & Tutup memanggil handler", () => {
    const onPrint = vi.fn()
    const onClose = vi.fn()
    render(<TransactionDetailModal isOpen order={order} onClose={onClose} onPrint={onPrint} />)
    fireEvent.click(screen.getByRole("button", { name: "Cetak Struk" }))
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }))
    expect(onPrint).toHaveBeenCalledWith(order)
    expect(onClose).toHaveBeenCalled()
  })

  it("transaksi dibatalkan tidak bisa dicetak & pending tanpa info pembayaran", () => {
    const { rerender } = render(
      <TransactionDetailModal isOpen order={{ ...order, status: "Dibatalkan" }} onClose={vi.fn()} onPrint={vi.fn()} />,
    )
    expect(screen.getByRole("button", { name: "Cetak Struk" })).toBeDisabled()
    rerender(<TransactionDetailModal isOpen order={{ ...order, status: "Menunggu", isPaid: false }} onClose={vi.fn()} />)
    expect(screen.queryByText("Kembalian")).not.toBeInTheDocument()
  })

  it("menampilkan error memuat", () => {
    render(<TransactionDetailModal isOpen order={order} error="Gagal memuat" onClose={vi.fn()} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Gagal memuat")
  })
})
