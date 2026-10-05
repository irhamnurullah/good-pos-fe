import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { KasirPage } from "./kasir-page"
import * as productsApi from "@/lib/api/products"
import * as ordersApi from "@/lib/api/orders"

const mockApiProducts = [
  {
    id: "prod-1",
    name: "Iced Matcha",
    category: "Minuman",
    stock: 20,
    is_active: true,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 25000 }],
  },
  {
    id: "prod-2",
    name: "Roti Bakar Cokelat",
    category: "Makanan",
    stock: 15,
    is_active: true,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 18000 }],
  },
  {
    id: "prod-3",
    name: "Matcha Mille Crepes",
    category: "Dessert",
    stock: 10,
    is_active: true,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 35000 }],
  },
  {
    id: "prod-4",
    name: "Caramel Macchiato Nonaktif",
    category: "Minuman",
    stock: 0,
    is_active: false,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 28000 }],
  },
]

describe("KasirPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(productsApi, "getProductsApi").mockResolvedValue(mockApiProducts)
    vi.spyOn(ordersApi, "createOrderApi").mockImplementation(async (dto) => ({
      id: "ord-new-123",
      customer_name: dto.customer_name,
      type_order: dto.type_order,
      status: dto.status || "pending",
      payment_amount: 25000,
      invoice: "INV-20261005-0099",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }))
  })

  it("merender halaman kasir dengan katalog produk dan keranjang kosong", () => {
    render(<KasirPage />)
    expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(screen.getAllByText("Iced Matcha").length).toBeGreaterThan(0)
  })

  it("membaca produk dari GET /product dan menyaring produk nonaktif dari kasir", async () => {
    render(<KasirPage />)

    expect(productsApi.getProductsApi).toHaveBeenCalledTimes(1)

    // Produk aktif tampil
    await waitFor(() => {
      expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
      expect(screen.getByText("Matcha Mille Crepes")).toBeInTheDocument()
    })

    // Produk nonaktif tidak tampil di kasir
    expect(screen.queryByText("Caramel Macchiato Nonaktif")).not.toBeInTheDocument()
  })

  it("filter kategori dan pencarian tetap bekerja di sisi klien", async () => {
    render(<KasirPage />)

    await waitFor(() => {
      expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    })

    // Filter kategori Makanan
    const makananPill = screen.getByRole("button", { name: "Makanan" })
    fireEvent.click(makananPill)

    expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    expect(screen.queryByText("Matcha Mille Crepes")).not.toBeInTheDocument()

    // Cari produk dengan input search
    const searchInput = screen.getByPlaceholderText("Cari produk")
    fireEvent.change(searchInput, { target: { value: "Roti" } })

    expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()

    // Reset filter jika pencarian tidak cocok
    fireEvent.change(searchInput, { target: { value: "TidakAda" } })
    expect(screen.getByText("Produk tidak ditemukan")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }))
    expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
  })

  it("menambahkan produk ke keranjang ketika kartu produk diklik", () => {
    render(<KasirPage />)
    const productCards = screen.getAllByRole("button", { name: /Iced Matcha/i })
    fireEvent.click(productCards[0])

    expect(screen.queryByText("Keranjang masih kosong")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Bayar" })).not.toBeDisabled()
  })

  it("tombol Bayar memanggil POST /order dengan pembayaran dan status paid", async () => {
    const handleOrderCreated = vi.fn()
    render(<KasirPage onOrderCreated={handleOrderCreated} />)

    await waitFor(() => {
      expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    })

    const productCards = screen.getAllByRole("button", { name: /Iced Matcha/i })
    fireEvent.click(productCards[0])

    // Klik tombol bayar di panel pesanan
    const payButton = screen.getByRole("button", { name: "Bayar" })
    fireEvent.click(payButton)

    // Modal Pembayaran muncul
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Pembayaran")).toBeInTheDocument()

    // Pilih Uang Pas lalu Selesaikan Pembayaran
    const uangPasBtn = screen.getByRole("button", { name: "Uang Pas" })
    fireEvent.click(uangPasBtn)

    const finishPayBtn = screen.getByRole("button", { name: "Selesaikan Pembayaran" })
    fireEvent.click(finishPayBtn)

    await waitFor(() => {
      expect(ordersApi.createOrderApi).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "paid",
          method_payment: "cash",
          type_order: "dine-in",
          items: expect.arrayContaining([
            expect.objectContaining({
              product_id: "prod-1",
              qty: 1,
            }),
          ]),
        }),
      )
      expect(screen.getByText("Pembayaran Berhasil!")).toBeInTheDocument()
    })

    // Struk Sukses muncul
    expect(screen.getByText("KOPI REMBULAN")).toBeInTheDocument()
    expect(handleOrderCreated).toHaveBeenCalled()

    // Klik Transaksi Baru
    const newTxBtn = screen.getByRole("button", { name: "Transaksi Baru" })
    fireEvent.click(newTxBtn)

    // Kembali ke keranjang kosong
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
  })

  it("tombol Simpan memanggil POST /order tanpa pembayaran dengan status pending dan mengosongkan keranjang", async () => {
    const handleOrderCreated = vi.fn()
    render(<KasirPage onOrderCreated={handleOrderCreated} />)

    await waitFor(() => {
      expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
    })

    const productCards = screen.getAllByRole("button", { name: /Iced Matcha/i })
    fireEvent.click(productCards[0])

    const saveButton = screen.getByRole("button", { name: "Simpan" })
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(ordersApi.createOrderApi).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "pending",
          type_order: "dine-in",
          items: expect.arrayContaining([
            expect.objectContaining({
              product_id: "prod-1",
              qty: 1,
            }),
          ]),
        }),
      )
      expect(screen.getByText("Pesanan berhasil disimpan sebagai draft.")).toBeInTheDocument()
      expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
      expect(handleOrderCreated).toHaveBeenCalled()
    })
  })

  it("dapat menambahkan catatan dan diskon ke item pesanan", () => {
    render(<KasirPage />)
    const productCards = screen.getAllByRole("button", { name: /Iced Matcha/i })
    fireEvent.click(productCards[0])

    // Klik tombol tambah catatan
    const noteBtn = screen.getByText("+ Catatan & Diskon")
    fireEvent.click(noteBtn)

    expect(screen.getByText("Catatan & Diskon")).toBeInTheDocument()

    // Isi catatan dan diskon
    const noteInput = screen.getByLabelText("Catatan Khusus")
    fireEvent.change(noteInput, { target: { value: "Less ice, gula 50%" } })

    const discount10 = screen.getByText("10%")
    fireEvent.click(discount10)

    const saveBtn = screen.getByText("Simpan Catatan")
    fireEvent.click(saveBtn)

    // Rincian baru muncul di keranjang
    expect(screen.getByText('"Less ice, gula 50%"')).toBeInTheDocument()
    expect(screen.getByText("-10%")).toBeInTheDocument()
  })
})
