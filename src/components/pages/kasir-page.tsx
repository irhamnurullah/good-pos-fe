import { useState, useEffect } from "react"
import { ItemNoteModal } from "@/components/molecules/item-note-modal"
import type { DiningOption } from "@/components/molecules/order-dining-option"
import type { OrderItem } from "@/components/molecules/order-item-row"
import { PaymentModal, type PaymentResult } from "@/components/molecules/payment-modal"
import { ReceiptModal } from "@/components/molecules/receipt-modal"
import { OrderPanel } from "@/components/organisms/order-panel"
import { ProductCatalog, type Product } from "@/components/organisms/product-catalog"
import { KasirLayout } from "@/components/templates/kasir-layout"
import {
  getProductsApi,
  createOrderApi,
  mapApiProductToCatalogProduct,
  mapUiDiningOptionToApi,
  mapUiPaymentMethodToApi,
  type ApiOrder,
} from "@/lib/api"

export const INITIAL_PRODUCTS: Product[] = [
  { id: "p1", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p2", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p3", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p4", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p5", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p6", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p7", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p8", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p9", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p10", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p11", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p12", name: "Iced Matcha", price: 25000, category: "Minuman", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p13", name: "Roti Bakar Cokelat", price: 18000, category: "Makanan", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p14", name: "Croissant Butter", price: 24000, category: "Makanan", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p15", name: "Matcha Mille Crepes", price: 35000, category: "Dessert", imageSrc: "/assets/kasir/matcha.png" },
  { id: "p16", name: "Cheesecake Slice", price: 32000, category: "Dessert", imageSrc: "/assets/kasir/matcha.png" },
]

export type KasirPageProps = {
  initialProducts?: Product[]
  skipInitialFetch?: boolean
  onSelectMenu?: (menuId: string) => void
  onOrderCreated?: (orderOrPayment: PaymentResult | ApiOrder, createdOrder?: ApiOrder) => void
  userName?: string
  userRole?: string
  onLogout?: () => void
  className?: string
}

