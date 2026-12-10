import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { VariantEditor } from "./variant-editor"

const variants = [
  { id: "v1", name: "Panas", priceDelta: 0, isActive: true },
  { id: "v2", name: "Es", priceDelta: 2000, isActive: true },
]

describe("VariantEditor", () => {
  it("menampilkan pesan kosong bila tanpa varian", () => {
    render(<VariantEditor variants={[]} onChange={vi.fn()} />)
    expect(screen.getByText(/Belum ada varian/)).toBeInTheDocument()
  })

  it("menambah baris varian baru", () => {
    const onChange = vi.fn()
    render(<VariantEditor variants={variants} onChange={onChange} />)
    fireEvent.click(screen.getByRole("button", { name: "Tambah Varian" }))
    expect(onChange).toHaveBeenCalledWith([...variants, { name: "", priceDelta: 0, isActive: true }])
  })

  it("mengubah nama, harga, status, dan menghapus baris", () => {
    const onChange = vi.fn()
    render(<VariantEditor variants={variants} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText("Nama varian 2"), { target: { value: "Dingin" } })
    expect(onChange).toHaveBeenLastCalledWith([variants[0], { ...variants[1], name: "Dingin" }])

    fireEvent.change(screen.getByLabelText("Tambahan harga varian 1"), { target: { value: "1500" } })
    expect(onChange).toHaveBeenLastCalledWith([{ ...variants[0], priceDelta: 1500 }, variants[1]])

    fireEvent.click(screen.getByLabelText("Varian 1 aktif"))
    expect(onChange).toHaveBeenLastCalledWith([{ ...variants[0], isActive: false }, variants[1]])

    fireEvent.click(screen.getByRole("button", { name: "Hapus varian 1" }))
    expect(onChange).toHaveBeenLastCalledWith([variants[1]])
  })

  it("menonaktifkan input saat disabled", () => {
    render(<VariantEditor variants={variants} onChange={vi.fn()} disabled />)
    expect(screen.getByLabelText("Nama varian 1")).toBeDisabled()
  })
})
