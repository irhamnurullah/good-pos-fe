import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ProductCatalog } from "./product-catalog"

const products = [
  { id: "1", name: "Iced Matcha", price: 25000, category: "Minuman", stock: 10 },
  { id: "2", name: "Roti Bakar", price: 15000, category: "Makanan", stock: 0 },
  {
    id: "3",
    name: "Kopi Susu",
    price: 20000,
    category: "Minuman",
    variants: [{ id: "v1", name: "Large", priceDelta: 5000 }],
  },
]

describe("ProductCatalog", () => {
  it("merender produk, pencarian 'Cari menu', dan kategori 'Semua' di depan", () => {
    render(<ProductCatalog products={products} onSelectProduct={vi.fn()} />)
    expect(screen.getByPlaceholderText("Cari menu")).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("Rp25.000")).toBeInTheDocument()
    const pills = screen.getAllByRole("button", { pressed: false }).map((b) => b.textContent)
    expect(pills).toEqual(["Minuman", "Makanan"])
    expect(screen.getByRole("button", { name: "Semua", pressed: true })).toBeInTheDocument()
  })

  it("memakai urutan kategori dari API dan membandingkan lewat nama", () => {
    render(
      <ProductCatalog products={products} categories={["Makanan", "Minuman", "Dessert"]} onSelectProduct={vi.fn()} />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Makanan" }))
    expect(screen.getByText("Roti Bakar")).toBeInTheDocument()
    expect(screen.queryByText("Iced Matcha")).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Dessert" }))
    expect(screen.getByText("Produk tidak ditemukan")).toBeInTheDocument()
    expect(screen.getByText("Coba kata kunci atau filter lainnya.")).toBeInTheDocument()
  })

  it("memfilter produk berdasarkan pencarian dan menghapus kata kunci", () => {
    render(<ProductCatalog products={products} onSelectProduct={vi.fn()} />)
    fireEvent.change(screen.getByPlaceholderText("Cari menu"), { target: { value: "matcha" } })
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.queryByText("Kopi Susu")).not.toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText("Cari menu"), { target: { value: "Burger" } })
    expect(screen.getByTestId("empty-search-state")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Hapus kata kunci pencarian" }))
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
  })

  it("dropdown daftar kategori memilih filter", () => {
    render(<ProductCatalog products={products} onSelectProduct={vi.fn()} />)
    fireEvent.click(screen.getByRole("button", { name: "Tampilan daftar kategori" }))
    expect(screen.getByRole("listbox", { name: "Daftar kategori" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("option", { name: "Makanan" }))
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    expect(screen.getByText("Roti Bakar")).toBeInTheDocument()
    expect(screen.queryByText("Iced Matcha")).not.toBeInTheDocument()
  })

  it("memanggil onSelectProduct; produk stok 0 tidak bisa dipilih", () => {
    const handleSelect = vi.fn()
    render(<ProductCatalog products={products} onSelectProduct={handleSelect} />)
    fireEvent.click(screen.getByText("Iced Matcha"))
    expect(handleSelect).toHaveBeenCalledWith(products[0])

    expect(screen.getByText("Habis")).toBeInTheDocument()
    fireEvent.click(screen.getByText("Roti Bakar"))
    expect(handleSelect).toHaveBeenCalledTimes(1)
    expect(screen.getByText("1 varian")).toBeInTheDocument()
  })

  it("state loading, error, dan belum ada produk", () => {
    const { rerender } = render(<ProductCatalog products={[]} isLoading onSelectProduct={vi.fn()} />)
    expect(screen.getByTestId("catalog-loading")).toBeInTheDocument()

    const handleRetry = vi.fn()
    rerender(<ProductCatalog products={[]} error="Server tidak merespons" onRetry={handleRetry} onSelectProduct={vi.fn()} />)
    expect(screen.getByText("Gagal memuat produk")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(handleRetry).toHaveBeenCalledTimes(1)

    const handleCreate = vi.fn()
    rerender(<ProductCatalog products={[]} onCreateProduct={handleCreate} onSelectProduct={vi.fn()} />)
    expect(screen.getByText("Belum ada produk")).toBeInTheDocument()
    expect(screen.getByText("Buat produk untuk memulai transaksi.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tambah Produk" }))
    expect(handleCreate).toHaveBeenCalledTimes(1)
  })
})
