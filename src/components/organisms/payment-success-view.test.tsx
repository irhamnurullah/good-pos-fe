import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { PaymentSuccessView, formatSuccessDate } from "./payment-success-view"
import type { PaymentResult } from "@/components/molecules/payment-modal"

const data: PaymentResult = {
  transactionId: "INV-20260818-0001",
  date: "18 Agu 2026, 10.00",
  createdAt: "2026-08-18T10:00:00",
  items: [],
  diningOption: "Dine In",
  subtotal: 55000,
  totalDiscount: 0,
  totalAmount: 61050,
  paymentMethod: "Tunai",
  amountPaid: 61050,
  change: 0,
}

describe("PaymentSuccessView", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("merender ringkasan pembayaran sesuai Figma", () => {
    render(<PaymentSuccessView data={data} onPrint={vi.fn()} onNewTransaction={vi.fn()} />)
    expect(screen.getByText("Pembayaran Berhasil")).toBeInTheDocument()
    expect(screen.getByTestId("success-invoice")).toHaveTextContent("INV-20260818-0001")
    expect(screen.getByText("18 Agustus 2026, 10:00")).toBeInTheDocument()
    expect(screen.getByText("Tamu")).toBeInTheDocument()
    expect(screen.getByText("Total Pembayaran")).toBeInTheDocument()
    expect(screen.getAllByText("Rp61.050").length).toBe(2)
    expect(screen.getByText("Kembalian")).toBeInTheDocument()
    expect(screen.getByText("Kembali ke Kasir Dalam (15 detik)")).toBeInTheDocument()
  })

  it("label metode Transfer Bank", () => {
    render(
      <PaymentSuccessView data={{ ...data, paymentMethod: "Transfer/Bank", customerName: "Diana" }} onPrint={vi.fn()} onNewTransaction={vi.fn()} />,
    )
    expect(screen.getByText("Transfer Bank")).toBeInTheDocument()
    expect(screen.getByText("Diana")).toBeInTheDocument()
  })

  it("hitung mundur lalu otomatis kembali ke kasir", () => {
    vi.useFakeTimers()
    const handleNew = vi.fn()
    render(<PaymentSuccessView data={data} countdownSeconds={3} onPrint={vi.fn()} onNewTransaction={handleNew} />)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText("Kembali ke Kasir Dalam (2 detik)")).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(handleNew).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })

  it("hitung mundur berhenti saat paused, tombol memanggil aksi", () => {
    vi.useFakeTimers()
    const handleNew = vi.fn()
    const handlePrint = vi.fn()
    render(<PaymentSuccessView data={data} countdownSeconds={2} paused onPrint={handlePrint} onNewTransaction={handleNew} />)
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(handleNew).not.toHaveBeenCalled()
    vi.useRealTimers()
    fireEvent.click(screen.getByRole("button", { name: "Cetak Struk" }))
    expect(handlePrint).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole("button", { name: "Transaksi Baru" }))
    expect(handleNew).toHaveBeenCalledTimes(1)
  })

  it("formatSuccessDate menangani nilai kosong/invalid", () => {
    expect(formatSuccessDate(undefined)).toBeNull()
    expect(formatSuccessDate("bukan tanggal")).toBeNull()
  })
})
