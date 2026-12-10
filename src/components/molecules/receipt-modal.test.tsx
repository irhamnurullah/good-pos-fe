import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { ReceiptModal } from "./receipt-modal"
import type { PaymentResult } from "./payment-modal"
import { TenantProvider } from "@/contexts/tenant-context"

const data: PaymentResult = {
  transactionId: "INV-20261107-0001",
  date: "30 Sep 2026, 09:15",
  items: [
    { id: "1", name: "Iced Matcha", price: 25000, quantity: 2, note: "Less sugar" },
    { id: "2", name: "Roti Bakar", variantName: "Keju", price: 15000, quantity: 1, discountPercent: 10 },
  ],
  diningOption: "Dine In",
  customerName: "Irham",
  subtotal: 65000,
  totalDiscount: 1500,
  serviceCharge: 3175,
  tax: 7334,
  taxPercent: 11,
  rounding: 91,
  totalAmount: 74100,
  paymentMethod: "Tunai",
  amountPaid: 80000,
  change: 5900,
}

describe("ReceiptModal", () => {
  it("tidak me-render apapun saat isOpen false atau data null", () => {
    const { container, rerender } = render(
      <ReceiptModal isOpen={false} data={data} onNewTransaction={vi.fn()} onClose={vi.fn()} />,
    )
    expect(container.firstChild).toBeNull()
    rerender(<ReceiptModal isOpen data={null} onNewTransaction={vi.fn()} onClose={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it("merender struk dengan rincian service, PPN, pembulatan (fallback tanpa tenant)", () => {
    render(<ReceiptModal isOpen data={data} onNewTransaction={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByText("Pembayaran Berhasil!")).toBeInTheDocument()
    expect(screen.getByText("KOPI REMBULAN")).toBeInTheDocument()
    expect(screen.getByText("Irham")).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha x 2")).toBeInTheDocument()
    expect(screen.getByText("Roti Bakar (Keju) x 1")).toBeInTheDocument()
    expect(screen.getByText('"Less sugar"')).toBeInTheDocument()
    expect(screen.getByText("Diskon: -10%")).toBeInTheDocument()
    expect(screen.getByText("Service Charge")).toBeInTheDocument()
    expect(screen.getByText("PPN (11%)")).toBeInTheDocument()
    expect(screen.getByText("Pembulatan")).toBeInTheDocument()
    expect(screen.getByText("Rp74.100")).toBeInTheDocument()
    expect(screen.getByText("Rp5.900")).toBeInTheDocument()
  })

  it("memakai data usaha dari profil tenant", () => {
    render(
      <TenantProvider
        enabled={false}
        initialTenant={{
          id: "t1",
          name: "Kopi Senja",
          initials: "KS",
          address: "Jl. Merdeka 1",
          phone_number: "0812",
          receipt_footer: "Sampai jumpa lagi!",
          tax_percent: 10,
          service_charge_percent: 0,
          service_dine_in_only: true,
          rounding_unit: 0,
        }}
      >
        <ReceiptModal isOpen data={{ ...data, taxPercent: undefined }} onNewTransaction={vi.fn()} onClose={vi.fn()} />
      </TenantProvider>,
    )
    expect(screen.getByText("KOPI SENJA")).toBeInTheDocument()
    expect(screen.getByText("Jl. Merdeka 1")).toBeInTheDocument()
    expect(screen.getByText("Telp. 0812")).toBeInTheDocument()
    expect(screen.getByText("Sampai jumpa lagi!")).toBeInTheDocument()
    expect(screen.getByText("PPN (10%)")).toBeInTheDocument()
  })

  it("memanggil onPrint dan onNewTransaction saat tombol diklik", () => {
    const handlePrint = vi.fn()
    const handleNew = vi.fn()
    render(
      <ReceiptModal isOpen data={data} onPrint={handlePrint} onNewTransaction={handleNew} onClose={vi.fn()} newTransactionLabel="Tutup" />,
    )
    fireEvent.click(screen.getByRole("button", { name: /Cetak Struk/i }))
    expect(handlePrint).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }))
    expect(handleNew).toHaveBeenCalledTimes(1)
  })
})
