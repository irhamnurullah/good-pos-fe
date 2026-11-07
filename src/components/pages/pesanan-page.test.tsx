import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { PesananPage } from "./pesanan-page"
import * as ordersApi from "@/lib/api/orders"

const mockApiOrders = [
  {
    id: "ord-1",
    customer_name: "Budi Santoso",
    type_order: "dine-in",
    table_number: "04",
    status: "paid",
    method_payment: "cash",
    payment_amount: 68000,
    invoice: "#ORD-1001",
    created_at: "2026-08-19T17:52:00.000Z",
    updated_at: "2026-08-19T17:52:00.000Z",
    transaction_order: [
      {
        id: "t1",
        product_id: "p1",
        qty: 2,
        total_price: 50000,
        notes: "Less ice, sedikit gula",
        master_product: {
          id: "p1",
          name: "Iced Matcha",
          category: "Minuman",
          master_price: [{ price: 25000 }],
        },
      },
      {
        id: "t2",
        product_id: "p2",
        qty: 1,
        total_price: 18000,
        master_product: {
          id: "p2",
          name: "Roti Bakar Cokelat",
          category: "Makanan",
          master_price: [{ price: 18000 }],
        },
      },
    ],
  },
  {
    id: "ord-2",
    customer_name: "Siti Rahma",
    type_order: "takeaway",
    status: "paid",
    method_payment: "qris",
    payment_amount: 49000,
    invoice: "#ORD-1002",
    created_at: "2026-08-19T18:05:00.000Z",
    updated_at: "2026-08-19T18:05:00.000Z",
    transaction_order: [
      {
        id: "t3",
        product_id: "p3",
        qty: 1,
        total_price: 24000,
        master_product: {
          id: "p3",
          name: "Croissant Butter",
          category: "Makanan",
          master_price: [{ price: 24000 }],
        },
      },
    ],
  },
  {
    id: "ord-draft-1",
    customer_name: "Rian Pratama",
    type_order: "dine-in",
    table_number: "02",
    status: "pending",
    method_payment: null,
    payment_amount: 35000,
    invoice: "#ORD-1003",
    created_at: "2026-08-19T17:30:00.000Z",
    updated_at: "2026-08-19T17:30:00.000Z",
    transaction_order: [
      {
        id: "t4",
        product_id: "p4",
        qty: 1,
        total_price: 35000,
        master_product: {
          id: "p4",
          name: "Matcha Mille Crepes",
          category: "Dessert",
          master_price: [{ price: 35000 }],
        },
      },
    ],
  },
]

