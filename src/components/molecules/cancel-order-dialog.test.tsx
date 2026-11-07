import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CancelOrderDialog } from "./cancel-order-dialog"

describe("CancelOrderDialog", () => {
  it("tidak merender saat tertutup", () => {
    const { container } = render(<CancelOrderDialog isOpen={false} onConfirm={vi.fn()} onClose={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it("merender teks Figma dan memanggil aksi", () => {
    const handleConfirm = vi.fn()
    const handleClose = vi.fn()
    render(<CancelOrderDialog isOpen onConfirm={handleConfirm} onClose={handleClose} />)
    expect(screen.getByRole("alertdialog", { name: "Batalkan pesanan?" })).toBeInTheDocument()
    expect(
      screen.getByText("Membatalkan pesanan akan menghapus semua detail dan produk."),
    ).toBeInTheDocument()

    const confirm = screen.getByRole("button", { name: "Batalkan Pesanan" })
    expect(confirm.className).toContain("bg-danger")
    fireEvent.click(confirm)
    expect(handleConfirm).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole("button", { name: "Kembali" }))
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
