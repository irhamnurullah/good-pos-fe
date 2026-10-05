import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ProductCatalog } from "./product-catalog"

describe("ProductCatalog", () => {
  const dummyProducts = [
    { id: "1", name: "Iced Matcha", price: 25000, category: "Minuman" },
    { id: "2", name: "Roti Bakar", price: 15000, category: "Makanan" },
  ]

  it("merender daftar produk dan input pencarian", () => {
    render(<ProductCatalog products={dummyProducts} onSelectProduct={vi.fn()} />)
    expect(screen.getByPlaceholderText("Cari produk")).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.getByText("Roti Bakar")).toBeInTheDocument()
  })

  it("memfilter produk berdasarkan pencarian teks", () => {
    render(<ProductCatalog products={dummyProducts} onSelectProduct={vi.fn()} />)
    const input = screen.getByPlaceholderText("Cari produk")
    fireEvent.change(input, { target: { value: "Matcha" } })

    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
    expect(screen.queryByText("Roti Bakar")).not.toBeInTheDocument()
  })

  it("memanggil onSelectProduct saat produk dipilih", () => {
    const handleSelect = vi.fn()
    render(<ProductCatalog products={dummyProducts} onSelectProduct={handleSelect} />)
    fireEvent.click(screen.getByText("Iced Matcha"))
    expect(handleSelect).toHaveBeenCalledWith(dummyProducts[0])
  })

  it("menampilkan tampilan kosong (empty state) jika pencarian nihil dan tombol reset filter bekerja", () => {
    render(<ProductCatalog products={dummyProducts} onSelectProduct={vi.fn()} />)
    const input = screen.getByPlaceholderText("Cari produk")
    fireEvent.change(input, { target: { value: "Burger" } })

    expect(screen.getByTestId("empty-search-state")).toBeInTheDocument()
    expect(screen.getByText("Produk tidak ditemukan")).toBeInTheDocument()

    const resetBtn = screen.getByRole("button", { name: "Reset Filter" })
    fireEvent.click(resetBtn)

    expect(screen.queryByTestId("empty-search-state")).not.toBeInTheDocument()
    expect(screen.getByText("Iced Matcha")).toBeInTheDocument()
  })
})
