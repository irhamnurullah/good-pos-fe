import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { TransactionRow } from "./transaction-row"
import { getTransactionStatus, paymentLabel } from "./order-helpers"
import type { OrderData } from "./order-card"

const order: OrderData = {
  id: "o1",
  orderNumber: "INV-20260819-0080",
  date: "19 Ags 2026, 16:49",
  createdAt: "2026-08-19T16:49:00",
  diningOption: "Dine In",
  customerName: "Tamu",
  status: "Selesai",
  isPaid: true,
  totalAmount: 30303,
  paymentMethod: "Transfer/Bank",
  items: [],
}

function renderRow(o: OrderData, onSelect = vi.fn()) {
  render(
    <table>
      <tbody>
        <TransactionRow order={o} onSelect={onSelect} />
      </tbody>
    </table>,
  )
  return onSelect
}

describe("TransactionRow", () => {
  it("merender kolom ID, waktu, pelanggan, mode, bayar, status, total", () => {
    renderRow(order)
    expect(screen.getByText("INV-20260819-0080")).toBeInTheDocument()
    expect(screen.getByText(/19 Agu 2026, 16\.49/)).toBeInTheDocument()
    expect(screen.getByText("Tamu")).toBeInTheDocument()
    expect(screen.getByText("Dine In")).toBeInTheDocument()
    expect(screen.getByText("Transfer Bank")).toBeInTheDocument()
    expect(screen.getByText("Lunas").className).toContain("bg-positive-subtle")
    expect(screen.getByText("Rp 30.303")).toBeInTheDocument()
  })

  it("baris pending menampilkan Ditahan (warning) dan bayar —", () => {
    renderRow({ ...order, status: "Menunggu", isPaid: false, diningOption: "Take Away", paymentMethod: "-" })
    expect(screen.getByText("Ditahan").className).toContain("bg-warning-subtle")
    expect(screen.getByText("—")).toBeInTheDocument()
    expect(screen.getByText("Takeaway")).toBeInTheDocument()
  })

  it("klik dan Enter memanggil onSelect", () => {
    const onSelect = renderRow(order)
    const row = screen.getByRole("row", { name: /INV-20260819-0080/ })
    fireEvent.click(row)
    fireEvent.keyDown(row, { key: "Enter" })
    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it("pemetaan status transaksi", () => {
    // Lunas = sudah dibayar (di awal maupun di akhir)
    expect(getTransactionStatus({ ...order, status: "Diproses", isPaid: true })).toBe("Lunas")
    expect(getTransactionStatus({ ...order, status: "Selesai", isPaid: true })).toBe("Lunas")
    // Open Bill = sedang diproses, bayar di akhir
    expect(getTransactionStatus({ ...order, status: "Diproses", isPaid: false })).toBe("Open Bill")
    // Ditahan = belum diproses & belum dibayar
    expect(getTransactionStatus({ ...order, status: "Menunggu", isPaid: false })).toBe("Ditahan")
    expect(getTransactionStatus({ ...order, status: "Dibatalkan" })).toBe("Dibatalkan")
    expect(paymentLabel("-")).toBe("—")
    expect(paymentLabel("QRIS")).toBe("QRIS")
  })
})
