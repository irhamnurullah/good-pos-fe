import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ProductEditModal } from "./product-edit-modal"
import type { ProductItem } from "./product-table-row"

const categories = [
  { id: "enc-kopi", name: "Kopi" },
  { id: "enc-makanan", name: "Makanan" },
]

const product: ProductItem = {
  id: "p1",
  name: "Kopi Susu",
  sku: "KPI-001",
  category: "Makanan",
  categoryId: "id-lain-karena-iv-acak",
  price: 22000,
  stock: 64,
  lowStockThreshold: 7,
  status: "active",
  imageSrc: "/assets/kasir/matcha.png",
  description: "Enak",
  variants: [{ id: "v1", name: "Es", priceDelta: 2000, isActive: true }],
}

describe("ProductEditModal", () => {
  it("tidak merender apa pun saat tertutup", () => {
    const { container } = render(
      <ProductEditModal isOpen={false} categories={categories} onClose={vi.fn()} onSave={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("mode tambah: validasi nama wajib dan kirim nilai lengkap", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    render(<ProductEditModal isOpen categories={categories} onClose={onClose} onSave={onSave} />)

    expect(screen.getByRole("heading", { name: "Tambah Produk" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Nama produk wajib diisi")
    expect(onSave).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText("Nama Produk"), { target: { value: "Americano" } })
    fireEvent.change(screen.getByLabelText("Harga"), { target: { value: "18000" } })
    fireEvent.change(screen.getByLabelText("Stok Awal"), { target: { value: "10" } })
    fireEvent.change(screen.getByLabelText("Kategori"), { target: { value: "enc-makanan" } })
    fireEvent.click(screen.getByRole("button", { name: "Tambah Varian" }))
    fireEvent.change(screen.getByLabelText("Nama varian 1"), { target: { value: "Panas" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))

    await waitFor(() => expect(onSave).toHaveBeenCalled())
    expect(onSave.mock.calls[0][0]).toMatchObject({
      name: "Americano",
      categoryId: "enc-makanan",
      price: 18000,
      stock: 10,
      lowStockThreshold: 5,
      isActive: true,
      variants: [{ name: "Panas", priceDelta: 0, isActive: true }],
    })
    expect(onClose).toHaveBeenCalled()
  })

  it("mode ubah: prefilled, kategori dicocokkan lewat nama, stok hanya baca", () => {
    render(<ProductEditModal isOpen product={product} categories={categories} onClose={vi.fn()} onSave={vi.fn()} />)
    expect(screen.getByRole("heading", { name: "Ubah Produk" })).toBeInTheDocument()
    expect(screen.getByLabelText("Nama Produk")).toHaveValue("Kopi Susu")
    expect(screen.getByLabelText("Kategori")).toHaveValue("enc-makanan")
    expect(screen.getByLabelText(/^Stok/)).toBeDisabled()
    expect(screen.getByLabelText("Batas Stok Menipis")).toHaveValue(7)
    // gambar placeholder tidak diisikan ke field URL
    expect(screen.getByLabelText("URL Gambar")).toHaveValue("")
    expect(screen.getByLabelText("Nama varian 1")).toHaveValue("Es")
  })

  it("menampilkan error dari onSave dan tidak menutup modal", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("SKU sudah dipakai"))
    const onClose = vi.fn()
    render(<ProductEditModal isOpen product={product} categories={categories} onClose={onClose} onSave={onSave} />)
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByText("SKU sudah dipakai")).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it("menolak varian tanpa nama", async () => {
    const onSave = vi.fn()
    render(
      <ProductEditModal
        isOpen
        product={{ ...product, variants: [{ name: "", priceDelta: 0, isActive: true }] }}
        categories={categories}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(await screen.findByText("Nama varian wajib diisi")).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })
})