describe("PesananPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(ordersApi, "getOrdersApi").mockResolvedValue(
      mockApiOrders as unknown as ordersApi.ApiOrder[],
    )
    vi.spyOn(ordersApi, "getOrderByIdApi").mockImplementation(async (id: string) => {
      const found = mockApiOrders.find((o) => o.id === id) || mockApiOrders[0]
      return found as unknown as ordersApi.ApiOrder
    })
    vi.spyOn(ordersApi, "updateOrderStatusApi").mockImplementation(async (id: string, status: string) => ({
      id,
      status,
    } as unknown as ordersApi.ApiOrder))
    vi.spyOn(ordersApi, "updateOrderPaymentApi").mockImplementation(async (id: string, payment: ordersApi.UpdateOrderPaymentInput) => ({
      id,
      ...payment,
    } as unknown as ordersApi.ApiOrder))
  })

  it("merender halaman pesanan dan membaca GET /order dan GET /order/:id", async () => {
    render(<PesananPage />)

    expect(screen.getByRole("heading", { name: "Pesanan" })).toBeInTheDocument()

    await waitFor(() => {
      expect(ordersApi.getOrdersApi).toHaveBeenCalledTimes(1)
      expect(ordersApi.getOrderByIdApi).toHaveBeenCalledWith("ord-1")
      expect(screen.getAllByText("#ORD-1001").length).toBeGreaterThan(0)
      expect(screen.getByText("#ORD-1002")).toBeInTheDocument()
      expect(screen.getAllByText("Budi Santoso").length).toBeGreaterThan(0)
    })
  })

  it("menampilkan state kosong tanpa data contoh saat GET /order mengembalikan daftar kosong", async () => {
    vi.mocked(ordersApi.getOrdersApi).mockResolvedValue([])

    render(<PesananPage />)

    await waitFor(() => {
      expect(ordersApi.getOrdersApi).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId("empty-orders-state")).toBeInTheDocument()
    })
    expect(screen.queryByText(/#ORD-/)).not.toBeInTheDocument()
    expect(ordersApi.getOrderByIdApi).not.toHaveBeenCalled()
  })

  it("dapat memilih pesanan lain dari daftar untuk menampilkan detailnya via GET /order/:id", async () => {
    render(<PesananPage />)

    await waitFor(() => {
      expect(screen.getByText("Siti Rahma")).toBeInTheDocument()
    })

    // Klik kartu pesanan Siti Rahma (#ORD-1002)
    const siticard = screen.getByText("Siti Rahma")
    fireEvent.click(siticard)

    await waitFor(() => {
      expect(ordersApi.getOrderByIdApi).toHaveBeenCalledWith("ord-2")
      expect(screen.getAllByText("#ORD-1002").length).toBeGreaterThan(0)
      expect(screen.getAllByText(/Croissant Butter/).length).toBeGreaterThan(0)
    })
  })

  it("dapat mengubah status pesanan dari Diproses menjadi Selesai via PATCH /order/:id/status", async () => {
    render(<PesananPage />)

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Selesaikan" })).toBeInTheDocument()
    })

    const finishBtn = screen.getByRole("button", { name: "Selesaikan" })
    fireEvent.click(finishBtn)

    await waitFor(() => {
      expect(ordersApi.updateOrderStatusApi).toHaveBeenCalledWith("ord-1", "completed")
      expect(screen.getByText(/Status pesanan berhasil diperbarui menjadi Selesai/i)).toBeInTheDocument()
    })
  })

  it("pembayaran draft menyusul lewat PATCH status ke paid lalu PATCH /order/:id/payment", async () => {
    render(<PesananPage />)

    await waitFor(() => {
      expect(ordersApi.getOrdersApi).toHaveBeenCalled()
      expect(screen.getByText("#ORD-1003")).toBeInTheDocument()
    })

    // Pilih pesanan draft Rian Pratama (#ORD-1003) yang statusnya pending / Menunggu
    const draftCard = screen.getByText("#ORD-1003")
    fireEvent.click(draftCard)

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Proses Pesanan" })).toBeInTheDocument()
    })

    const processBtn = screen.getByRole("button", { name: "Proses Pesanan" })
    fireEvent.click(processBtn)

    await waitFor(() => {
      // 1. PATCH status ke paid
      expect(ordersApi.updateOrderStatusApi).toHaveBeenCalledWith("ord-draft-1", "paid")
      // 2. PATCH payment
      expect(ordersApi.updateOrderPaymentApi).toHaveBeenCalledWith("ord-draft-1", expect.objectContaining({
        method_payment: "cash",
      }))
      expect(screen.getByText(/Pesanan berhasil diproses dan pembayaran tercatat/i)).toBeInTheDocument()
    })
  })

  it("dapat membuka modal data pelanggan dan memperbarui nama/meja", async () => {
    render(<PesananPage />)

    const editBtn = await screen.findByRole("button", { name: "Ubah Data" })
    fireEvent.click(editBtn)

    expect(screen.getByText("Data Pelanggan")).toBeInTheDocument()

    const nameInput = screen.getByLabelText("Nama Pelanggan")
    fireEvent.change(nameInput, { target: { value: "Budi Santoso Junior" } })

    const saveBtn = screen.getByRole("button", { name: "Simpan Data" })
    fireEvent.click(saveBtn)

    expect(screen.getByText(/Data pelanggan berhasil diperbarui/i)).toBeInTheDocument()
    expect(screen.getAllByText("Budi Santoso Junior").length).toBeGreaterThan(0)
  })

  it("dapat membuka preview cetak struk dari pesanan terpilih", async () => {
    render(<PesananPage />)

    const printBtn = await screen.findByRole("button", { name: "Cetak Struk" })
    fireEvent.click(printBtn)

    expect(screen.getByText("Pembayaran Berhasil!")).toBeInTheDocument()
    expect(screen.getByText("KOPI REMBULAN")).toBeInTheDocument()
  })

  it("memanggil onSelectMenu ketika menu navigasi sidebar diklik", () => {
    const handleSelectMenu = vi.fn()
    render(<PesananPage onSelectMenu={handleSelectMenu} />)

    const cashierNav = screen.getByRole("button", { name: "Kasir" })
    fireEvent.click(cashierNav)

    expect(handleSelectMenu).toHaveBeenCalledWith("cashier")
  })

  it("tetap menampilkan rincian pesanan saat backend mengembalikan ID terenkripsi dinamis yang berbeda", async () => {
    // Simulasikan enkripsi IV acak backend di mana getOrderByIdApi mengembalikan ID berbeda
    vi.spyOn(ordersApi, "getOrderByIdApi").mockImplementation(async (id: string) => {
      const found = mockApiOrders.find((o) => o.id === id) || mockApiOrders[0]
      return {
        ...found,
        id: `encrypted-dynamic-diff-${Date.now()}`,
      } as unknown as ordersApi.ApiOrder
    })

    render(<PesananPage />)

    await waitFor(() => {
      expect(screen.getByText("Siti Rahma")).toBeInTheDocument()
    })

    const siticard = screen.getByText("Siti Rahma")
    fireEvent.click(siticard)

    await waitFor(() => {
      expect(screen.queryByText("Tidak ada pesanan dipilih")).not.toBeInTheDocument()
      expect(screen.getAllByText("#ORD-1002").length).toBeGreaterThan(0)
      expect(screen.getAllByText(/Croissant Butter/).length).toBeGreaterThan(0)
    })
  })
})
