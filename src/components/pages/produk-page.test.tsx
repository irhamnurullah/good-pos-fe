import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ProdukPage } from "./produk-page"
import * as api from "@/lib/api"
import { ApiError } from "@/lib/api"

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>()
  return {
    ...actual,
    getProductsApi: vi.fn(),
    getCategoriesApi: vi.fn(),
    createProductApi: vi.fn(),
    updateProductApi: vi.fn(),
    setProductPriceApi: vi.fn(),
    deleteProductApi: vi.fn(),
    createCategoryApi: vi.fn(),
    updateCategoryApi: vi.fn(),
    deleteCategoryApi: vi.fn(),
  }
})

const apiProducts: api.ApiProduct[] = [
  {
    id: "enc-p1",
    name: "Kopi Susu Gula Aren",
    sku: "KPI-001",
    master_category: { id: "enc-c1-x", name: "Kopi" },
    stock: 64,
    low_stock_threshold: 5,
    is_active: true,
    master_price: [{ price: 22000 }],
    variants: [
      { id: "enc-v1", name: "Panas", price_delta: 0, is_active: true },
      { id: "enc-v2", name: "Es", price_delta: 2000, is_active: true },
    ],
  },
  {
    id: "enc-p2",
    name: "Croissant",
    sku: "MKN-001",
    master_category: { id: "enc-c2-x", name: "Makanan" },
    stock: 8,
    is_active: true,
    master_price: [{ price: 24000 }],
    variants: [],
  },
]

const apiCategories: api.ApiCategory[] = [
  { id: "enc-c1", name: "Kopi", sort_order: 0, product_count: 1 },
  { id: "enc-c2", name: "Makanan", sort_order: 1, product_count: 1 },
]

const props = { onSelectMenu: vi.fn(), userName: "Ayu", userRole: "Supervisor" }

