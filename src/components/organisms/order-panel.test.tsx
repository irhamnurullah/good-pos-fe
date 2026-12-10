import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { OrderPanel } from "./order-panel"

const items = [
  { id: "1", name: "Iced Matcha", price: 25000, quantity: 1 },
  { id: "2", name: "Iced Latte", price: 25000, quantity: 1 },
]

describe("OrderPanel", () => {
  it("merender panel pesanan dalam kondisi kosong", () => {
    render(<OrderPanel items={[]} onIncreaseItem={vi.fn()} onDecreaseItem={vi.fn()} />)
    expect(screen.getByText("Pesanan")).toBeInTheDocument()
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(screen.getByText("0")).toBeInTheDocument()
    expect(screen.getByText("Rp0")).toBeInTheDocument()
    expect(screen.queryByText("Batalkan")).not.toBeInTheDocument()
  })

  it("menghitung total dengan service, PPN, dan pembulatan (default tenant)", () => {
    render(<OrderPanel items={items} onIncreaseItem={vi.fn()} onDecreaseItem={vi.fn()} />)
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("2")).toBeInTheDocument()
    // 50.000 + 2.500 + 5.775 → 58.300
    expect(screen.getByText("Rp58.300")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan rincian total" }))
    const breakdown = screen.getByTestId("order-summary-breakdown")
    expect(within(breakdown).getByText("Rp50.000")).toBeInTheDocument()
    expect(within(breakdown).getByText("PPN (11%)")).toBeInTheDocument()
  })

  it("mengubah tipe order lewat modal Tipe Order", () => {
    const handleType = vi.fn()
    render(
      <OrderPanel items={items} onOrderTypeChange={handleType} onIncreaseItem={vi.fn()} onDecreaseItem={vi.fn()} />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Tipe order: Dine In" }))
    fireEvent.click(screen.getByRole("radio", { name: "Delivery" }))
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: "Shopee Food" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(handleType).toHaveBeenCalledWith("Delivery", "Shopee Food")
    expect(screen.queryByText("Tipe Order")).not.toBeInTheDocument()
  })

  it("mengisi data pelanggan dan meja & pax lewat modal", () => {
    const handleCustomer = vi.fn()
    const handleTable = vi.fn()
    render(
      <OrderPanel
        items={items}
        onCustomerInfoChange={handleCustomer}
        onTableChange={handleTable}
        onIncreaseItem={vi.fn()}
        onDecreaseItem={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByText("Tambah customer"))
    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Diana" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(handleCustomer).toHaveBeenCalledWith("Diana", "")

    fireEvent.click(screen.getByText("Pilih meja & pax"))
    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "2" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(handleTable).toHaveBeenCalledWith("2", undefined)
  })

  it("Batalkan membuka konfirmasi lalu memanggil onCancelOrder; Hapus Semua", () => {
    const handleCancel = vi.fn()
    const handleClear = vi.fn()
    render(
      <OrderPanel
        items={items}
        onCancelOrder={handleCancel}
        onClearItems={handleClear}
        onIncreaseItem={vi.fn()}
        onDecreaseItem={vi.fn()}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Batalkan" }))
    expect(screen.getByText("Batalkan pesanan?")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Batalkan Pesanan" }))
    expect(handleCancel).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole("button", { name: "Hapus Semua" }))
    expect(handleClear).toHaveBeenCalledTimes(1)
  })

  it("canIncreaseItem menonaktifkan tombol tambah", () => {
    render(
      <OrderPanel
        items={items}
        canIncreaseItem={(item) => item.id !== "1"}
        onIncreaseItem={vi.fn()}
        onDecreaseItem={vi.fn()}
      />,
    )
    expect(screen.getByRole("button", { name: "Tambah Iced Matcha" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Tambah Iced Latte" })).not.toBeDisabled()
  })
})
