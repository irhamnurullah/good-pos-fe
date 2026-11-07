import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { CustomerModal, normalizeLocalPhone } from "./customer-modal"

describe("CustomerModal", () => {
  it("tidak me-render apapun ketika isOpen bernilai false", () => {
    const { container } = render(<CustomerModal isOpen={false} onSave={vi.fn()} onClose={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it("mode bawaan (kompatibel): nama + nomor meja, tombol Simpan Data", () => {
    const handleSave = vi.fn()
    render(<CustomerModal isOpen initialName="Budi" initialTable="05" onSave={handleSave} onClose={vi.fn()} />)

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Data Pelanggan")).toBeInTheDocument()
    expect(screen.getByLabelText("Nama Pelanggan")).toHaveValue("Budi")
    expect(screen.getByLabelText("Nomor Meja")).toHaveValue("05")
    expect(screen.queryByLabelText("Nomor WhatsApp")).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Siti Rahma" } })
    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "12" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan Data" }))
    expect(handleSave).toHaveBeenCalledWith("Siti Rahma", "12")
  })

  it("mode Figma Kasir: nama + Nomor WhatsApp +62, tombol Simpan", () => {
    const handleSave = vi.fn()
    render(
      <CustomerModal
        isOpen
        showTable={false}
        showPhone
        showCancel={false}
        saveLabel="Simpan"
        onSave={handleSave}
        onClose={vi.fn()}
      />,
    )
    expect(screen.getByText("+62")).toBeInTheDocument()
    expect(screen.getByPlaceholderText("xxxx xxxx xxx")).toBeInTheDocument()
    expect(screen.queryByLabelText("Nomor Meja")).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Batal" })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Jaja Jatnika" } })
    fireEvent.change(screen.getByLabelText("Nomor WhatsApp"), { target: { value: "085157776842" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(handleSave).toHaveBeenCalledWith("Jaja Jatnika", "", "+6285157776842")
  })

  it("memanggil onClose saat tombol Batal atau tombol tutup diklik", () => {
    const handleClose = vi.fn()
    render(<CustomerModal isOpen onSave={vi.fn()} onClose={handleClose} />)
    fireEvent.click(screen.getByRole("button", { name: "Batal" }))
    fireEvent.click(screen.getByLabelText("Tutup modal data pelanggan"))
    expect(handleClose).toHaveBeenCalledTimes(2)
  })

  it("normalizeLocalPhone membuang awalan +62/62/0", () => {
    expect(normalizeLocalPhone("+62 851-5777")).toBe("8515777")
    expect(normalizeLocalPhone("0851")).toBe("851")
    expect(normalizeLocalPhone("")).toBe("")
  })
})
