import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { OrderDetailPanel } from "./order-detail-panel"
import type { OrderData } from "@/components/molecules/order-card"

const pendingOrder: OrderData = {
  id: "ord-1",
  orderNumber: "INV-20260819-0001",
  date: "19 Ags 2026, 17:52",
  diningOption: "Take Away",
  customerName: "Guest",
  status: "Menunggu",
  apiStatus: "pending",
  subtotal: 50000,
  discountTotal: 0,
  serviceCharge: 0,
  taxAmount: 5500,
  rounding: 0,
  totalAmount: 55500,
  paymentMethod: "-",
  items: [
    { id: "t1", productId: "p1", variantName: "Regular", name: "Cappuccino", price: 25000, quantity: 1 },
    { id: "t2", productId: "p2", name: "Latte", price: 25000, quantity: 1, note: "Less sugar" },
  ],
}

const paidOrder: OrderData = {
  ...pendingOrder,
  status: "Diproses",
  apiStatus: "processing",
  isPaid: true,
  paymentMethod: "Tunai",
  amountPaid: 60000,
  changeAmount: 4500,
}

describe("OrderDetailPanel", () => {
  it("merender state kosong bila order null", () => {
    render(<OrderDetailPanel order={null} />)
    expect(screen.getByText("Tidak ada pesanan dipilih")).toBeInTheDocument()
  })

  it("merender header, tipe order, pelanggan, jumlah produk dan total", () => {
    render(<OrderDetailPanel order={pendingOrder} onCancel={vi.fn()} onPay={vi.fn()} onSaveItems={vi.fn()} />)
    expect(screen.getByRole("heading", { name: "INV-20260819-0001" })).toBeInTheDocument()
    expect(screen.getByText("Ditahan · Belum dibayar")).toBeInTheDocument()
    expect(screen.getByText("Takeaway")).toBeInTheDocument()
    expect(screen.getByText("Guest")).toBeInTheDocument()
    expect(screen.getByText("1× Cappuccino (Regular)")).toBeInTheDocument()
    expect(screen.getByTestId("order-total")).toHaveTextContent("Rp55.500")
    expect(screen.getByRole("button", { name: "Batalkan" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Bayar" })).toBeInTheDocument()
    expect(screen.getAllByText("Tambahkan catatan")).toHaveLength(1)
    expect(screen.getByText("Less sugar")).toBeInTheDocument()
  })

  it("stepper mengubah qty, menandai perubahan, lalu menyimpan via onSaveItems", () => {
    const onSaveItems = vi.fn()
    render(<OrderDetailPanel order={pendingOrder} onSaveItems={onSaveItems} onPay={vi.fn()} />)

    fireEvent.click(screen.getByRole("button", { name: "Tambah Cappuccino" }))
    expect(screen.getAllByTestId("item-qty")[0]).toHaveTextContent("2")
    expect(screen.getByText("Perubahan belum disimpan")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    expect(onSaveItems).toHaveBeenCalledWith(
      pendingOrder,
      expect.arrayContaining([expect.objectContaining({ id: "t1", quantity: 2 })]),
    )
  })

  it("mengurangi qty ke 0 menghapus item, dan Urungkan mengembalikan item", () => {
    render(<OrderDetailPanel order={pendingOrder} onSaveItems={vi.fn()} />)
    fireEvent.click(screen.getByRole("button", { name: "Kurangi Latte" }))
    expect(screen.queryByText("1× Latte")).not.toBeInTheDocument()
    // item terakhir tidak bisa dikurangi ke 0
    expect(screen.getByRole("button", { name: "Kurangi Cappuccino" })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Urungkan" }))
    expect(screen.getByText("1× Latte")).toBeInTheDocument()
  })

  it("Bayar meneruskan item yang diedit (atau null bila tidak berubah)", () => {
    const onPay = vi.fn()
    render(<OrderDetailPanel order={pendingOrder} onPay={onPay} onSaveItems={vi.fn()} />)
    fireEvent.click(screen.getByRole("button", { name: "Bayar" }))
    expect(onPay).toHaveBeenLastCalledWith(pendingOrder, null)

    fireEvent.click(screen.getByRole("button", { name: "Tambah Latte" }))
    fireEvent.click(screen.getByRole("button", { name: "Bayar" }))
    expect(onPay.mock.calls[1][1]).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: "t2", quantity: 2 })]),
    )
  })

  it("membuka modal catatan dari Tambahkan catatan", () => {
    render(<OrderDetailPanel order={pendingOrder} onSaveItems={vi.fn()} />)
    fireEvent.click(screen.getByText("Tambahkan catatan"))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("Total dapat di-expand untuk melihat rincian", () => {
    render(<OrderDetailPanel order={paidOrder} />)
    expect(screen.queryByTestId("total-breakdown")).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Total/ }))
    const breakdown = screen.getByTestId("total-breakdown")
    expect(breakdown).toHaveTextContent("Pajak")
    expect(breakdown).toHaveTextContent("Rp5.500")
    expect(breakdown).toHaveTextContent("Tunai")
    expect(breakdown).toHaveTextContent("Kembalian")
  })

  it("pesanan dibayar: tanpa stepper, tombol Selesaikan memanggil onComplete", () => {
    const onComplete = vi.fn()
    render(<OrderDetailPanel order={paidOrder} onComplete={onComplete} onSaveItems={vi.fn()} onPay={vi.fn()} />)
    expect(screen.queryByRole("button", { name: "Tambah Cappuccino" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Bayar" })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Selesaikan" }))
    expect(onComplete).toHaveBeenCalledWith(paidOrder)
  })

  it("pesanan selesai/dibatalkan bersifat read-only", () => {
    const onEditInfo = vi.fn()
    const { rerender } = render(
      <OrderDetailPanel order={{ ...pendingOrder, status: "Selesai" }} onCancel={vi.fn()} onEditInfo={onEditInfo} onSaveItems={vi.fn()} />,
    )
    expect(screen.queryByRole("button", { name: "Batalkan" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Ubah tipe order dan data pelanggan" })).toBeDisabled()
    expect(screen.queryByText("Tambahkan catatan")).not.toBeInTheDocument()

    rerender(<OrderDetailPanel order={{ ...pendingOrder, status: "Dibatalkan" }} onPrintReceipt={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Print" })).toBeDisabled()
  })

  it("memanggil onCancel, onEditInfo, dan onPrintReceipt", () => {
    const onCancel = vi.fn()
    const onEditInfo = vi.fn()
    const onPrint = vi.fn()
    render(<OrderDetailPanel order={pendingOrder} onCancel={onCancel} onEditInfo={onEditInfo} onPrintReceipt={onPrint} />)
    fireEvent.click(screen.getByRole("button", { name: "Batalkan" }))
    fireEvent.click(screen.getByRole("button", { name: "Ubah tipe order dan data pelanggan" }))
    fireEvent.click(screen.getByRole("button", { name: "Print" }))
    expect(onCancel).toHaveBeenCalledWith(pendingOrder)
    expect(onEditInfo).toHaveBeenCalledWith(pendingOrder)
    expect(onPrint).toHaveBeenCalledWith(pendingOrder)
  })

  it("menonaktifkan aksi saat isBusy", () => {
    render(<OrderDetailPanel order={pendingOrder} isBusy onPay={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Bayar" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Batalkan" })).toBeDisabled()
  })
})

describe("OrderDetailPanel — muat ulang detail", () => {
  it("tidak menghapus editan saat data server sama dimuat ulang dengan ID berbeda", () => {
    const { rerender } = render(<OrderDetailPanel order={pendingOrder} onSaveItems={vi.fn()} />)
    fireEvent.click(screen.getByRole("button", { name: "Tambah Latte" }))
    const reloaded: OrderData = {
      ...pendingOrder,
      id: "enc-baru",
      items: pendingOrder.items.map((i) => ({ ...i, id: `${i.id}-enc` })),
    }
    rerender(<OrderDetailPanel order={reloaded} onSaveItems={vi.fn()} />)
    expect(screen.getAllByTestId("item-qty")[1]).toHaveTextContent("2")
    expect(screen.getByText("Perubahan belum disimpan")).toBeInTheDocument()

    // data server berubah → draf mengikuti server
    rerender(<OrderDetailPanel order={{ ...reloaded, items: [reloaded.items[0]] }} onSaveItems={vi.fn()} />)
    expect(screen.getAllByTestId("item-qty")).toHaveLength(1)
    expect(screen.queryByText("Perubahan belum disimpan")).not.toBeInTheDocument()
  })

  it("Lanjutkan · Tambah produk hanya untuk pesanan Ditahan", () => {
    const onContinue = vi.fn()
    const { rerender } = render(<OrderDetailPanel order={pendingOrder} onContinue={onContinue} />)
    fireEvent.click(screen.getByRole("button", { name: /Lanjutkan · Tambah produk/ }))
    expect(onContinue).toHaveBeenCalledWith(pendingOrder)

    rerender(<OrderDetailPanel order={paidOrder} onContinue={onContinue} />)
    expect(screen.queryByRole("button", { name: /Lanjutkan · Tambah produk/ })).not.toBeInTheDocument()
  })

  it("Ditahan: tombol Proses (bayar di akhir) & Bayar", () => {
    const onProcess = vi.fn()
    const onPay = vi.fn()
    render(<OrderDetailPanel order={pendingOrder} onProcess={onProcess} onPay={onPay} />)
    fireEvent.click(screen.getByRole("button", { name: "Proses" }))
    expect(onProcess).toHaveBeenCalledWith(pendingOrder)
    fireEvent.click(screen.getByRole("button", { name: "Bayar" }))
    expect(onPay).toHaveBeenCalled()
  })

  it("open bill (diproses, belum bayar): bisa tambah produk & bayar, belum bisa diselesaikan", () => {
    const openBill: OrderData = { ...pendingOrder, status: "Diproses", apiStatus: "processing", isPaid: false }
    const onComplete = vi.fn()
    render(
      <OrderDetailPanel
        order={openBill}
        onPay={vi.fn()}
        onComplete={onComplete}
        onProcess={vi.fn()}
        onContinue={vi.fn()}
        onSaveItems={vi.fn()}
      />,
    )
    expect(screen.getByText("Diproses · Belum dibayar")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Bayar" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Lanjutkan · Tambah produk/ })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Selesaikan" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Proses" })).not.toBeInTheDocument()
  })

  it("diproses & lunas: Selesaikan tersedia, Bayar & tambah produk tidak", () => {
    render(<OrderDetailPanel order={paidOrder} onPay={vi.fn()} onComplete={vi.fn()} onContinue={vi.fn()} />)
    expect(screen.getByText("Diproses · Lunas")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Selesaikan" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Bayar" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Tambah produk/ })).not.toBeInTheDocument()
  })
})
