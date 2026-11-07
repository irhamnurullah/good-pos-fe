import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { ConfirmDialog } from "./confirm-dialog"

describe("ConfirmDialog", () => {
  it("tidak merender saat tertutup", () => {
    render(<ConfirmDialog isOpen={false} title="X" onConfirm={vi.fn()} onClose={vi.fn()} />)
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  })

  it("merender judul, deskripsi dan memanggil aksi", () => {
    const onConfirm = vi.fn()
    const onClose = vi.fn()
    render(
      <ConfirmDialog isOpen title="Batalkan pesanan?" description="Yakin?" tone="danger" confirmLabel="Ya, Batalkan" onConfirm={onConfirm} onClose={onClose} />,
    )
    expect(screen.getByRole("alertdialog", { name: "Batalkan pesanan?" })).toBeInTheDocument()
    expect(screen.getByText("Yakin?")).toBeInTheDocument()
    const confirm = screen.getByRole("button", { name: "Ya, Batalkan" })
    expect(confirm.className).toContain("bg-danger")
    fireEvent.click(confirm)
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }))
    expect(onConfirm).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it("menonaktifkan tombol saat isLoading", () => {
    render(<ConfirmDialog isOpen title="X" isLoading onConfirm={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Memproses..." })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Kembali" })).toBeDisabled()
  })
})
