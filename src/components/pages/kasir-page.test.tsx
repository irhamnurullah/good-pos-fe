import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { KasirPage } from "./kasir-page"
import type { ApiOrder, ApiProduct } from "@/lib/api/mappers"
import type { CreateOrderInput } from "@/lib/api/orders"
import type { OrderData } from "@/components/molecules/order-card"

const getProductsApi = vi.fn()
const getCategoriesApi = vi.fn()
const createOrderApi = vi.fn()
const updateOrderDetailsApi = vi.fn()
const replaceOrderItemsApi = vi.fn()
const payDraftOrderApi = vi.fn()
const updateOrderStatusApi = vi.fn()

vi.mock("@/lib/api/products", () => ({
  getProductsApi: (...args: unknown[]) => getProductsApi(...args),
}))
vi.mock("@/lib/api/categories", () => ({
  getCategoriesApi: (...args: unknown[]) => getCategoriesApi(...args),
}))
vi.mock("@/lib/api/orders", () => ({
  createOrderApi: (...args: unknown[]) => createOrderApi(...args),
  updateOrderDetailsApi: (...args: unknown[]) => updateOrderDetailsApi(...args),
  replaceOrderItemsApi: (...args: unknown[]) => replaceOrderItemsApi(...args),
  payDraftOrderApi: (...args: unknown[]) => payDraftOrderApi(...args),
  updateOrderStatusApi: (...args: unknown[]) => updateOrderStatusApi(...args),
}))

const cat = (name: string) => ({ id: `enc-${name}`, name })

const mockApiProducts: ApiProduct[] = [
  {
    id: "prod-1",
    name: "Iced Matcha",
    master_category: cat("Minuman"),
    stock: 20,
    is_active: true,
    image_url: "/assets/kasir/matcha.png",
    master_price: [{ price: 25000 }],
  },
  {
    id: "prod-2",
    name: "Roti Bakar Cokelat",
    master_category: cat("Makanan"),
    stock: 1,
    is_active: true,
    master_price: [{ price: 18000 }],
  },
  {
    id: "prod-3",
    name: "Kopi Susu",
    master_category: cat("Minuman"),
    stock: 10,
    is_active: true,
    master_price: [{ price: 20000 }],
    variants: [
      { id: "var-1", name: "Regular", price_delta: 0, is_active: true },
      { id: "var-2", name: "Large", price_delta: 5000, is_active: true },
    ],
  },
  {
    id: "prod-4",
    name: "Croissant Habis",
    master_category: cat("Makanan"),
    stock: 0,
    is_active: true,
    master_price: [{ price: 24000 }],
  },
  {
    id: "prod-5",
    name: "Caramel Nonaktif",
    master_category: cat("Minuman"),
    stock: 5,
    is_active: false,
    master_price: [{ price: 28000 }],
  },
]

function apiOrderFrom(dto: CreateOrderInput): ApiOrder {
  const paid = Boolean(dto.method_payment)
  return {
    id: "enc-ord-1",
    customer_name: dto.customer_name,
    customer_phone: dto.customer_phone ?? null,
    type_order: dto.type_order,
    table_number: dto.table_number ?? null,
    status: paid ? "paid" : "pending",
    method_payment: dto.method_payment ?? null,
    subtotal: 25000,
    discount_total: 0,
    service_charge: 1250,
    tax_amount: 2888,
    rounding: 62,
    payment_amount: 29200,
    amount_paid: paid ? (dto.amount_paid ?? 29200) : null,
    change_amount: paid ? Math.max(0, (dto.amount_paid ?? 29200) - 29200) : null,
    bank_name: dto.bank_name ?? null,
    invoice: "INV-20261107-0099",
    created_at: "2026-11-07T10:00:00.000Z",
    updated_at: "2026-11-07T10:00:00.000Z",
  }
}

async function renderLoaded(props: Parameters<typeof KasirPage>[0] = {}) {
  render(<KasirPage {...props} />)
  await screen.findByText("Roti Bakar Cokelat")
}

function addIcedMatcha() {
  // Batasi ke katalog (area utama) — panel pesanan juga punya tombol bernama "Iced Matcha"
  fireEvent.click(within(screen.getByRole("main")).getByRole("button", { name: /Iced Matcha/ }))
}

