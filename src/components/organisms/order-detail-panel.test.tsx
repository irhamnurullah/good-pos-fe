import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderDetailPanel } from "./order-detail-panel"
import type { OrderData } from "@/components/molecules/order-card"

describe("OrderDetailPanel", () => {
  const dummyOrder: OrderData = {
    id: "ord-1",
    orderNumber: "#ORD-1001",
    date: "19 Ags 2026, 17:52",
    diningOption: "Dine In",
    customerName: "Budi Santoso",
    tableNumber: "04",
    status: "Diproses",
    totalAmount: 68000,
    paymentMethod: "Tunai",
    items: [
      { id: "1", name: "Iced Matcha", price: 25000, quantity: 2, note: "Less sugar" },
      { id: "2", name: "Roti Bakar", price: 18000, quantity: 1 },
    ],
  }

  it("merender pesan kosong jika order bernilai null", () => {
    render(<OrderDetailPanel order={null} />)
    expect(screen.getByText("Tidak ada pesanan dipilih")).toBeInTheDocument()
  })

  it("merender rincian pesanan dengan lengkap saat order tersedia", () => {
    render(<OrderDetailPanel order={dummyOrder} />)

    expect(screen.getByText("#ORD-1001")).toBeInTheDocument()
    expect(screen.getByText("Budi Santoso")).toBeInTheDocument()
    expect(screen.getByText("Meja 04")).toBeInTheDocument()
    expect(screen.getByText("2× Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText('"Less sugar"')).toBeInTheDocument()
    expect(screen.getAllByText(/68\.000/).length).toBeGreaterThan(0)
    expect(screen.getByText("Tunai")).toBeInTheDocument()
  })

  it("memanggil onUpdateStatus saat tombol Selesaikan diklik", () => {
    const handleUpdate = vi.fn()
    render(<OrderDetailPanel order={dummyOrder} onUpdateStatus={handleUpdate} />)

    const finishBtn = screen.getByRole("button", { name: "Selesaikan" })
    fireEvent.click(finishBtn)

    expect(handleUpdate).toHaveBeenCalledWith("ord-1", "Selesai")
  })

  it("memanggil onEditCustomer saat tombol Ubah Data diklik", () => {
    const handleEditCustomer = vi.fn()
    render(<OrderDetailPanel order={dummyOrder} onEditCustomer={handleEditCustomer} />)

    const editBtn = screen.getByRole("button", { name: "Ubah Data" })
    fireEvent.click(editBtn)

    expect(handleEditCustomer).toHaveBeenCalledWith(dummyOrder)
  })

  it("memanggil onPrintReceipt saat tombol Cetak Struk diklik", () => {
    const handlePrint = vi.fn()
    render(<OrderDetailPanel order={dummyOrder} onPrintReceipt={handlePrint} />)

    const printBtn = screen.getByRole("button", { name: "Cetak Struk" })
    fireEvent.click(printBtn)

    expect(handlePrint).toHaveBeenCalledWith(dummyOrder)
  })
})
