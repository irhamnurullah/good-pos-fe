import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ToastMessage } from "./toast-message"

describe("ToastMessage", () => {
  it("varian success memakai token positive dan role status", () => {
    render(
      <ToastMessage
        title="Pesanan dibuat & tersimpan"
        description="Masuk pada menu ‘Pesanan’ untuk menyelesaikan transaksi."
      />,
    )
    const toast = screen.getByRole("status")
    expect(toast.className).toContain("bg-positive-subtle")
    expect(screen.getByText("Pesanan dibuat & tersimpan")).toBeInTheDocument()
  })

  it("varian error memakai role alert dan bisa ditutup", () => {
    const handleClose = vi.fn()
    render(<ToastMessage title="Gagal" variant="error" onClose={handleClose} />)
    expect(screen.getByRole("alert").className).toContain("bg-danger-subtle")
    fireEvent.click(screen.getByRole("button", { name: "Tutup notifikasi" }))
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
