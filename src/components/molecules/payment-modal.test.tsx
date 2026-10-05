import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { PaymentModal } from "./payment-modal"

describe("PaymentModal", () => {
  const dummyItems = [
    { id: "1", name: "Iced Matcha", price: 25000, quantity: 2 },
    { id: "2", name: "Roti Bakar", price: 15000, quantity: 1, discountPercent: 10 },
  ]
  // Subtotal = 50.000 + 15.000 = 65.000
  // Discount = 1.500
  // Total = 63.500

  it("tidak menampilkan apapun saat isOpen false", () => {
    const { container } = render(
      <PaymentModal
        isOpen={false}
        items={dummyItems}
        diningOption="Dine In"
        onSuccess={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(container.firstChild).toBeNull()
  })

  it("merender rincian tagihan dan metode bayar", () => {
    render(
      <PaymentModal
        isOpen={true}
        items={dummyItems}
        diningOption="Dine In"
        customerName="Irham"
        onSuccess={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Pembayaran")).toBeInTheDocument()
    expect(screen.getByText(/Pelanggan: Irham/)).toBeInTheDocument()
    expect(screen.getByText("Rp 63.500")).toBeInTheDocument()
    expect(screen.getByText("Tunai")).toBeInTheDocument()
    expect(screen.getByText("QRIS")).toBeInTheDocument()
    expect(screen.getByText("Transfer/Bank")).toBeInTheDocument()
  })

  it("mengaktifkan tombol bayar tunai saat uang pas dipilih dan menghitung kembalian", () => {
    const handleSuccess = vi.fn()

    render(
      <PaymentModal
        isOpen={true}
        items={dummyItems}
        diningOption="Dine In"
        onSuccess={handleSuccess}
        onClose={vi.fn()}
      />,
    )

    const payButton = screen.getByRole("button", { name: "Selesaikan Pembayaran" })
    expect(payButton).toBeDisabled()

    // Klik tombol Uang Pas
    const uangPasBtn = screen.getByRole("button", { name: "Uang Pas" })
    fireEvent.click(uangPasBtn)

    expect(payButton).not.toBeDisabled()
    expect(screen.getByText("Rp 0")).toBeInTheDocument() // Kembalian 0

    fireEvent.click(payButton)
    expect(handleSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: "Tunai",
        totalAmount: 63500,
        amountPaid: 63500,
        change: 0,
      }),
    )
  })

  it("dapat memilih metode QRIS dan menyelesaikan pembayaran", () => {
    const handleSuccess = vi.fn()

    render(
      <PaymentModal
        isOpen={true}
        items={dummyItems}
        diningOption="Take Away"
        onSuccess={handleSuccess}
        onClose={vi.fn()}
      />,
    )

    const qrisTab = screen.getByRole("button", { name: "QRIS" })
    fireEvent.click(qrisTab)

    expect(screen.getByText("Scan QRIS Good POS")).toBeInTheDocument()

    const payButton = screen.getByRole("button", { name: "Selesaikan Pembayaran" })
    expect(payButton).not.toBeDisabled()

    fireEvent.click(payButton)
    expect(handleSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: "QRIS",
        diningOption: "Take Away",
        totalAmount: 63500,
      }),
    )
  })

  it("dapat memilih metode Transfer/Bank dan memilih rekening", () => {
    const handleSuccess = vi.fn()

    render(
      <PaymentModal
        isOpen={true}
        items={dummyItems}
        diningOption="Dine In"
        onSuccess={handleSuccess}
        onClose={vi.fn()}
      />,
    )

    const transferTab = screen.getByRole("button", { name: "Transfer/Bank" })
    fireEvent.click(transferTab)

    const mandiriBtn = screen.getByRole("button", { name: "Mandiri" })
    fireEvent.click(mandiriBtn)

    const payButton = screen.getByRole("button", { name: "Selesaikan Pembayaran" })
    fireEvent.click(payButton)

    expect(handleSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: "Transfer/Bank",
        bankName: "Mandiri",
      }),
    )
  })
})
