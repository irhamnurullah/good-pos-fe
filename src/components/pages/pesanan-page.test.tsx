import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { PesananPage } from "./pesanan-page"
import * as ordersApi from "@/lib/api/orders"

// Modal pembayaran milik modul Kasir di-stub agar test fokus pada alur halaman Pesanan
vi.mock("@/components/molecules/payment-modal", () => ({
  PaymentModal: ({ onSuccess, onClose }: { onSuccess: (r: unknown) => void; onClose: () => void }) => (
    <div role="dialog" aria-label="Pembayaran">
      <button
        type="button"
        onClick={() =>
          onSuccess({ paymentMethod: "Tunai", amountPaid: 50000, change: 15000, items: [] })
        }
      >
        Konfirmasi Bayar
      </button>
      <button type="button" onClick={onClose}>
        Tutup Bayar
      </button>
    </div>
  ),
}))

const product = (id: string, name: string, price: number) => ({
  id,
  name,
  category: "Minuman",
  master_price: [{ price }],
})

const mockApiOrders = [
  {
    id: "ord-1",
    customer_name: "Budi Santoso",
    type_order: "dine-in",
    table_number: "04",
    status: "paid",
    method_payment: "cash",
    payment_amount: 68000,
    amount_paid: 70000,
    change_amount: 2000,
    invoice: "INV-20260819-0001",
    created_at: "2026-08-19T17:52:00.000Z",
    updated_at: "2026-08-19T17:52:00.000Z",
    transaction_order: [
      { id: "t1", product_id: "p1", qty: 2, unit_price: 25000, total_price: 50000, notes: "Less ice", master_product: product("p1", "Iced Matcha", 25000) },
      { id: "t2", product_id: "p2", qty: 1, unit_price: 18000, total_price: 18000, master_product: product("p2", "Roti Bakar Cokelat", 18000) },
    ],
  },
  {
    id: "ord-2",
    customer_name: "Siti Rahma",
    type_order: "takeaway",
    status: "completed",
    method_payment: "qris",
    payment_amount: 24000,
    invoice: "INV-20260819-0002",
    created_at: "2026-08-19T18:05:00.000Z",
    updated_at: "2026-08-19T18:05:00.000Z",
    transaction_order: [
      { id: "t3", product_id: "p3", qty: 1, unit_price: 24000, total_price: 24000, master_product: product("p3", "Croissant Butter", 24000) },
    ],
  },
  {
    id: "ord-draft-1",
    customer_name: "Rian Pratama",
    type_order: "takeaway",
    status: "pending",
    method_payment: null,
    payment_amount: 35000,
    invoice: "INV-20260819-0003",
    created_at: "2026-08-19T17:30:00.000Z",
    updated_at: "2026-08-19T17:30:00.000Z",
    transaction_order: [
      { id: "t4", product_id: "p4", qty: 1, unit_price: 35000, total_price: 35000, master_product: product("p4", "Matcha Mille Crepes", 35000) },
    ],
  },
]

const asApi = (o: unknown) => o as ordersApi.ApiOrder

async function selectDraft() {
  render(<PesananPage />)
  const card = await screen.findByText("INV-20260819-0003")
  fireEvent.click(card)
  return screen.findByRole("button", { name: "Bayar" })
}

