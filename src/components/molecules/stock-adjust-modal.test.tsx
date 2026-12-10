import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { StockAdjustModal } from "./stock-adjust-modal"
import type { InventoryItem } from "./inventory-row"

const item: InventoryItem = {
  id: "enc-1",
  rowKey: "Cappuccino|KPI-003",
  name: "Cappuccino",
  sku: "KPI-003",
  category: "Kopi",
  stock: 6,
  lowStockThreshold: 5,
  status: "safe",
}

const setup = (canEditThreshold = false) => {
  const onSubmit = vi.fn().mockResolvedValue(undefined)
  const onClose = vi.fn()
  render(
    <StockAdjustModal isOpen item={item} canEditThreshold={canEditThreshold} onClose={onClose} onSubmit={onSubmit} />,
  )
  return { onSubmit, onClose }
}

describe("StockAdjustModal", () => {
  it("tidak dirender tanpa item", () => {
    const { container } = render(
      <StockAdjustModal isOpen item={null} onClose={vi.fn()} onSubmit={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("tambah stok mengirim mode add dengan qty positif dan catatan", async () => {
    const { onSubmit, onClose } = setup()
    fireEvent.change(screen.getByLabelText("Jumlah"), { target: { value: "10" } })
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: "Restock pagi" } })
    expect(screen.getByText("Stok setelah: 16")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        stock: { mode: "add", qty: 10, note: "Restock pagi" },
        lowStockThreshold: null,
      }),
    )
    expect(onClose).toHaveBeenCalled()
  })

  it("kurangi stok mengirim qty negatif dan menolak hasil < 0", async () => {
    const { onSubmit } = setup()
    fireEvent.click(screen.getByRole("radio", { name: "Kurangi" }))
    fireEvent.change(screen.getByLabelText("Jumlah"), { target: { value: "9" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Stok tidak boleh kurang dari 0")
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText("Jumlah"), { target: { value: "2" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ stock: { mode: "add", qty: -2, note: undefined }, lowStockThreshold: null }),
    )
  })

  it("atur stok mengirim mode set", async () => {
    const { onSubmit } = setup()
    fireEvent.click(screen.getByRole("radio", { name: "Atur Stok" }))
    fireEvent.change(screen.getByLabelText("Stok baru"), { target: { value: "20" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ stock: { mode: "set", qty: 20, note: undefined }, lowStockThreshold: null }),
    )
  })

  it("menolak bila tidak ada perubahan", async () => {
    const { onSubmit } = setup()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByText("Tidak ada perubahan stok")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("batas stok hanya tampil untuk yang berhak dan bisa diubah sendiri", async () => {
    const { onSubmit } = setup(true)
    fireEvent.change(screen.getByLabelText(/^Batas Stok Menipis/), { target: { value: "8" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ stock: null, lowStockThreshold: 8 }))
  })

  it("kasir tidak melihat field batas stok", () => {
    setup(false)
    expect(screen.queryByLabelText(/^Batas Stok Menipis/)).not.toBeInTheDocument()
  })
})
