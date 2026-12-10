import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { TablePaxModal } from "./table-pax-modal"

describe("TablePaxModal", () => {
  it("mengisi meja dan pax lalu menyimpan", () => {
    const handleSave = vi.fn()
    render(<TablePaxModal isOpen onSave={handleSave} onClose={vi.fn()} />)
    expect(screen.getByText("Pilih meja & pax")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Kurangi pax" })).toBeDisabled()

    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "2" } })
    fireEvent.click(screen.getByRole("button", { name: "Tambah pax" }))
    fireEvent.click(screen.getByRole("button", { name: "Tambah pax" }))
    expect(screen.getByLabelText("Jumlah pax")).toHaveValue("2")
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(handleSave).toHaveBeenCalledWith("2", 2)
  })

  it("pax 0 dikirim sebagai undefined dan nilai awal dipakai", () => {
    const handleSave = vi.fn()
    render(<TablePaxModal isOpen initialTable="7" initialPax={1} onSave={handleSave} onClose={vi.fn()} />)
    expect(screen.getByLabelText("Nomor Meja")).toHaveValue("7")
    fireEvent.click(screen.getByRole("button", { name: "Kurangi pax" }))
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(handleSave).toHaveBeenCalledWith("7", undefined)
  })
})
