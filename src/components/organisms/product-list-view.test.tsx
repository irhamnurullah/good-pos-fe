import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { ProductItem } from "@/components/molecules/product-table-row"
import { ProductListView } from "./product-list-view"

const products: ProductItem[] = [
  { id: "p1", name: "Kopi Susu", sku: "KPI-001", category: "Kopi", price: 22000, stock: 64, status: "active" },
  { id: "p2", name: "Croissant", sku: "MKN-001", category: "Makanan", price: 24000, stock: 8, status: "active" },
]

const handlers = () => ({
  onAddProduct: vi.fn(),
  onEditProduct: vi.fn(),
  onDeleteProduct: vi.fn(),
})

describe("ProductListView", () => {
  it("merender header tabel Figma dan baris produk", () => {
    render(<ProductListView products={products} {...handlers()} />)
    for (const col of ["Gambar", "Nama Produk", "Kategori", "Harga", "Variant", "Stok", "Tindakan"]) {
      expect(screen.getByRole("columnheader", { name: col })).toBeInTheDocument()
    }
    expect(screen.getByText("Kopi Susu")).toBeInTheDocument()
    expect(screen.getByText("Croissant")).toBeInTheDocument()
  })

  it("mencari berdasarkan nama atau SKU", () => {
    render(<ProductListView products={products} {...handlers()} />)
    const search = screen.getByPlaceholderText("Cari nama atau SKU")
    fireEvent.change(search, { target: { value: "mkn" } })
    expect(screen.queryByText("Kopi Susu")).not.toBeInTheDocument()
    expect(screen.getByText("Croissant")).toBeInTheDocument()

    fireEvent.change(search, { target: { value: "zzz" } })
    expect(screen.getByText("Produk tidak ditemukan")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Hapus pencarian" }))
    expect(screen.getByText("Kopi Susu")).toBeInTheDocument()
  })

  it("empty state sesuai Figma dengan tombol tambah", () => {
    const h = handlers()
    render(<ProductListView products={[]} {...h} />)
    expect(screen.getByText("Belum ada produk")).toBeInTheDocument()
    expect(screen.getByText("Buat produk untuk memulai transaksi.")).toBeInTheDocument()
    const buttons = screen.getAllByRole("button", { name: "Tambah Produk" })
    expect(buttons).toHaveLength(2)
    fireEvent.click(buttons[1])
    expect(h.onAddProduct).toHaveBeenCalled()
  })

  it("state memuat dan error dengan coba lagi", () => {
    const onRetry = vi.fn()
    const { rerender } = render(<ProductListView products={[]} isLoading {...handlers()} />)
    expect(screen.getByText("Memuat produk...")).toBeInTheDocument()
    rerender(<ProductListView products={[]} error="Server mati" onRetry={onRetry} {...handlers()} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Server mati")
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(onRetry).toHaveBeenCalled()
  })

  it("meneruskan aksi ubah/hapus dan menyembunyikannya untuk kasir", () => {
    const h = handlers()
    const { rerender } = render(<ProductListView products={products} {...h} />)
    fireEvent.click(screen.getByRole("button", { name: "Ubah Kopi Susu" }))
    fireEvent.click(screen.getByRole("button", { name: "Hapus Croissant" }))
    expect(h.onEditProduct).toHaveBeenCalledWith(products[0])
    expect(h.onDeleteProduct).toHaveBeenCalledWith(products[1])

    rerender(<ProductListView products={products} canManage={false} {...h} />)
    expect(screen.queryByRole("button", { name: "Tambah Produk" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /^Ubah/ })).not.toBeInTheDocument()
  })
})