describe("ProdukPage", () => {
  beforeEach(() => {
    vi.mocked(api.getProductsApi).mockResolvedValue(apiProducts)
    vi.mocked(api.getCategoriesApi).mockResolvedValue(apiCategories)
    vi.mocked(api.createProductApi).mockResolvedValue(apiProducts[0])
    vi.mocked(api.updateProductApi).mockResolvedValue(apiProducts[0])
    vi.mocked(api.setProductPriceApi).mockResolvedValue({ price: 1 })
    vi.mocked(api.deleteProductApi).mockResolvedValue({})
    vi.mocked(api.deleteCategoryApi).mockResolvedValue({})
    vi.mocked(api.createCategoryApi).mockResolvedValue(apiCategories[0])
    window.confirm = vi.fn(() => true)
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it("memuat produk dari API dan menampilkan tabel", async () => {
    render(<ProdukPage {...props} />)
    expect(screen.getByRole("heading", { name: "Produk" })).toBeInTheDocument()
    expect(screen.getByText("Memuat produk...")).toBeInTheDocument()
    expect(await screen.findByText("Kopi Susu Gula Aren")).toBeInTheDocument()
    expect(screen.getByText("2 Variant")).toBeInTheDocument()
    expect(screen.getByText("Rp22.000")).toBeInTheDocument()
  })

  it("menampilkan empty state bila belum ada produk", async () => {
    vi.mocked(api.getProductsApi).mockResolvedValue([])
    render(<ProdukPage {...props} />)
    expect(await screen.findByText("Belum ada produk")).toBeInTheDocument()
  })

  it("menampilkan error dan bisa memuat ulang", async () => {
    vi.mocked(api.getProductsApi).mockRejectedValueOnce(new Error("Server tidak merespons"))
    render(<ProdukPage {...props} />)
    expect(await screen.findByText("Server tidak merespons")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(await screen.findByText("Kopi Susu Gula Aren")).toBeInTheDocument()
  })

  it("menambah produk dengan category_id dari daftar kategori", async () => {
    render(<ProdukPage {...props} />)
    await screen.findByText("Kopi Susu Gula Aren")
    fireEvent.click(screen.getByRole("button", { name: "Tambah Produk" }))
    const dialog = screen.getByRole("dialog")
    fireEvent.change(within(dialog).getByLabelText("Nama Produk"), { target: { value: "Americano" } })
    fireEvent.change(within(dialog).getByLabelText("Harga"), { target: { value: "18000" } })
    fireEvent.change(within(dialog).getByLabelText("Stok Awal"), { target: { value: "12" } })
    fireEvent.change(within(dialog).getByLabelText("Kategori"), { target: { value: "enc-c2" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }))

    await waitFor(() => expect(api.createProductApi).toHaveBeenCalled())
    expect(vi.mocked(api.createProductApi).mock.calls[0][0]).toMatchObject({
      name: "Americano",
      category_id: "enc-c2",
      price: 18000,
      stock: 12,
      low_stock_threshold: 5,
      is_active: true,
      variants: [],
    })
    expect(await screen.findByText('Produk "Americano" berhasil ditambahkan.')).toBeInTheDocument()
  })

  it("mengubah produk: varian dikirim lengkap, stok tidak dikirim, harga lewat endpoint harga", async () => {
    render(<ProdukPage {...props} />)
    await screen.findByText("Kopi Susu Gula Aren")
    fireEvent.click(screen.getByRole("button", { name: "Ubah Kopi Susu Gula Aren" }))
    const dialog = screen.getByRole("dialog")
    expect(within(dialog).getByLabelText("Kategori")).toHaveValue("enc-c1")
    fireEvent.change(within(dialog).getByLabelText("Harga"), { target: { value: "23000" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Hapus varian 1" }))
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }))

    await waitFor(() => expect(api.updateProductApi).toHaveBeenCalled())
    const [id, body] = vi.mocked(api.updateProductApi).mock.calls[0]
    expect(id).toBe("enc-p1")
    expect(body).toMatchObject({
      category_id: "enc-c1",
      variants: [{ id: "enc-v2", name: "Es", price_delta: 2000, is_active: true }],
    })
    expect(body).not.toHaveProperty("stock")
    await waitFor(() => expect(api.setProductPriceApi).toHaveBeenCalledWith("enc-p1", 23000))
  })

  it("menghapus produk setelah konfirmasi", async () => {
    render(<ProdukPage {...props} />)
    await screen.findByText("Croissant")
    fireEvent.click(screen.getByRole("button", { name: "Hapus Croissant" }))
    await waitFor(() => expect(api.deleteProductApi).toHaveBeenCalledWith("enc-p2"))
    await waitFor(() => expect(screen.queryByText("Croissant")).not.toBeInTheDocument())
  })

  it("tab Kategori: menampilkan pesan error server saat hapus kategori yang masih dipakai", async () => {
    vi.mocked(api.deleteCategoryApi).mockRejectedValue(
      new ApiError("Kategori masih dipakai 1 produk", 400),
    )
    render(<ProdukPage {...props} />)
    fireEvent.click(screen.getByRole("tab", { name: "Kategori" }))
    expect(await screen.findByText("Makanan")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Hapus kategori Kopi" }))
    expect(await screen.findByText("Kategori masih dipakai 1 produk")).toBeInTheDocument()
    expect(screen.getByText("Kopi")).toBeInTheDocument()
  })

  it("tab Kategori: menambah kategori", async () => {
    render(<ProdukPage {...props} />)
    fireEvent.click(screen.getByRole("tab", { name: "Kategori" }))
    await screen.findByText("Makanan")
    fireEvent.click(screen.getByRole("button", { name: "Tambah Kategori" }))
    fireEvent.change(screen.getByLabelText("Nama Kategori"), { target: { value: "Snack" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() =>
      expect(api.createCategoryApi).toHaveBeenCalledWith({ name: "Snack", sort_order: 0 }),
    )
  })

  it("Kasir tidak melihat aksi tambah/ubah/hapus", async () => {
    render(<ProdukPage {...props} userRole="Kasir" />)
    await screen.findByText("Kopi Susu Gula Aren")
    expect(screen.queryByRole("button", { name: "Tambah Produk" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /^Ubah/ })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("tab", { name: "Kategori" }))
    await screen.findByText("Makanan")
    expect(screen.queryByRole("button", { name: "Tambah Kategori" })).not.toBeInTheDocument()
  })
})