describe("KasirPage", () => {
  beforeEach(() => {
    getProductsApi.mockReset().mockResolvedValue(mockApiProducts)
    getCategoriesApi.mockReset().mockResolvedValue([
      { id: "c2", name: "Makanan", sort_order: 2 },
      { id: "c1", name: "Minuman", sort_order: 1 },
    ])
    createOrderApi.mockReset().mockImplementation(async (dto: CreateOrderInput) => apiOrderFrom(dto))
    updateOrderDetailsApi.mockReset().mockResolvedValue({})
    updateOrderStatusApi.mockReset().mockImplementation(async () => ({
      ...apiOrderFrom({ customer_name: "Andra", type_order: "dine-in", items: [] }),
      status: "processing",
      invoice: "INV-20261107-0005",
    }))
    replaceOrderItemsApi.mockReset().mockImplementation(async () => ({
      ...apiOrderFrom({ customer_name: "Andra", type_order: "dine-in", items: [] }),
      invoice: "INV-20261107-0005",
    }))
    payDraftOrderApi.mockReset().mockImplementation(async (_id: string, p: { amount_paid?: number }) => ({
      ...apiOrderFrom({ customer_name: "Andra", type_order: "dine-in", method_payment: "cash", amount_paid: p.amount_paid, items: [] }),
      invoice: "INV-20261107-0005",
    }))
  })

  it("memuat produk aktif & kategori dari API (tanpa data mock)", async () => {
    render(<KasirPage />)
    expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
    expect(screen.getByTestId("catalog-loading")).toBeInTheDocument()
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()

    await screen.findByText("Roti Bakar Cokelat")
    expect(getProductsApi).toHaveBeenCalledWith({ active_only: true })
    expect(screen.queryByText("Caramel Nonaktif")).not.toBeInTheDocument()

    // Urutan kategori mengikuti sort_order API, "Semua" di depan
    const pills = ["Semua", "Minuman", "Makanan"].map((name) => screen.getByRole("button", { name }))
    expect(pills[0].compareDocumentPosition(pills[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(pills[1].compareDocumentPosition(pills[2]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Makanan" }))
    expect(screen.queryByText("Iced Matcha")).not.toBeInTheDocument()
    expect(screen.getByText("Roti Bakar Cokelat")).toBeInTheDocument()
  })

  it("state galat dengan tombol Coba Lagi", async () => {
    getProductsApi.mockRejectedValueOnce(new Error("Server tidak merespons"))
    render(<KasirPage />)
    expect(await screen.findByText("Gagal memuat produk")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(await screen.findByText("Roti Bakar Cokelat")).toBeInTheDocument()
  })

  it("state belum ada produk mengarahkan ke menu Produk", async () => {
    getProductsApi.mockResolvedValueOnce([])
    const onSelectMenu = vi.fn()
    render(<KasirPage onSelectMenu={onSelectMenu} />)
    expect(await screen.findByText("Belum ada produk")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tambah Produk" }))
    expect(onSelectMenu).toHaveBeenCalledWith("products")
  })

  it("menambah produk, memilih varian, dan menolak produk habis / melebihi stok", async () => {
    await renderLoaded()

    addIcedMatcha()
    expect(screen.queryByText("Keranjang masih kosong")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Bayar" })).not.toBeDisabled()

    // Varian
    fireEvent.click(screen.getByRole("button", { name: /Kopi Susu/ }))
    expect(screen.getByText("Pilih Varian")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("radio", { name: /Large/ }))
    fireEvent.click(screen.getByRole("button", { name: /Tambah ke Pesanan/ }))
    expect(screen.getByText("Kopi Susu (Large)")).toBeInTheDocument()
    const cart = within(screen.getByRole("complementary", { name: "Panel pesanan" }))
    expect(cart.getAllByText("Rp25.000")).toHaveLength(2) // Iced Matcha + Kopi Susu Large (20.000 + 5.000)

    // Produk stok 0 tidak bisa ditambahkan
    expect(screen.getByRole("button", { name: /Croissant Habis/ })).toBeDisabled()

    // Stok 1: tombol tambah nonaktif setelah 1 item
    fireEvent.click(screen.getByRole("button", { name: /Roti Bakar Cokelat/ }))
    expect(screen.getByRole("button", { name: "Tambah Roti Bakar Cokelat" })).toBeDisabled()
  })

  it("Simpan membuat order pending (tanpa method_payment) dengan data pesanan lengkap", async () => {
    const onOrderCreated = vi.fn()
    await renderLoaded({ onOrderCreated })

    addIcedMatcha()
    fireEvent.click(screen.getByRole("button", { name: /Kopi Susu/ }))
    fireEvent.click(screen.getByRole("radio", { name: /Large/ }))
    fireEvent.click(screen.getByRole("button", { name: /Tambah ke Pesanan/ }))

    // Catatan produk
    fireEvent.click(screen.getByRole("button", { name: "Tambahkan catatan Iced Matcha" }))
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: "Gulanya sedikit" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(screen.getByText("Gulanya sedikit")).toBeInTheDocument()

    // Meja & pax
    fireEvent.click(screen.getByText("Pilih meja & pax"))
    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "2" } })
    fireEvent.click(screen.getByRole("button", { name: "Tambah pax" }))
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(screen.getByText("Meja 2 · 1 pax")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))

    await waitFor(() => expect(createOrderApi).toHaveBeenCalledTimes(1))
    const payload = createOrderApi.mock.calls[0][0] as CreateOrderInput
    expect(payload).toEqual(
      expect.objectContaining({
        customer_name: "Tamu",
        type_order: "dine-in",
        table_number: "2",
        pax: 1,
        items: [
          expect.objectContaining({ product_id: "prod-1", qty: 1, notes: "Gulanya sedikit" }),
          expect.objectContaining({ product_id: "prod-3", variant_id: "var-2", qty: 1 }),
        ],
      }),
    )
    expect(payload.method_payment).toBeUndefined()

    expect(await screen.findByText("Pesanan dibuat & tersimpan")).toBeInTheDocument()
    expect(
      screen.getByText("Masuk pada menu ‘Pesanan’ untuk menyelesaikan transaksi."),
    ).toBeInTheDocument()
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(onOrderCreated).toHaveBeenCalledWith(
      expect.objectContaining({ invoice: "INV-20261107-0099" }),
      expect.objectContaining({ invoice: "INV-20261107-0099" }),
    )
  })

  it("tipe Delivery + data pelanggan dikirim sebagai delivery_platform & customer_phone", async () => {
    await renderLoaded()
    addIcedMatcha()

    fireEvent.click(screen.getByRole("button", { name: "Tipe order: Dine In" }))
    fireEvent.click(screen.getByRole("radio", { name: "Delivery" }))
    fireEvent.change(screen.getByLabelText("Catatan"), { target: { value: "Shopee Food" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(screen.getByText("Catatan: Shopee Food")).toBeInTheDocument()

    fireEvent.click(screen.getByText("Tambah customer"))
    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Jaja Jatnika" } })
    fireEvent.change(screen.getByLabelText("Nomor WhatsApp"), { target: { value: "85157776842" } })
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Simpan" }))
    expect(screen.getByText("+6285157776842")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() =>
      expect(createOrderApi).toHaveBeenCalledWith(
        expect.objectContaining({
          customer_name: "Jaja Jatnika",
          customer_phone: "+6285157776842",
          type_order: "delivery",
          delivery_platform: "Shopee Food",
        }),
      ),
    )
  })

  it("Bayar → halaman Pembayaran → Pembayaran Berhasil → Transaksi Baru", async () => {
    const onOrderCreated = vi.fn()
    await renderLoaded({ onOrderCreated })
    addIcedMatcha()

    fireEvent.click(screen.getByRole("button", { name: "Bayar" }))
    expect(screen.getByRole("region", { name: "Pembayaran" })).toBeInTheDocument()
    expect(screen.getByText("Detail Pesanan")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "50.000" }))
    fireEvent.click(screen.getByRole("button", { name: "Selesaikan Pembayaran" }))

    await waitFor(() =>
      expect(createOrderApi).toHaveBeenCalledWith(
        expect.objectContaining({
          method_payment: "cash",
          amount_paid: 50000,
          type_order: "dine-in",
          items: [expect.objectContaining({ product_id: "prod-1", qty: 1 })],
        }),
      ),
    )

    expect(await screen.findByText("Pembayaran Berhasil")).toBeInTheDocument()
    expect(screen.getByTestId("success-invoice")).toHaveTextContent("INV-20261107-0099")
    // Nilai final dari server
    expect(screen.getAllByText("Rp29.200").length).toBeGreaterThan(0)
    expect(screen.getByText("Rp20.800")).toBeInTheDocument()
    expect(screen.getByText(/Kembali ke Kasir Dalam \(\d+ detik\)/)).toBeInTheDocument()
    expect(onOrderCreated).toHaveBeenCalledTimes(1)

    // Cetak struk membuka struk
    fireEvent.click(screen.getByRole("button", { name: "Cetak Struk" }))
    expect(screen.getByText("Struk Pembayaran")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }))

    fireEvent.click(screen.getByRole("button", { name: "Transaksi Baru" }))
    expect(await screen.findByText("Keranjang masih kosong")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
  })

  it("galat server saat bayar tampil di halaman pembayaran; tombol kembali ke kasir", async () => {
    createOrderApi.mockRejectedValueOnce(new Error("Nominal kurang dari total tagihan"))
    await renderLoaded()
    addIcedMatcha()

    fireEvent.click(screen.getByRole("button", { name: "Bayar" }))
    fireEvent.click(screen.getByRole("radio", { name: "QRIS" }))
    fireEvent.click(screen.getByRole("button", { name: "Selesaikan Pembayaran" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Nominal kurang dari total tagihan")
    fireEvent.click(screen.getByRole("button", { name: "Tutup dialog pembayaran" }))
    expect(screen.getByRole("heading", { name: "Kasir" })).toBeInTheDocument()
    expect(within(screen.getByRole("complementary", { name: "Panel pesanan" })).getByText("Iced Matcha")).toBeInTheDocument()
  })

  it("Batalkan pesanan menghapus semua detail dan produk", async () => {
    await renderLoaded()
    addIcedMatcha()
    fireEvent.click(screen.getByRole("button", { name: "Batalkan" }))
    expect(screen.getByText("Batalkan pesanan?")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Batalkan Pesanan" }))
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
  })

  it("mengurangi qty sampai 0 menghapus item", async () => {
    await renderLoaded()
    addIcedMatcha()
    fireEvent.click(screen.getByRole("button", { name: "Tambah Iced Matcha" }))
    expect(screen.getByLabelText("Jumlah")).toHaveTextContent("2")
    fireEvent.click(screen.getByRole("button", { name: "Kurangi Iced Matcha" }))
    fireEvent.click(screen.getByRole("button", { name: "Kurangi Iced Matcha" }))
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
  })

  describe("melanjutkan pesanan Ditahan", () => {
    // ID item berasal dari GET /order: berbeda string dengan ID katalog (enkripsi IV acak)
    const heldOrder: OrderData = {
      id: "enc-held-1",
      orderNumber: "INV-20261107-0005",
      date: "7 Nov 2026, 10:00",
      diningOption: "Dine In",
      customerName: "Andra",
      customerPhone: "+6281234",
      tableNumber: "4",
      pax: 2,
      status: "Menunggu",
      apiStatus: "pending",
      totalAmount: 29200,
      paymentMethod: "-",
      items: [
        { id: "enc-line-1", productId: "enc-prod-1-lain", name: "Iced Matcha", price: 25000, quantity: 1, note: "Less ice" },
      ],
    }

    async function renderContinuing() {
      const onContinueOrderLoaded = vi.fn()
      const onOrderCreated = vi.fn()
      await renderLoaded({ continueOrder: heldOrder, onContinueOrderLoaded, onOrderCreated })
      return { onContinueOrderLoaded, onOrderCreated }
    }

    it("memuat keranjang & data pesanan, lalu menandai sudah dimuat", async () => {
      const { onContinueOrderLoaded } = await renderContinuing()
      expect(screen.getByText("Melanjutkan pesanan INV-20261107-0005")).toBeInTheDocument()
      expect(screen.getByText("Less ice")).toBeInTheDocument()
      expect(screen.getByText("Meja 4 · 2 pax")).toBeInTheDocument()
      expect(onContinueOrderLoaded).toHaveBeenCalled()
    })

    it("menambah produk yang sama menggabungkan baris (dicocokkan lewat nama), Simpan memperbarui pesanan", async () => {
      const { onOrderCreated } = await renderContinuing()
      addIcedMatcha()
      fireEvent.click(within(screen.getByRole("main")).getByRole("button", { name: /Roti Bakar Cokelat/ }))

      fireEvent.click(screen.getByRole("button", { name: "Simpan" }))

      await waitFor(() => expect(replaceOrderItemsApi).toHaveBeenCalledTimes(1))
      expect(createOrderApi).not.toHaveBeenCalled()
      expect(updateOrderDetailsApi).toHaveBeenCalledWith(
        "enc-held-1",
        expect.objectContaining({ customer_name: "Andra", table_number: "4", pax: 2, type_order: "dine-in" }),
      )
      const [orderId, items] = replaceOrderItemsApi.mock.calls[0]
      expect(orderId).toBe("enc-held-1")
      expect(items).toEqual([
        expect.objectContaining({ product_id: "enc-prod-1-lain", qty: 2, notes: "Less ice" }),
        expect.objectContaining({ product_id: "prod-2", qty: 1 }),
      ])
      // header diperbarui sebelum item agar total dihitung dengan tipe order terbaru
      expect(updateOrderDetailsApi.mock.invocationCallOrder[0]).toBeLessThan(
        replaceOrderItemsApi.mock.invocationCallOrder[0],
      )
      expect(await screen.findByText("Pesanan diperbarui")).toBeInTheDocument()
      expect(screen.queryByText(/Melanjutkan pesanan/)).not.toBeInTheDocument()
      expect(onOrderCreated).toHaveBeenCalledTimes(1)
    })

    it("Bayar memperbarui item lalu membayar pesanan yang sama", async () => {
      await renderContinuing()
      addIcedMatcha()
      fireEvent.click(screen.getByRole("button", { name: "Bayar" }))
      fireEvent.click(screen.getByRole("button", { name: "100.000" }))
      fireEvent.click(screen.getByRole("button", { name: "Selesaikan Pembayaran" }))

      await waitFor(() =>
        expect(payDraftOrderApi).toHaveBeenCalledWith(
          "enc-held-1",
          expect.objectContaining({ method_payment: "cash", amount_paid: 100000 }),
        ),
      )
      expect(replaceOrderItemsApi).toHaveBeenCalledTimes(1)
      expect(createOrderApi).not.toHaveBeenCalled()
      expect(await screen.findByText("Pembayaran Berhasil")).toBeInTheDocument()
      expect(screen.getByTestId("success-invoice")).toHaveTextContent("INV-20261107-0005")
    })

    it("Batal lanjutkan mengosongkan keranjang tanpa memanggil API", async () => {
      await renderContinuing()
      fireEvent.click(screen.getByRole("button", { name: "Batal lanjutkan" }))
      expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument()
      expect(replaceOrderItemsApi).not.toHaveBeenCalled()
    })
  })

  it("Proses: pesanan dibuat berstatus processing tanpa pembayaran (bayar di akhir)", async () => {
    await renderLoaded()
    addIcedMatcha()
    fireEvent.click(screen.getByRole("button", { name: "Proses" }))
    await waitFor(() => expect(createOrderApi).toHaveBeenCalledTimes(1))
    const payload = createOrderApi.mock.calls[0][0] as CreateOrderInput
    expect(payload.status).toBe("processing")
    expect(payload.method_payment).toBeUndefined()
    expect(await screen.findByText("Pesanan diproses")).toBeInTheDocument()
  })

  it("Simpan mengirim status pending (ditahan)", async () => {
    await renderLoaded()
    addIcedMatcha()
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() => expect(createOrderApi).toHaveBeenCalledTimes(1))
    expect((createOrderApi.mock.calls[0][0] as CreateOrderInput).status).toBe("pending")
  })

  it("melanjutkan pesanan Ditahan lalu Proses: perbarui item kemudian ubah status ke processing", async () => {
    render(
      <KasirPage
        continueOrder={{
          id: "enc-held-9",
          orderNumber: "INV-20261107-0005",
          date: "",
          diningOption: "Dine In",
          customerName: "Andra",
          status: "Menunggu",
          isPaid: false,
          totalAmount: 0,
          paymentMethod: "-",
          items: [{ id: "l1", productId: "p-lain", name: "Iced Matcha", price: 25000, quantity: 1 }],
        }}
      />,
    )
    await screen.findByText("Roti Bakar Cokelat")
    fireEvent.click(screen.getByRole("button", { name: "Proses" }))
    await waitFor(() => expect(updateOrderStatusApi).toHaveBeenCalledWith("enc-held-9", "processing"))
    expect(replaceOrderItemsApi.mock.invocationCallOrder[0]).toBeLessThan(
      updateOrderStatusApi.mock.invocationCallOrder[0],
    )
    expect(createOrderApi).not.toHaveBeenCalled()
  })
})
