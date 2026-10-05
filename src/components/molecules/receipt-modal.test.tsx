import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { ReceiptModal } from "./receipt-modal"
import type { PaymentResult } from "./payment-modal"

describe("ReceiptModal", () => {
  const dummyReceiptData: PaymentResult = {
    transactionId: "TRX-123456",
    date: "30 Sep 2026, 09:15",
    items: [
      { id: "1", name: "Iced Matcha", price: 25000, quantity: 2, note: "Less sugar" },
      { id: "2", name: "Roti Bakar", price: 15000, quantity: 1, discountPercent: 10 },
    ],
    diningOption: "Dine In",
    customerName: "Irham",
    subtotal: 65000,
    totalDiscount: 1500,
    totalAmount: 63500,
    paymentMethod: "Tunai",
    amountPaid: 70000,
    change: 6500,
  }

  it("tidak me-render apapun saat isOpen false atau data null", () => {
    const { container, rerender } = render(
      <ReceiptModal
        isOpen={false}
        data={dummyReceiptData}
        onNewTransaction={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(container.firstChild).toBeNull()

    rerender(
      <ReceiptModal
        isOpen={true}
        data={null}
        onNewTransaction={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(container.firstChild).toBeNull()
  })

  it("merender informasi struk dengan lengkap dan akurat", () => {
    render(
      <ReceiptModal
        isOpen={true}
        data={dummyReceiptData}
        onNewTransaction={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Pembayaran Berhasil!")).toBeInTheDocument()
    expect(screen.getByText("TRX-123456")).toBeInTheDocument()
    expect(screen.getByText("KOPI REMBULAN")).toBeInTheDocument()
    expect(screen.getByText("Irham")).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha x 2")).toBeInTheDocument()
    expect(screen.getByText('"Less sugar"')).toBeInTheDocument()
    expect(screen.getByText("Diskon: -10%")).toBeInTheDocument()
    expect(screen.getByText("Rp 63.500")).toBeInTheDocument() // Total
    expect(screen.getByText("Rp 6.500")).toBeInTheDocument() // Kembalian
  })

  it("memanggil onPrint dan onNewTransaction saat tombol diklik", () => {
    const handlePrint = vi.fn()
    const handleNewTransaction = vi.fn()

    render(
      <ReceiptModal
        isOpen={true}
        data={dummyReceiptData}
        onPrint={handlePrint}
        onNewTransaction={handleNewTransaction}
        onClose={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: /Cetak Struk/i }))
    expect(handlePrint).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole("button", { name: "Transaksi Baru" }))
    expect(handleNewTransaction).toHaveBeenCalledTimes(1)
  })
})
