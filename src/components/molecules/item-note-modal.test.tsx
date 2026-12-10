import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { ItemNoteModal } from "./item-note-modal"

describe("ItemNoteModal", () => {
  it("tidak me-render apapun ketika isOpen bernilai false", () => {
    const { container } = render(
      <ItemNoteModal isOpen={false} itemName="Iced Matcha" onSave={vi.fn()} onClose={vi.fn()} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it("merender judul Catatan Produk, nama item, dan penghitung 0/200", () => {
    render(<ItemNoteModal isOpen itemName="Iced Matcha" onSave={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Catatan Produk")).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("0/200")).toBeInTheDocument()
  })

  it("menyimpan catatan (trim) dan mempertahankan diskon awal", () => {
    const handleSave = vi.fn()
    render(
      <ItemNoteModal
        isOpen
        itemName="Iced Latte"
        initialDiscountPercent={10}
        onSave={handleSave}
        onClose={vi.fn()}
      />,
    )
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: " Gulanya sedikit " } })
    expect(screen.getByText("17/200")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(handleSave).toHaveBeenCalledWith("Gulanya sedikit", 10)
  })

  it("membatasi catatan maksimal 200 karakter", () => {
    render(<ItemNoteModal isOpen itemName="X" onSave={vi.fn()} onClose={vi.fn()} />)
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: "a".repeat(250) } })
    expect(screen.getByLabelText("Catatan")).toHaveValue("a".repeat(200))
    expect(screen.getByText("200/200")).toBeInTheDocument()
  })

  it("memanggil onClose dari tombol tutup", () => {
    const handleClose = vi.fn()
    render(<ItemNoteModal isOpen itemName="X" onSave={vi.fn()} onClose={handleClose} />)
    fireEvent.click(screen.getByLabelText("Tutup modal catatan"))
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
