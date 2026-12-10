import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderInfoModal } from "./order-info-modal"
import type { OrderData } from "./order-card"

const order: OrderData = {
  id: "o1",
  orderNumber: "INV-1",
  date: "-",
  diningOption: "Dine In",
  customerName: "Budi",
  tableNumber: "04",
  pax: 2,
  status: "Menunggu",
  totalAmount: 0,
  paymentMethod: "-",
  items: [],
}

describe("OrderInfoModal", () => {
  it("tidak merender saat tertutup", () => {
    render(<OrderInfoModal isOpen={false} order={order} onSave={vi.fn()} onClose={vi.fn()} />)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("mengisi nilai awal dan menyimpan perubahan tipe & meja", () => {
    const onSave = vi.fn()
    render(<OrderInfoModal isOpen order={order} canChangeType onSave={onSave} onClose={vi.fn()} />)
    expect(screen.getByLabelText("Nama Pelanggan")).toHaveValue("Budi")
    expect(screen.getByLabelText("Nomor Meja")).toHaveValue("04")

    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "07" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ tableNumber: "07", pax: "2" }))

    fireEvent.click(screen.getByRole("button", { name: "Delivery" }))
    expect(screen.getByLabelText("Platform Delivery")).toBeInTheDocument()
    expect(screen.queryByLabelText("Nomor Meja")).not.toBeInTheDocument()
  })

  it("mengunci tipe order bila canChangeType false", () => {
    render(<OrderInfoModal isOpen order={order} onSave={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Takeaway" })).toBeDisabled()
    expect(screen.getByText(/hanya dapat diubah selama pesanan masih ditahan/)).toBeInTheDocument()
  })

  it("menolak nama kosong dan pax tidak valid", () => {
    const onSave = vi.fn()
    render(<OrderInfoModal isOpen order={order} onSave={onSave} onClose={vi.fn()} />)
    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: " " } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Nama pelanggan wajib diisi.")

    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Budi" } })
    fireEvent.change(screen.getByLabelText("Jumlah Tamu (pax)"), { target: { value: "abc" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Jumlah tamu")
    expect(onSave).not.toHaveBeenCalled()
  })

  it("tombol Batal memanggil onClose", () => {
    const onClose = vi.fn()
    render(<OrderInfoModal isOpen order={order} onSave={vi.fn()} onClose={onClose} />)
    fireEvent.click(screen.getByRole("button", { name: "Batal" }))
    expect(onClose).toHaveBeenCalled()
  })
})
