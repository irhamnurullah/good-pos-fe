import type { ProductItem } from "@/components/molecules/product-table-row"
import type { Product } from "@/components/organisms/product-catalog"
import type { OrderData, OrderStatus } from "@/components/molecules/order-card"
import type { DiningOption } from "@/components/molecules/order-dining-option"

/**
 * Backend raw entity types
 */
export interface ApiMasterPrice {
  id?: string | number
  product_id?: string | number
  price: number
  created_at?: string
  updated_at?: string
}

export interface ApiProduct {
  id: string
  name: string
  sku?: string | null
  description?: string | null
  category: string
  stock?: number | null
  is_active?: boolean | null
  image_url?: string | null
  created_at?: string
  updated_at?: string
  master_price?: ApiMasterPrice[]
}

export interface ApiTransactionOrder {
  id: string
  product_id: string
  qty: number
  total_price: number
  discount_percent?: number | null
  notes?: string | null
  created_at?: string
  updated_at?: string
  customer_order_id?: string
  master_product?: ApiProduct
}

export interface ApiOrder {
  id: string
  customer_name: string
  type_order: "dine-in" | "takeaway" | string
  table_number?: string | null
  status: "pending" | "paid" | "completed" | "cancelled" | string
  notes?: string | null
  method_payment?: "cash" | "qris" | "transfer" | string | null
  payment_amount: number
  amount_paid?: number | null
  change_amount?: number | null
  bank_name?: string | null
  invoice?: string | null
  created_at: string
  updated_at: string
  user_id?: string | null
  transaction_order?: ApiTransactionOrder[]
  master_user?: {
    id: string
    name: string
    email: string
  }
}

/**
 * Helper to get latest price from product
 */
export function getLatestProductPrice(product: ApiProduct): number {
  if (product.master_price && product.master_price.length > 0) {
    return product.master_price[0].price
  }
  return 0
}

/**
 * Maps ApiProduct to Product used in Kasir ProductCatalog
 */
export function mapApiProductToCatalogProduct(apiProduct: ApiProduct): Product {
  return {
    id: String(apiProduct.id),
    name: apiProduct.name,
    price: getLatestProductPrice(apiProduct),
    category: apiProduct.category,
    imageSrc: apiProduct.image_url || "/assets/kasir/matcha.png",
  }
}

/**
 * Maps ApiProduct to ProductItem used in ProdukPage table
 */
export function mapApiProductToProductItem(apiProduct: ApiProduct): ProductItem {
  return {
    id: String(apiProduct.id),
    name: apiProduct.name,
    sku: apiProduct.sku || "-",
    category: apiProduct.category,
    price: getLatestProductPrice(apiProduct),
    stock: apiProduct.stock ?? 0,
    status: apiProduct.is_active === false ? "inactive" : "active",
    imageSrc: apiProduct.image_url || "/assets/kasir/matcha.png",
  }
}

/**
 * Maps API order status string to UI OrderStatus
 * pending -> Menunggu
 * paid -> Diproses
 * completed -> Selesai
 * cancelled / other -> Menunggu
 */
export function mapApiStatusToUiStatus(apiStatus: string | null | undefined): OrderStatus {
  switch (apiStatus) {
    case "completed":
      return "Selesai"
    case "paid":
      return "Diproses"
    case "pending":
    default:
      return "Menunggu"
  }
}

/**
 * Maps UI OrderStatus back to API status string
 */
export function mapUiStatusToApiStatus(
  uiStatus: OrderStatus,
): "pending" | "paid" | "completed" {
  switch (uiStatus) {
    case "Selesai":
      return "completed"
    case "Diproses":
      return "paid"
    case "Menunggu":
    default:
      return "pending"
  }
}

/**
 * Maps API type_order to UI DiningOption
 * dine-in -> Dine In
 * takeaway -> Take Away
 */
export function mapApiTypeOrderToUi(typeOrder: string): DiningOption {
  if (typeOrder === "takeaway" || typeOrder === "Take Away") {
    return "Take Away"
  }
  return "Dine In"
}

/**
 * Maps UI DiningOption to API type_order
 */
export function mapUiDiningOptionToApi(diningOption: DiningOption | string): "dine-in" | "takeaway" {
  if (diningOption === "Take Away" || diningOption === "takeaway") {
    return "takeaway"
  }
  return "dine-in"
}

/**
 * Maps API method_payment to UI string
 */
export function mapApiPaymentMethodToUi(method: string | null | undefined): string {
  switch (method) {
    case "cash":
      return "Tunai"
    case "qris":
      return "QRIS"
    case "transfer":
      return "Transfer/Bank"
    default:
      return method || "-"
  }
}

/**
 * Maps UI payment method string to API value
 */
export function mapUiPaymentMethodToApi(
  method: string | null | undefined,
): "cash" | "qris" | "transfer" | undefined {
  switch (method) {
    case "Tunai":
      return "cash"
    case "QRIS":
      return "qris"
    case "Transfer/Bank":
      return "transfer"
    default:
      return undefined
  }
}

/**
 * Format ISO date string to UI date format: "19 Ags 2026, 17:52"
 */
export function formatApiDateToUi(dateString: string): string {
  if (!dateString) return ""
  try {
    const d = new Date(dateString)
    if (isNaN(d.getTime())) return dateString

    const months = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
      "Jul", "Ags", "Sep", "Okt", "Nov", "Des",
    ]
    const day = d.getDate()
    const month = months[d.getMonth()]
    const year = d.getFullYear()
    const hours = String(d.getHours()).padStart(2, "0")
    const minutes = String(d.getMinutes()).padStart(2, "0")

    return `${day} ${month} ${year}, ${hours}:${minutes}`
  } catch {
    return dateString
  }
}

/**
 * Maps ApiOrder to UI OrderData for PesananPage
 */
export function mapApiOrderToOrderData(apiOrder: ApiOrder): OrderData {
  const items = (apiOrder.transaction_order || []).map((t) => {
    const productName = t.master_product?.name || `Produk #${t.product_id}`
    const price =
      t.master_product && t.master_product.master_price && t.master_product.master_price.length > 0
        ? t.master_product.master_price[0].price
        : t.qty > 0
          ? Math.round(t.total_price / t.qty)
          : t.total_price

    return {
      id: String(t.id),
      name: productName,
      price,
      quantity: t.qty,
      note: t.notes || undefined,
      discountPercent: t.discount_percent && t.discount_percent > 0 ? t.discount_percent : undefined,
    }
  })

  return {
    id: String(apiOrder.id),
    orderNumber: apiOrder.invoice || `#ORD-${String(apiOrder.id).slice(-4)}`,
    date: formatApiDateToUi(apiOrder.created_at),
    diningOption: mapApiTypeOrderToUi(apiOrder.type_order),
    customerName: apiOrder.customer_name,
    tableNumber: apiOrder.table_number || undefined,
    status: mapApiStatusToUiStatus(apiOrder.status),
    totalAmount: apiOrder.payment_amount,
    paymentMethod: mapApiPaymentMethodToUi(apiOrder.method_payment),
    items,
  }
}