export function KasirPage({
  initialProducts,
  skipInitialFetch = false,
  onSelectMenu,
  onOrderCreated,
  userName,
  userRole,
  onLogout,
  className,
}: KasirPageProps) {
  const [products, setProducts] = useState<Product[]>(() => initialProducts ?? INITIAL_PRODUCTS)
  const [, setIsLoadingProducts] = useState(false)
  const [cartItems, setCartItems] = useState<OrderItem[]>([])
  const [diningOption, setDiningOption] = useState<DiningOption>("Dine In")
  const [customerName, setCustomerName] = useState("")

  const [orderNotification, setOrderNotification] = useState<string | null>(null)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [receiptData, setReceiptData] = useState<PaymentResult | null>(null)
  const [editingItem, setEditingItem] = useState<OrderItem | null>(null)

  // Membaca produk dari GET /product saat komponen dimuat
  useEffect(() => {
    if (skipInitialFetch) return

    let isMounted = true
    setIsLoadingProducts(true)
    getProductsApi()
      .then((apiProducts) => {
        if (isMounted && apiProducts) {
          const activeOnly = apiProducts.filter((p) => p.is_active !== false)
          setProducts(activeOnly.map(mapApiProductToCatalogProduct))
        }
      })
      .catch((err) => {
        console.error("Gagal memuat produk dari server:", err)
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingProducts(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [skipInitialFetch])

  const handleSelectProduct = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: 1 }]
    })
  }

  const handleIncrease = (id: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    )
  }

  const handleDecrease = (id: string) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    )
  }

  const handleEditItem = (item: OrderItem) => {
    setEditingItem(item)
  }

  const handleSaveItemNote = (note: string, discountPercent: number) => {
    if (!editingItem) return
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              note: note || undefined,
              discountPercent: discountPercent > 0 ? discountPercent : undefined,
            }
          : item,
      ),
    )
    setEditingItem(null)
  }

  const handleSaveOrder = async () => {
    if (cartItems.length === 0) return

    try {
      const createdOrder = await createOrderApi({
        customer_name: customerName.trim() || "Pelanggan",
        type_order: mapUiDiningOptionToApi(diningOption),
        status: "pending",
        items: cartItems.map((item) => ({
          product_id: item.id,
          qty: item.quantity,
          discount_percent:
            item.discountPercent && item.discountPercent > 0
              ? item.discountPercent
              : undefined,
          notes: item.note || undefined,
        })),
      })

      setCartItems([])
      setCustomerName("")
      setDiningOption("Dine In")
      setOrderNotification("Pesanan berhasil disimpan sebagai draft.")
      setTimeout(() => setOrderNotification(null), 3000)

      onOrderCreated?.(createdOrder, createdOrder)
    } catch (err) {
      console.error("Gagal menyimpan pesanan draft:", err)
      setOrderNotification(
        err instanceof Error ? err.message : "Gagal menyimpan pesanan draft.",
      )
      setTimeout(() => setOrderNotification(null), 3000)
    }
  }

  const handleOpenPayment = () => {
    if (cartItems.length === 0) return
    setIsPaymentOpen(true)
  }

  const handlePaymentSuccess = async (result: PaymentResult) => {
    try {
      const createdOrder = await createOrderApi({
        customer_name: result.customerName || customerName.trim() || "Pelanggan",
        type_order: mapUiDiningOptionToApi(result.diningOption),
        status: "paid",
        method_payment: mapUiPaymentMethodToApi(result.paymentMethod),
        amount_paid: result.amountPaid,
        change_amount: result.change,
        bank_name: result.bankName,
        items: result.items.map((item) => ({
          product_id: item.id,
          qty: item.quantity,
          discount_percent:
            item.discountPercent && item.discountPercent > 0
              ? item.discountPercent
              : undefined,
          notes: item.note || undefined,
        })),
      })

      const finalResult: PaymentResult = {
        ...result,
        transactionId: createdOrder.invoice || result.transactionId,
      }

      setIsPaymentOpen(false)
      setReceiptData(finalResult)
      setOrderNotification("Transaksi berhasil diproses!")
      setTimeout(() => setOrderNotification(null), 3000)

      onOrderCreated?.(finalResult, createdOrder)
    } catch (err) {
      console.error("Gagal memproses pembayaran:", err)
      setOrderNotification(
        err instanceof Error ? err.message : "Gagal memproses pembayaran.",
      )
      setTimeout(() => setOrderNotification(null), 3000)
    }
  }

  const handleNewTransaction = () => {
    setReceiptData(null)
    setCartItems([])
    setCustomerName("")
    setDiningOption("Dine In")
  }

  return (
    <KasirLayout
      headerTitle="Kasir"
      activeMenu="cashier"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
      className={className}
      orderPanel={
        <OrderPanel
          items={cartItems}
          diningOption={diningOption}
          customerName={customerName}
          onDiningOptionChange={setDiningOption}
          onCustomerChange={setCustomerName}
          onIncreaseItem={handleIncrease}
          onDecreaseItem={handleDecrease}
          onEditItem={handleEditItem}
          onSaveOrder={handleSaveOrder}
          onPayOrder={handleOpenPayment}
        />
      }
    >
      {orderNotification && (
        <div className="absolute top-20 right-96 z-40 rounded-control bg-foreground px-4 py-2 text-body text-background shadow-lg transition-opacity">
          {orderNotification}
        </div>
      )}

      <ProductCatalog
        products={products}
        onSelectProduct={handleSelectProduct}
      />

      {/* Modal Pengisian Catatan & Diskon */}
      <ItemNoteModal
        isOpen={Boolean(editingItem)}
        itemName={editingItem?.name || ""}
        initialNote={editingItem?.note || ""}
        initialDiscountPercent={editingItem?.discountPercent || 0}
        onSave={handleSaveItemNote}
        onClose={() => setEditingItem(null)}
      />

      {/* Modal Dialog Pembayaran */}
      <PaymentModal
        isOpen={isPaymentOpen}
        items={cartItems}
        diningOption={diningOption}
        customerName={customerName}
        onSuccess={handlePaymentSuccess}
        onClose={() => setIsPaymentOpen(false)}
      />

      {/* Modal Struk / Sukses Transaksi */}
      <ReceiptModal
        isOpen={Boolean(receiptData)}
        data={receiptData}
        onNewTransaction={handleNewTransaction}
        onClose={() => setReceiptData(null)}
      />
    </KasirLayout>
  )
}
