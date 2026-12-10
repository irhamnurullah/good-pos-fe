import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CategoryFormModal } from "./category-form-modal"

describe("CategoryFormModal", () => {
  it("tidak dirender saat tertutup", () => {
    const { container } = render(<CategoryFormModal isOpen={false} onClose={vi.fn()} onSave={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })

  it("validasi nama lalu menyimpan", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    render(<CategoryFormModal isOpen onClose={onClose} onSave={onSave} />)
    expect(screen.getByRole("heading", { name: "Tambah Kategori" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Nama kategori wajib diisi")

    fireEvent.change(screen.getByLabelText("Nama Kategori"), { target: { value: " Kopi " } })
    fireEvent.change(screen.getByLabelText(/^Urutan/), { target: { value: "2" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ name: "Kopi", sortOrder: 2 }))
    expect(onClose).toHaveBeenCalled()
  })

  it("mode ubah terisi dan menampilkan error server", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("Nama kategori sudah ada"))
    render(<CategoryFormModal isOpen initial={{ name: "Snack", sortOrder: 3 }} onClose={vi.fn()} onSave={onSave} />)
    expect(screen.getByRole("heading", { name: "Ubah Kategori" })).toBeInTheDocument()
    expect(screen.getByLabelText("Nama Kategori")).toHaveValue("Snack")
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByText("Nama kategori sudah ada")).toBeInTheDocument()
  })
})
