import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { ProdukPage } from "./produk-page"
import * as productsApi from "@/lib/api/products"

const mockApiProducts = [
  {
    id: "p1",
    name: "Iced Matcha Latte",
    sku: "MTC-001",
    category: "Minuman",
    stock: 45,
    is_active: true,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 25000 }],
  },
  {
    id: "p2",
    name: "Roti Bakar Cokelat",
    sku: "RTB-002",
    category: "Makanan",
    stock: 15,
    is_active: true,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 18000 }],
  },
]

describe("ProdukPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(productsApi, "getProductsApi").mockResolvedValue(mockApiProducts)
    vi.spyOn(productsApi, "createProductApi").mockImplementation(async (dto) => ({
      id: "p-new-123",
      name: dto.name,
      sku: dto.sku || "PRD-NEW",
      category: dto.category,
      stock: dto.stock ?? 0,
      is_active: dto.is_active ?? true,
      image_url: dto.image_url,
      master_price: [{ price: dto.price }],
    }))
    vi.spyOn(productsApi, "updateProductApi").mockImplementation(async (id, dto) => ({
      id,
      name: dto.name || "Updated Product",
      sku: dto.sku || "SKU-UPD",
      category: dto.category || "Minuman",
      stock: dto.stock ?? 10,
      is_active: dto.is_active ?? true,
      image_url: dto.image_url,
    }))
    vi.spyOn(productsApi, "setProductPriceApi").mockImplementation(async (id, price) => ({
      id: "price-new",
      product_id: id,
      price,
    }))
    vi.spyOn(productsApi, "deleteProductApi").mockResolvedValue({ id: "p1" })
  })

  it("merender halaman Produk dengan sidebar, header, dan tabel produk", () => {
    render(<ProdukPage />)

    expect(screen.getByRole("heading", { name: "Produk" })).toBeInTheDocument()
    expect(screen.getByText("Iced Matcha Latte")).toBeInTheDocument()
    expect(screen.getByText("Daftar Produk")).toBeInTheDocument()
  })

  it("memuat data produk dari GET /product saat mount", async () => {
    render(<ProdukPage />)

    expect(productsApi.getProductsApi).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(screen.getByText("Iced Matcha Latte")).toBeInTheDocument()
      expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    })
  })

  it("membuka modal tambah produk dan memanggil POST /product saat disimpan", async () => {
    render(<ProdukPage />)

    fireEvent.click(screen.getByRole("button", { name: "+ Tambah Produk" }))

    expect(screen.getByText("Tambah Produk Baru")).toBeInTheDocument()

    const nameInput = screen.getByLabelText(/Nama Produk/i)
    const priceInput = screen.getByLabelText(/Harga Jual/i)
    const stockInput = screen.getByLabelText(/Stok/i)

    fireEvent.change(nameInput, { target: { value: "Affogato Delight" } })
    fireEvent.change(priceInput, { target: { value: "27000" } })
    fireEvent.change(stockInput, { target: { value: "14" } })

    fireEvent.click(screen.getByRole("button", { name: "Simpan Produk" }))

    await waitFor(() => {
      expect(productsApi.createProductApi).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Affogato Delight",
          price: 27000,
          stock: 14,
        }),
      )
      expect(screen.queryByText("Tambah Produk Baru")).not.toBeInTheDocument()
      expect(screen.getByText("Affogato Delight")).toBeInTheDocument()
    })
  })

  it("membuka modal edit produk, memanggil PATCH /product/:id dan POST /product/:id/price saat harga berubah", async () => {
    render(<ProdukPage />)

    const editButtons = screen.getAllByRole("button", { name: "Ubah" })
    fireEvent.click(editButtons[0])

    expect(screen.getByText("Ubah Data Produk")).toBeInTheDocument()
    expect(screen.getByDisplayValue("Iced Matcha Latte")).toBeInTheDocument()

    const priceInput = screen.getByLabelText(/Harga Jual/i)
    fireEvent.change(priceInput, { target: { value: "42000" } })

    fireEvent.click(screen.getByRole("button", { name: "Simpan Produk" }))

    await waitFor(() => {
      expect(productsApi.updateProductApi).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({
          name: "Iced Matcha Latte",
        }),
      )
      expect(productsApi.setProductPriceApi).toHaveBeenCalledWith("p1", 42000)
      expect(screen.queryByText("Ubah Data Produk")).not.toBeInTheDocument()
      expect(screen.getByText("Rp 42.000")).toBeInTheDocument()
    })
  })

  it("memanggil DELETE /product/:id saat tombol Hapus diklik dan disetujui", async () => {
    const confirmSpy = vi.fn().mockReturnValue(true)
    window.confirm = confirmSpy

    render(<ProdukPage />)

    const deleteButtons = screen.getAllByRole("button", { name: "Hapus" })
    fireEvent.click(deleteButtons[0])

    expect(confirmSpy).toHaveBeenCalledWith(
      expect.stringContaining("Iced Matcha Latte"),
    )

    await waitFor(() => {
      expect(productsApi.deleteProductApi).toHaveBeenCalledWith("p1")
      expect(screen.queryByText("MTC-001")).not.toBeInTheDocument()
    })
  })

  it("memanggil PATCH /product/:id saat tombol toggle status diklik", async () => {
    render(<ProdukPage />)

    const statusToggleButtons = screen.getAllByTitle("Klik untuk mengubah status produk")
    fireEvent.click(statusToggleButtons[0])

    await waitFor(() => {
      expect(productsApi.updateProductApi).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({
          is_active: false,
        }),
      )
    })
  })

  it("memicu onSelectMenu saat menu sidebar diklik", () => {
    const handleSelectMenu = vi.fn()
    render(<ProdukPage onSelectMenu={handleSelectMenu} />)

    fireEvent.click(screen.getByRole("button", { name: "Kasir" }))
    expect(handleSelectMenu).toHaveBeenCalledWith("cashier")
  })
})
