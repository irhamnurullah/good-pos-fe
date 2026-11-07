import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TransaksiPage } from "./transaksi-page"
import * as ordersApi from "@/lib/api/orders"
import { toApiDate } from "@/lib/format"

const base = {
  created_at: "2026-08-19T16:49:00",
  updated_at: "2026-08-19T16:49:00",
  transaction_order: [
    { id: "t1", product_id: "p1", qty: 1, unit_price: 25000, total_price: 25000, product_name: "Cappuccino" },
  ],
}

const apiOrders = [
  { ...base, id: "a", invoice: "INV-0080", customer_name: "Tamu", type_order: "dine-in", status: "completed", payment_status: "paid", method_payment: "cash", payment_amount: 30303 },
  { ...base, id: "b", invoice: "INV-0079", customer_name: "Nadia", type_order: "delivery", status: "processing", payment_status: "paid", method_payment: "qris", payment_amount: 29970 },
  { ...base, id: "c", invoice: "INV-0077", customer_name: "Ibu Wulan", type_order: "takeaway", status: "pending", payment_status: "unpaid", method_payment: null, payment_amount: 27750 },
  { ...base, id: "d", invoice: "INV-0076", customer_name: "Meja Lima", type_order: "dine-in", status: "processing", payment_status: "unpaid", method_payment: null, payment_amount: 50000 },
  { ...base, id: "e", invoice: "INV-0075", customer_name: "Yoga", type_order: "dine-in", status: "cancelled", payment_status: "paid", method_payment: "cash", payment_amount: 10000 },
]

const asApi = (o: unknown) => o as ordersApi.ApiOrder
const props = { onSelectMenu: vi.fn(), userName: "Rina", userRole: "Pemilik" }

describe("TransaksiPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(ordersApi, "getOrdersApi").mockResolvedValue(apiOrders.map(asApi))
    vi.spyOn(ordersApi, "getOrderByIdApi").mockImplementation(async (id: string) =>
      asApi({ ...apiOrders.find((o) => o.id === id), id: `enc-${id}`, subtotal: 27300, tax_amount: 3003, amount_paid: 50000, change_amount: 19697 }),
    )
  })

  it("memuat transaksi 30 hari terakhir dan menampilkan ringkasan", async () => {
    render(<TransaksiPage {...props} />)
    expect(screen.getByRole("heading", { name: "Transaksi" })).toBeInTheDocument()

    const to = new Date()
    const from = new Date()
    from.setDate(from.getDate() - 29)
    await waitFor(() =>
      expect(ordersApi.getOrdersApi).toHaveBeenCalledWith(
        expect.objectContaining({ from: toApiDate(from), to: toApiDate(to) }),
      ),
    )
    expect(await screen.findByText("INV-0080")).toBeInTheDocument()
    expect(screen.getByTestId("transaction-count")).toHaveTextContent("5 transaksi ditampilkan")
    // Total = transaksi Lunas saja (30.303 + 29.970)
    expect(screen.getByTestId("transaction-total")).toHaveTextContent("Total Rp 60.273")
    const table = within(screen.getByRole("table"))
    expect(table.getByText("Open Bill")).toBeInTheDocument()
    expect(table.getByText("Ditahan")).toBeInTheDocument()
    expect(table.getByText("Dibatalkan")).toBeInTheDocument()
    expect(table.getAllByText("Lunas")).toHaveLength(2)
  })

  it("memfilter status Lunas, Open Bill, Ditahan", async () => {
    render(<TransaksiPage {...props} />)
    await screen.findByText("INV-0080")
    const select = screen.getByLabelText("Filter status")

    fireEvent.change(select, { target: { value: "Lunas" } })
    expect(screen.getByTestId("transaction-count")).toHaveTextContent("2 transaksi")

    fireEvent.change(select, { target: { value: "Open Bill" } })
    expect(screen.getByTestId("transaction-count")).toHaveTextContent("1 transaksi")
    expect(screen.getByText("INV-0076")).toBeInTheDocument()

    fireEvent.change(select, { target: { value: "Ditahan" } })
    expect(screen.getByText("INV-0077")).toBeInTheDocument()
    expect(screen.getByTestId("transaction-total")).toHaveTextContent("Total Rp 0")
  })

  it("memfilter metode bayar dan pencarian", async () => {
    render(<TransaksiPage {...props} />)
    await screen.findByText("INV-0080")

    fireEvent.change(screen.getByLabelText("Filter metode bayar"), { target: { value: "QRIS" } })
    expect(screen.getByTestId("transaction-count")).toHaveTextContent("1 transaksi")
    expect(screen.getByText("INV-0079")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Filter metode bayar"), { target: { value: "all" } })
    fireEvent.change(screen.getByRole("searchbox", { name: "Cari transaksi" }), { target: { value: "wulan" } })
    expect(screen.getByTestId("transaction-count")).toHaveTextContent("1 transaksi")
    expect(screen.getByText("INV-0077")).toBeInTheDocument()
  })

  it("mengubah rentang tanggal memuat ulang dan memvalidasi urutan tanggal", async () => {
    render(<TransaksiPage {...props} />)
    await screen.findByText("INV-0080")
    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-08-01" } })
    fireEvent.change(screen.getByLabelText("Sampai tanggal"), { target: { value: "2026-08-31" } })
    await waitFor(() =>
      expect(ordersApi.getOrdersApi).toHaveBeenLastCalledWith(
        expect.objectContaining({ from: "2026-08-01", to: "2026-08-31" }),
      ),
    )

    const calls = vi.mocked(ordersApi.getOrdersApi).mock.calls.length
    fireEvent.change(screen.getByLabelText("Dari tanggal"), { target: { value: "2026-09-10" } })
    expect(screen.getByRole("alert")).toHaveTextContent("Tanggal awal tidak boleh melebihi tanggal akhir")
    expect(ordersApi.getOrdersApi).toHaveBeenCalledTimes(calls)
  })

  it("klik baris membuka detail (GET /order/:id) dan dapat mencetak struk", async () => {
    render(<TransaksiPage {...props} />)
    fireEvent.click(await screen.findByText("INV-0080"))
    await waitFor(() => expect(ordersApi.getOrderByIdApi).toHaveBeenCalledWith("a"))

    const dialog = screen.getByRole("dialog", { name: "INV-0080" })
    await waitFor(() => expect(within(dialog).getByText("Rp19.697")).toBeInTheDocument())
    fireEvent.click(within(dialog).getByRole("button", { name: "Cetak Struk" }))
    expect(screen.getByLabelText("Tutup modal struk")).toBeInTheDocument()
  })

  it("menampilkan error dan dapat mencoba lagi", async () => {
    vi.mocked(ordersApi.getOrdersApi).mockRejectedValueOnce(new Error("Server tidak merespons"))
    render(<TransaksiPage {...props} />)
    expect(await screen.findByText("Server tidak merespons")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }))
    expect(await screen.findByText("INV-0080")).toBeInTheDocument()
  })
})
