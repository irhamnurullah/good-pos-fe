import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { CustomerModal } from "./customer-modal"

describe("CustomerModal", () => {
  it("tidak me-render apapun ketika isOpen bernilai false", () => {
    const { container } = render(
      <CustomerModal
        isOpen={false}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(container.firstChild).toBeNull()
  })

  it("merender form dengan initial value dan judul yang tepat saat isOpen true", () => {
    render(
      <CustomerModal
        isOpen={true}
        initialName="Budi"
        initialTable="05"
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Data Pelanggan")).toBeInTheDocument()
    expect(screen.getByLabelText("Nama Pelanggan")).toHaveValue("Budi")
    expect(screen.getByLabelText("Nomor Meja")).toHaveValue("05")
  })

  it("memanggil onSave dengan nilai yang diinput saat tombol simpan diklik", () => {
    const handleSave = vi.fn()
    render(
      <CustomerModal
        isOpen={true}
        onSave={handleSave}
        onClose={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Siti Rahma" } })
    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "12" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan Data" }))

    expect(handleSave).toHaveBeenCalledWith("Siti Rahma", "12")
  })

  it("memanggil onClose saat tombol Batal atau tombol tutup diklik", () => {
    const handleClose = vi.fn()
    render(
      <CustomerModal
        isOpen={true}
        onSave={vi.fn()}
        onClose={handleClose}
      />,
    )

    fireEvent.click(screen.getByRole("button", { name: "Batal" }))
    expect(handleClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByLabelText("Tutup modal data pelanggan"))
    expect(handleClose).toHaveBeenCalledTimes(2)
  })
})