describe("PesananPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(ordersApi, "getOrdersApi").mockResolvedValue(mockApiOrders.map(asApi))
    vi.spyOn(ordersApi, "getOrderByIdApi").mockImplementation(async (id: string) =>
      asApi(mockApiOrders.find((o) => o.id === id) ?? mockApiOrders[0]),
    )
    vi.spyOn(ordersApi, "updateOrderStatusApi").mockImplementation(async (id, status) => asApi({ id, status }))
    vi.spyOn(ordersApi, "payDraftOrderApi").mockImplementation(async (id) => asApi({ id }))
    vi.spyOn(ordersApi, "cancelOrderApi").mockImplementation(async (id) => asApi({ id }))
    vi.spyOn(ordersApi, "replaceOrderItemsApi").mockImplementation(async (id) => asApi({ id }))
    vi.spyOn(ordersApi, "updateOrderDetailsApi").mockImplementation(async (id) => asApi({ id }))
  })

  it("merender halaman dan membaca GET /order serta GET /order/:id pesanan pertama", async () => {
    render(<PesananPage />)
    expect(screen.getByRole("heading", { name: "Pesanan" })).toBeInTheDocument()

    await waitFor(() => {
      expect(ordersApi.getOrdersApi).toHaveBeenCalledTimes(1)
      expect(ordersApi.getOrderByIdApi).toHaveBeenCalledWith("ord-1")
    })
    expect(screen.getAllByText("INV-20260819-0001").length).toBeGreaterThan(1)
    expect(screen.getByText("INV-20260819-0002")).toBeInTheDocument()
  })

  it("menampilkan state kosong saat GET /order kosong", async () => {
    vi.mocked(ordersApi.getOrdersApi).mockResolvedValue([])
    render(<PesananPage />)
    expect(await screen.findByTestId("empty-orders-state")).toBeInTheDocument()
    expect(ordersApi.getOrderByIdApi).not.toHaveBeenCalled()
    expect(screen.getByText("Tidak ada pesanan dipilih")).toBeInTheDocument()
  })

  it("memilih pesanan lain memuat detailnya, meski ID terenkripsi berbeda tiap respons", async () => {
    vi.mocked(ordersApi.getOrderByIdApi).mockImplementation(async (id: string) => {
      const found = mockApiOrders.find((o) => o.id === id) ?? mockApiOrders[0]
      return asApi({ ...found, id: `enc-${Math.random()}` })
    })
    render(<PesananPage />)
    fireEvent.click(await screen.findByText("Siti Rahma", { exact: false }))

    await waitFor(() => expect(ordersApi.getOrderByIdApi).toHaveBeenCalledWith("ord-2"))
    const panel = screen.getByRole("complementary", { name: "Detail pesanan" })
    await waitFor(() => {
      expect(within(panel).getByText("INV-20260819-0002")).toBeInTheDocument()
      expect(within(panel).getByText("1× Croissant Butter")).toBeInTheDocument()
    })
  })

  it("Selesaikan pesanan dibayar via PATCH status completed", async () => {
    render(<PesananPage />)
    fireEvent.click(await screen.findByRole("button", { name: "Selesaikan" }))
    await waitFor(() => {
      expect(ordersApi.updateOrderStatusApi).toHaveBeenCalledWith("ord-1", "completed")
      expect(screen.getByText("Pesanan ditandai selesai.")).toBeInTheDocument()
    })
  })

  it("membayar pesanan Ditahan via payDraftOrderApi lalu menampilkan struk", async () => {
    const payBtn = await selectDraft()
    fireEvent.click(payBtn)
    fireEvent.click(await screen.findByRole("button", { name: "Konfirmasi Bayar" }))

    await waitFor(() => {
      expect(ordersApi.payDraftOrderApi).toHaveBeenCalledWith(
        "ord-draft-1",
        expect.objectContaining({ method_payment: "cash", amount_paid: 50000 }),
      )
      expect(screen.getByText("Pembayaran pesanan berhasil.")).toBeInTheDocument()
      expect(screen.getByLabelText("Tutup modal struk")).toBeInTheDocument()
    })
  })

  it("menyimpan perubahan item terlebih dahulu sebelum membuka pembayaran", async () => {
    const payBtn = await selectDraft()
    fireEvent.click(screen.getByRole("button", { name: "Tambah Matcha Mille Crepes" }))
    fireEvent.click(payBtn)

    await waitFor(() =>
      expect(ordersApi.replaceOrderItemsApi).toHaveBeenCalledWith("ord-draft-1", [
        expect.objectContaining({ product_id: "p4", qty: 2 }),
      ]),
    )
    expect(await screen.findByRole("button", { name: "Konfirmasi Bayar" })).toBeInTheDocument()
  })

  it("menampilkan pesan error dari server saat pembayaran gagal", async () => {
    vi.mocked(ordersApi.payDraftOrderApi).mockRejectedValue(new Error("Nominal tunai kurang dari total"))
    fireEvent.click(await selectDraft())
    fireEvent.click(await screen.findByRole("button", { name: "Konfirmasi Bayar" }))
    expect(await screen.findByText("Nominal tunai kurang dari total")).toBeInTheDocument()
    // Modal pembayaran tetap terbuka agar kasir bisa memperbaiki nominal
    expect(screen.getByRole("button", { name: "Konfirmasi Bayar" })).toBeInTheDocument()
  })

  it("membatalkan pesanan setelah konfirmasi", async () => {
    await selectDraft()
    fireEvent.click(screen.getByRole("button", { name: "Batalkan" }))
    fireEvent.click(screen.getByRole("button", { name: "Ya, Batalkan" }))
    await waitFor(() => {
      expect(ordersApi.cancelOrderApi).toHaveBeenCalledWith("ord-draft-1")
      expect(screen.getByText("Pesanan berhasil dibatalkan.")).toBeInTheDocument()
    })
  })

  it("mengubah tipe order & pelanggan via updateOrderDetailsApi", async () => {
    await selectDraft()
    fireEvent.click(screen.getByRole("button", { name: "Ubah tipe order dan data pelanggan" }))
    fireEvent.click(screen.getByRole("button", { name: "Dine In" }))
    fireEvent.change(screen.getByLabelText("Nomor Meja"), { target: { value: "05" } })
    fireEvent.change(screen.getByLabelText("Nama Pelanggan"), { target: { value: "Rian P" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))

    await waitFor(() => {
      expect(ordersApi.updateOrderDetailsApi).toHaveBeenCalledWith(
        "ord-draft-1",
        expect.objectContaining({ customer_name: "Rian P", table_number: "05", type_order: "dine-in" }),
      )
      expect(screen.getByText("Data pesanan berhasil diperbarui.")).toBeInTheDocument()
    })
  })

  it("membuka preview struk dari tombol Print", async () => {
    render(<PesananPage />)
    await waitFor(() => expect(ordersApi.getOrderByIdApi).toHaveBeenCalled())
    fireEvent.click(screen.getByRole("button", { name: "Print" }))
    expect(screen.getByLabelText("Tutup modal struk")).toBeInTheDocument()
  })

  it("memberi tahu parent lewat onOrdersChange dan meneruskan navigasi sidebar", async () => {
    const onOrdersChange = vi.fn()
    const onSelectMenu = vi.fn()
    render(<PesananPage onOrdersChange={onOrdersChange} onSelectMenu={onSelectMenu} />)
    await waitFor(() => expect(onOrdersChange).toHaveBeenCalled())
    expect(onOrdersChange.mock.calls[0][0]).toHaveLength(3)

    fireEvent.click(screen.getByRole("button", { name: "Kasir" }))
    expect(onSelectMenu).toHaveBeenCalledWith("cashier")
  })
})
