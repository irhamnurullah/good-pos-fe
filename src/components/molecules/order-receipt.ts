import type { PaymentMethod, PaymentResult } from "@/components/molecules/payment-modal"
import type { OrderData } from "@/components/molecules/order-card"
import { formatItemName } from "@/components/molecules/order-helpers"

/**
 * Menyusun data struk (format ReceiptModal) dari pesanan hasil server.
 * Nilai total/pembayaran diambil dari server, bukan dihitung ulang.
 */
export function orderToReceiptData(order: OrderData): PaymentResult {
  const grossSubtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0)
  const totalDiscount = order.discountTotal ?? 0
  const subtotal = order.subtotal != null ? order.subtotal + totalDiscount : grossSubtotal

  return {
    transactionId: order.orderNumber,
    date: order.date,
    items: order.items.map((item) => ({
      id: item.id,
      name: formatItemName(item),
      price: item.price,
      quantity: item.quantity,
      note: item.note,
      discountPercent: item.discountPercent,
    })),
    diningOption: order.diningOption,
    customerName: order.customerName,
    subtotal,
    totalDiscount,
    totalAmount: order.totalAmount,
    paymentMethod: (order.paymentMethod && order.paymentMethod !== "-"
      ? order.paymentMethod
      : "Tunai") as PaymentMethod,
    amountPaid: order.amountPaid ?? order.totalAmount,
    change: order.changeAmount ?? 0,
    bankName: order.bankName,
    serviceCharge: order.serviceCharge,
    tax: order.taxAmount,
    rounding: order.rounding,
    customerPhone: order.customerPhone,
    tableNumber: order.tableNumber,
    createdAt: order.createdAt,
  }
}
