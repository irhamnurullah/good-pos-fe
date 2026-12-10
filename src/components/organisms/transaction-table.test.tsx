import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { TransactionTable } from "./transaction-table"
import type { OrderData } from "@/components/molecules/order-card"

const mk = (n: number): OrderData => ({
  id: `o${n}`,
  orderNumber: `INV-${n}`,
  date: "-",
  diningOption: "Dine In",
  customerName: `Pelanggan ${n}`,
  status: "Selesai",
  totalAmount: 10000 * n,
  paymentMethod: "Tunai",
  items: [],
})

describe("TransactionTable", () => {
  it("merender header kolom sesuai Figma dan baris data", () => {
    render(<TransactionTable orders={[mk(1), mk(2)]} onSelect={vi.fn()} />)
    for (const col of ["ID", "Waktu", "Pelanggan", "Mode", "Bayar", "Status", "Total"]) {
      expect(screen.getByRole("columnheader", { name: col })).toBeInTheDocument()
    }
    expect(screen.getAllByRole("row")).toHaveLength(3)
  })

  it("meneruskan klik baris", () => {
    const onSelect = vi.fn()
    const orders = [mk(1)]
    render(<TransactionTable orders={orders} onSelect={onSelect} />)
    fireEvent.click(screen.getByText("INV-1"))
    expect(onSelect).toHaveBeenCalledWith(orders[0])
  })

  it("menampilkan state kosong dan memuat", () => {
    const { rerender } = render(<TransactionTable orders={[]} onSelect={vi.fn()} />)
    expect(screen.getByTestId("transactions-empty")).toHaveTextContent("Tidak ada transaksi")
    rerender(<TransactionTable orders={[]} isLoading onSelect={vi.fn()} />)
    expect(screen.getByTestId("transactions-empty")).toHaveTextContent("Memuat transaksi...")
  })
})
