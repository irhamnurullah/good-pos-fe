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

export interface ApiCategoryRef {
  id: string
  name: string
}

export interface ApiProductVariant {
  id: string
  product_id?: string
  name: string
  price_delta: number
  is_active: boolean
  sort_order?: number
}

export interface ApiProduct {
  id: string
  name: string
  sku?: string | null
  description?: string | null
  category_id?: string | null
  master_category?: ApiCategoryRef | null
  stock?: number | null
  low_stock_threshold?: number | null
  is_active?: boolean | null
  image_url?: string | null
  created_at?: string
  updated_at?: string
  master_price?: ApiMasterPrice[]
  variants?: ApiProductVariant[]
}

export interface ApiTransactionOrder {
  id: string
  product_id: string
  qty: number
  total_price: number
  discount_percent?: number | null
  notes?: string | null
  variant_id?: string | null
  product_name?: string | null
  variant_name?: string | null
  unit_price?: number | null
  created_at?: string
  updated_at?: string
  customer_order_id?: string
  master_product?: Pick<ApiProduct, "id" | "name"> & Partial<ApiProduct>
  variant?: { id: string; name: string; price_delta: number } | null
}

export interface ApiOrder {
  id: string
  customer_name: string
  customer_phone?: string | null
  type_order: "dine-in" | "takeaway" | "delivery" | string
  table_number?: string | null
  pax?: number | null
  delivery_platform?: string | null
  /** Status pesanan: pending (ditahan) | processing (diproses) | completed | cancelled. */
  status: "pending" | "processing" | "completed" | "cancelled" | string
  /** Status bayar, terpisah dari status pesanan. */
  payment_status?: "unpaid" | "paid" | string
  paid_at?: string | null
  notes?: string | null
  method_payment?: "cash" | "qris" | "transfer" | "debit" | "credit" | string | null
  subtotal?: number
  discount_total?: number
  service_charge?: number
  tax_amount?: number
  rounding?: number
  /** Grand total (setelah service, pajak & pembulatan). */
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
    category: apiProduct.master_category?.name ?? "Tanpa kategori",
    categoryId: apiProduct.master_category?.id ?? apiProduct.category_id ?? undefined,
    imageSrc: apiProduct.image_url || "/assets/kasir/matcha.png",
    stock: apiProduct.stock ?? 0,
    variants: (apiProduct.variants ?? [])
      .filter((v) => v.is_active)
      .map((v) => ({ id: String(v.id), name: v.name, priceDelta: v.price_delta })),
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
    category: apiProduct.master_category?.name ?? "Tanpa kategori",
    categoryId: apiProduct.master_category?.id ?? apiProduct.category_id ?? undefined,
    price: getLatestProductPrice(apiProduct),
    stock: apiProduct.stock ?? 0,
    lowStockThreshold: apiProduct.low_stock_threshold ?? 5,
    status: apiProduct.is_active === false ? "inactive" : "active",
    imageSrc: apiProduct.image_url || "/assets/kasir/matcha.png",
    description: apiProduct.description ?? undefined,
    variants: (apiProduct.variants ?? []).map((v) => ({
      id: String(v.id),
      name: v.name,
      priceDelta: v.price_delta,
      isActive: v.is_active,
    })),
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
    case "processing":
    case "paid": // data lama
      return "Diproses"
    case "cancelled":
      return "Dibatalkan"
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
): "pending" | "processing" | "completed" | "cancelled" {
  switch (uiStatus) {
    case "Selesai":
      return "completed"
    case "Diproses":
      return "processing"
    case "Dibatalkan":
      return "cancelled"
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
  if (typeOrder === "delivery" || typeOrder === "Delivery") {
    return "Delivery"
  }
  return "Dine In"
}

/**
 * Maps UI DiningOption to API type_order
 */
export function mapUiDiningOptionToApi(
  diningOption: DiningOption | string,
): "dine-in" | "takeaway" | "delivery" {
  if (diningOption === "Take Away" || diningOption === "takeaway") {
    return "takeaway"
  }
  if (diningOption === "Delivery" || diningOption === "delivery") {
    return "delivery"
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
    case "debit":
      return "Kartu Debit"
    case "credit":
      return "Kartu Kredit"
    default:
      return method || "-"
  }
}

/**
 * Maps UI payment method string to API value
 */
export function mapUiPaymentMethodToApi(
  method: string | null | undefined,
): "cash" | "qris" | "transfer" | "debit" | "credit" | undefined {
  switch (method) {
    case "Tunai":
      return "cash"
    case "QRIS":
      return "qris"
    case "Transfer/Bank":
    case "Transfer Bank":
      return "transfer"
    case "Kartu Debit":
      return "debit"
    case "Kartu Kredit":
      return "credit"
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
    const productName =
      t.product_name || t.master_product?.name || `Produk #${t.product_id}`
    const variantName = t.variant_name || t.variant?.name || undefined
    const discount = t.discount_percent ?? 0
    // unit_price adalah snapshot harga saat order; fallback untuk data lama
    const price =
      t.unit_price && t.unit_price > 0
        ? t.unit_price
        : t.qty > 0
          ? Math.round((t.total_price * 100) / Math.max(1, 100 - discount) / t.qty)
          : t.total_price

    return {
      id: String(t.id),
      productId: t.product_id ? String(t.product_id) : undefined,
      variantId: t.variant_id ? String(t.variant_id) : undefined,
      variantName,
      name: productName,
      price,
      quantity: t.qty,
      note: t.notes || undefined,
      discountPercent: discount > 0 ? discount : undefined,
    }
  })

  return {
    id: String(apiOrder.id),
    orderNumber: apiOrder.invoice || `#ORD-${String(apiOrder.id).slice(-4)}`,
    date: formatApiDateToUi(apiOrder.created_at),
    createdAt: apiOrder.created_at,
    diningOption: mapApiTypeOrderToUi(apiOrder.type_order),
    customerName: apiOrder.customer_name,
    customerPhone: apiOrder.customer_phone || undefined,
    tableNumber: apiOrder.table_number || undefined,
    pax: apiOrder.pax ?? undefined,
    deliveryPlatform: apiOrder.delivery_platform || undefined,
    notes: apiOrder.notes || undefined,
    status: mapApiStatusToUiStatus(apiOrder.status),
    apiStatus: apiOrder.status,
    // Data lama tanpa payment_status: paid/completed dianggap lunas
    isPaid:
      apiOrder.payment_status !== undefined
        ? apiOrder.payment_status === "paid"
        : apiOrder.status === "paid" || apiOrder.status === "completed",
    paidAt: apiOrder.paid_at ?? undefined,
    subtotal: apiOrder.subtotal,
    discountTotal: apiOrder.discount_total,
    serviceCharge: apiOrder.service_charge,
    taxAmount: apiOrder.tax_amount,
    rounding: apiOrder.rounding,
    totalAmount: apiOrder.payment_amount,
    amountPaid: apiOrder.amount_paid ?? undefined,
    changeAmount: apiOrder.change_amount ?? undefined,
    bankName: apiOrder.bank_name || undefined,
    paymentMethod: mapApiPaymentMethodToUi(apiOrder.method_payment),
    cashierName: apiOrder.master_user?.name,
    items,
  }
}
