import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { PaymentModal, quickCashSuggestions } from "./payment-modal"
import { DEFAULT_PRICING } from "@/lib/order-calc"

// Default pricing: PPN 11%, service 5% (dine-in), pembulatan 100
const items = [
  { id: "1", name: "Iced Matcha", price: 25000, quantity: 1 },
  { id: "2", name: "Iced Latte", price: 25000, quantity: 1 },
]
// Subtotal 50.000 → service 2.500 → PPN 5.775 → 58.275 → dibulatkan 58.300

describe("PaymentModal", () => {
  it("tidak menampilkan apapun saat isOpen false", () => {
    const { container } = render(
      <PaymentModal isOpen={false} items={items} diningOption="Dine In" onSuccess={vi.fn()} onClose={vi.fn()} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it("menghitung total dari items + pajak tenant bila total tidak diberikan", () => {
    render(
      <PaymentModal isOpen items={items} diningOption="Dine In" customerName="Irham" onSuccess={vi.fn()} onClose={vi.fn()} />,
    )
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Pembayaran")).toBeInTheDocument()
    expect(screen.getByTestId("payment-total")).toHaveTextContent("Rp58.300")
    expect(screen.getByText("Pelanggan: Irham")).toBeInTheDocument()
    expect(screen.getByText("Service Charge")).toBeInTheDocument()
    expect(screen.getByText("Rp2.500")).toBeInTheDocument()
    expect(screen.getByText("PPN (11%)")).toBeInTheDocument()
    expect(screen.getByText("Rp5.775")).toBeInTheDocument()
    expect(screen.getByText("Rp25")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Tunai" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("radio", { name: "QRIS" })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Transfer Bank" })).toBeInTheDocument()
  })

  it("tanpa nama pelanggan menampilkan Guest; Takeaway tanpa service charge", () => {
    render(<PaymentModal isOpen items={items} diningOption="Take Away" onSuccess={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByText("Guest")).toBeInTheDocument()
    expect(screen.getByText("Takeaway")).toBeInTheDocument()
    // 50.000 + PPN 5.500 = 55.500
    expect(screen.getByTestId("payment-total")).toHaveTextContent("Rp55.500")
  })

  it("memakai total eksplisit bila diberikan", () => {
    render(
      <PaymentModal
        isOpen
        items={items}
        diningOption="Dine In"
        totals={{ subtotal: 50000, serviceCharge: 5000, tax: 6050, rounding: 950, total: 62000 }}
        pricing={DEFAULT_PRICING}
        onSuccess={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(screen.getByTestId("payment-total")).toHaveTextContent("Rp62.000")
  })

  it("tunai: nominal kurang menampilkan error & Kurang Bayar, tombol nonaktif", () => {
    render(<PaymentModal isOpen items={items} diningOption="Dine In" onSuccess={vi.fn()} onClose={vi.fn()} />)
    const payButton = screen.getByRole("button", { name: "Selesaikan Pembayaran" })
    expect(payButton).toBeDisabled()

    fireEvent.change(screen.getByLabelText("Nominal Pembayaran"), { target: { value: "8300" } })
    expect(screen.getByText("Nominal kurang dari total tagihan")).toBeInTheDocument()
    expect(screen.getByText("Kurang Bayar")).toBeInTheDocument()
    expect(screen.getByTestId("cash-change")).toHaveTextContent("-50.000")
    expect(screen.getByLabelText("Nominal Pembayaran")).toHaveValue("8.300")
    expect(payButton).toBeDisabled()
  })

  it("tunai: quick chip mengubah nominal dan menghitung kembalian", () => {
    const handleSuccess = vi.fn()
    render(<PaymentModal isOpen items={items} diningOption="Dine In" onSuccess={handleSuccess} onClose={vi.fn()} />)

    fireEvent.click(screen.getByRole("button", { name: "100.000" }))
    expect(screen.getByText("Kembalian")).toBeInTheDocument()
    expect(screen.getByTestId("cash-change")).toHaveTextContent("41.700")

    fireEvent.click(screen.getByRole("button", { name: "Uang Pas" }))
    expect(screen.getByTestId("cash-change")).toHaveTextContent("0")

    fireEvent.click(screen.getByRole("button", { name: "Selesaikan Pembayaran" }))
    expect(handleSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: "Tunai",
        totalAmount: 58300,
        amountPaid: 58300,
        change: 0,
        serviceCharge: 2500,
        tax: 5775,
        rounding: 25,
      }),
    )
  })

  it("QRIS: nominal terkunci sebesar total, instruksi tampil", () => {
    const handleSuccess = vi.fn()
    render(<PaymentModal isOpen items={items} diningOption="Take Away" onSuccess={handleSuccess} onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole("radio", { name: "QRIS" }))

    expect(
      screen.getByText("Pencatatan pembayaran QR statis, generate QR dinamis pada layar belum tersedia"),
    ).toBeInTheDocument()
    expect(screen.getByText("Instruksi")).toBeInTheDocument()
    expect(screen.getByLabelText("Nominal Pembayaran")).toHaveAttribute("readonly")
    expect(screen.getByLabelText("Nominal Pembayaran")).toHaveValue("55.500")

    fireEvent.click(screen.getByRole("button", { name: "Selesaikan Pembayaran" }))
    expect(handleSuccess).toHaveBeenCalledWith(
      expect.objectContaining({ paymentMethod: "QRIS", diningOption: "Take Away", amountPaid: 55500 }),
    )
  })

  it("Transfer Bank: nomor rekening + catatan dikirim sebagai bankName", () => {
    const handleSuccess = vi.fn()
    render(<PaymentModal isOpen items={items} diningOption="Dine In" onSuccess={handleSuccess} onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole("radio", { name: "Transfer Bank" }))

    fireEvent.change(screen.getByLabelText("Nomor Rekening"), { target: { value: "1234567" } })
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: "BCA - John Doe" } })
    fireEvent.click(screen.getByRole("button", { name: "Selesaikan Pembayaran" }))
    expect(handleSuccess).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: "Transfer/Bank",
        bankName: "BCA - John Doe (1234567)",
        accountNumber: "1234567",
      }),
    )
  })

  it("variant page tanpa overlay, menampilkan galat server, dan tombol kembali menutup", () => {
    const handleClose = vi.fn()
    render(
      <PaymentModal
        isOpen
        variant="page"
        items={items}
        diningOption="Dine In"
        errorMessage="Nominal kurang dari total tagihan"
        isSubmitting
        onSuccess={vi.fn()}
        onClose={handleClose}
      />,
    )
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Pembayaran" })).toBeInTheDocument()
    expect(screen.getByRole("alert")).toHaveTextContent("Nominal kurang dari total tagihan")
    expect(screen.getByRole("button", { name: "Memproses..." })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Tutup dialog pembayaran" }))
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it("menampilkan nama varian pada detail pesanan", () => {
    render(
      <PaymentModal
        isOpen
        items={[{ id: "a", name: "Kopi", variantName: "Large", price: 20000, quantity: 2 }]}
        diningOption="Dine In"
        onSuccess={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(screen.getByText("Kopi (Large)")).toBeInTheDocument()
    expect(screen.getByText("x2")).toBeInTheDocument()
  })

  it("quickCashSuggestions mengikuti Figma (62.000 → 75.000, 100.000)", () => {
    expect(quickCashSuggestions(62000)).toEqual([75000, 100000])
    expect(quickCashSuggestions(0)).toEqual([])
    expect(quickCashSuggestions(100000)).toEqual([])
  })
})
