import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { ItemNoteModal } from "./item-note-modal"

describe("ItemNoteModal", () => {
  it("tidak me-render apapun ketika isOpen bernilai false", () => {
    const { container } = render(
      <ItemNoteModal
        isOpen={false}
        itemName="Iced Matcha"
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(container.firstChild).toBeNull()
  })

  it("berhasil merender modal ketika isOpen bernilai true", () => {
    render(
      <ItemNoteModal
        isOpen={true}
        itemName="Iced Matcha"
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Catatan & Diskon")).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
  })

  it("dapat mengisi catatan dan memilih persentase diskon lalu menyimpan", () => {
    const handleSave = vi.fn()
    const handleClose = vi.fn()

    render(
      <ItemNoteModal
        isOpen={true}
        itemName="Iced Matcha"
        onSave={handleSave}
        onClose={handleClose}
      />,
    )

    const noteInput = screen.getByLabelText("Catatan Khusus")
    fireEvent.change(noteInput, { target: { value: "Less ice, sedikit gula" } })

    const discountPill10 = screen.getByText("10%")
    fireEvent.click(discountPill10)

    const saveButton = screen.getByText("Simpan Catatan")
    fireEvent.click(saveButton)

    expect(handleSave).toHaveBeenCalledWith("Less ice, sedikit gula", 10)
  })

  it("memanggil onClose saat tombol Batal atau tombol tutup diklik", () => {
    const handleClose = vi.fn()

    render(
      <ItemNoteModal
        isOpen={true}
        itemName="Iced Matcha"
        onSave={vi.fn()}
        onClose={handleClose}
      />,
    )

    fireEvent.click(screen.getByText("Batal"))
    expect(handleClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByLabelText("Tutup modal catatan"))
    expect(handleClose).toHaveBeenCalledTimes(2)
  })
})
