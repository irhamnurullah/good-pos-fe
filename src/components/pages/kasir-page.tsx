import { useCallback, useEffect, useState } from "react"
import { ItemNoteModal } from "@/components/molecules/item-note-modal"
import type { DiningOption } from "@/components/molecules/order-dining-option"
import { orderItemDisplayName, type OrderItem } from "@/components/molecules/order-item-row"
import { PaymentModal, type PaymentResult } from "@/components/molecules/payment-modal"
import { ReceiptModal } from "@/components/molecules/receipt-modal"
import { ToastMessage } from "@/components/molecules/toast-message"
import { VariantPickerModal, type VariantOption } from "@/components/molecules/variant-picker-modal"
import { OrderPanel } from "@/components/organisms/order-panel"
import { PaymentSuccessView } from "@/components/organisms/payment-success-view"
import { ProductCatalog, type Product } from "@/components/organisms/product-catalog"
import { Sidebar } from "@/components/organisms/sidebar"
import { KasirLayout } from "@/components/templates/kasir-layout"
import { getCategoriesApi } from "@/lib/api/categories"
import {
  mapApiProductToCatalogProduct,
  mapUiDiningOptionToApi,
  mapUiPaymentMethodToApi,
  type ApiOrder,
} from "@/lib/api/mappers"
import {
  createOrderApi,
  payDraftOrderApi,
  replaceOrderItemsApi,
  updateOrderDetailsApi,
  updateOrderStatusApi,
  type CreateOrderInput,
} from "@/lib/api/orders"
import type { OrderData } from "@/components/molecules/order-card"
import { getProductsApi } from "@/lib/api/products"
import { formatDateTime } from "@/lib/format"

export type KasirPageProps = {
  /** Produk awal (mis. untuk test). Bila diisi bersama skipInitialFetch, API tidak dipanggil. */
  initialProducts?: Product[]
  skipInitialFetch?: boolean
  onSelectMenu?: (menuId: string) => void
  /** Dipanggil dengan ApiOrder dari server setelah order dibuat (Simpan maupun Bayar). */
  onOrderCreated?: (orderOrPayment: PaymentResult | ApiOrder, createdOrder?: ApiOrder) => void
  /** Pesanan Ditahan (pending) yang dilanjutkan dari menu Pesanan untuk ditambah produknya. */
  continueOrder?: OrderData | null
  /** Dipanggil setelah `continueOrder` dimuat ke keranjang (agar App mengosongkan state-nya). */
  onContinueOrderLoaded?: () => void
  userName?: string
  userRole?: string
  onLogout?: () => void
  className?: string
}

type KasirView = "order" | "payment" | "success"

type ToastState = {
  title: string
  description?: string
  variant: "success" | "error"
}

const DEFAULT_CUSTOMER = "Tamu"

function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback
}

export function KasirPage({
  initialProducts,
  skipInitialFetch = false,
  onSelectMenu,
  onOrderCreated,
  continueOrder,
  onContinueOrderLoaded,
  userName,
  userRole,
  onLogout,
  className,
}: KasirPageProps) {
  // Katalog
  const [products, setProducts] = useState<Product[]>(() => initialProducts ?? [])
  const [categories, setCategories] = useState<string[]>([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(!skipInitialFetch)
  const [productError, setProductError] = useState<string | null>(null)

  // Keranjang & data pesanan
  const [cartItems, setCartItems] = useState<OrderItem[]>([])
  const [diningOption, setDiningOption] = useState<DiningOption>("Dine In")
  const [typeNote, setTypeNote] = useState("")
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [tableNumber, setTableNumber] = useState("")
  const [pax, setPax] = useState<number | undefined>(undefined)

  // Alur
  const [view, setView] = useState<KasirView>("order")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [successData, setSuccessData] = useState<PaymentResult | null>(null)
  const [isReceiptOpen, setIsReceiptOpen] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [editingItem, setEditingItem] = useState<OrderItem | null>(null)
  const [variantProduct, setVariantProduct] = useState<Product | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  // Pesanan Ditahan yang sedang dilanjutkan (Simpan/Bayar memperbarui pesanan ini)
  const [editingOrder, setEditingOrder] = useState<{
    id: string
    orderNumber: string
    /** Status UI pesanan yang dilanjutkan (Menunggu = ditahan, Diproses = open bill). */
    status: OrderData["status"]
  } | null>(null)

  // Muat pesanan Ditahan ke keranjang
  useEffect(() => {
    if (!continueOrder) return
    setCartItems(
      continueOrder.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        variantId: item.variantId,
        variantName: item.variantName,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        note: item.note,
        discountPercent: item.discountPercent,
      })),
    )
    setDiningOption(continueOrder.diningOption)
    setTypeNote(
      (continueOrder.diningOption === "Delivery"
        ? continueOrder.deliveryPlatform
        : continueOrder.notes) ?? "",
    )
    setCustomerName(continueOrder.customerName === DEFAULT_CUSTOMER ? "" : continueOrder.customerName)
    setCustomerPhone(continueOrder.customerPhone ?? "")
    setTableNumber(continueOrder.tableNumber ?? "")
    setPax(continueOrder.pax)
    setEditingOrder({
      id: continueOrder.id,
      orderNumber: continueOrder.orderNumber,
      status: continueOrder.status,
    })
    setView("order")
    onContinueOrderLoaded?.()
  }, [continueOrder, onContinueOrderLoaded])

  const loadProducts = useCallback(async () => {
    setIsLoadingProducts(true)
    setProductError(null)
    const [productRes, categoryRes] = await Promise.allSettled([
      getProductsApi({ active_only: true }),
      getCategoriesApi(),
    ])

    if (productRes.status === "fulfilled") {
      const list = (productRes.value ?? []).filter((p) => p.is_active !== false)
      setProducts(list.map(mapApiProductToCatalogProduct))
    } else {
      console.error("Gagal memuat produk dari server:", productRes.reason)
      setProductError(errorMessage(productRes.reason, "Periksa koneksi lalu coba lagi."))
    }

    if (categoryRes.status === "fulfilled" && Array.isArray(categoryRes.value)) {
      setCategories(
        [...categoryRes.value]
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((c) => c.name),
      )
    }
    setIsLoadingProducts(false)
  }, [])

  useEffect(() => {
    if (skipInitialFetch) return
    loadProducts()
  }, [skipInitialFetch, loadProducts])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  // ---- Stok ----
  // Dicocokkan lewat NAMA: ID terenkripsi produk di item pesanan (dari GET /order)
  // berbeda string dengan ID produk di katalog (GET /product).
  const productOf = (item: OrderItem) => products.find((p) => p.name === item.name)

  const qtyInCart = (productName: string, items: OrderItem[] = cartItems) =>
    items.filter((i) => i.name === productName).reduce((sum, i) => sum + i.quantity, 0)

  const hasStockFor = (productName: string, stock: number | undefined) =>
    typeof stock !== "number" || qtyInCart(productName) < stock

  const canIncreaseItem = (item: OrderItem) => {
    const product = productOf(item)
    return product ? hasStockFor(product.name, product.stock) : true
  }

  const notifyStock = (name: string) =>
    setToast({ title: "Stok tidak mencukupi", description: `Sisa stok ${name} sudah habis di keranjang.`, variant: "error" })

  // ---- Keranjang ----
  const addToCart = (product: Product, variant?: VariantOption) => {
    if (typeof product.stock === "number" && product.stock <= 0) return
    if (!hasStockFor(product.name, product.stock)) {
      notifyStock(product.name)
      return
    }
    const lineId = variant ? `${product.id}::${variant.id}` : product.id
    // Baris yang sama = produk & varian sama (termasuk baris dari pesanan yang dilanjutkan)
    const isSameLine = (item: OrderItem) =>
      item.name === product.name && (item.variantName ?? "") === (variant?.name ?? "")
    setCartItems((prev) => {
      const existing = prev.find(isSameLine)
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [
        ...prev,
        {
          id: lineId,
          productId: product.id,
          variantId: variant?.id,
          variantName: variant?.name,
          name: product.name,
          price: product.price + (variant?.priceDelta ?? 0),
          quantity: 1,
        },
      ]
    })
  }

  const handleSelectProduct = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      setVariantProduct(product)
      return
    }
    addToCart(product)
  }

  const handleIncrease = (id: string) => {
    const item = cartItems.find((i) => i.id === id)
    if (!item) return
    if (!canIncreaseItem(item)) {
      notifyStock(item.name)
      return
    }
    setCartItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)),
    )
  }

  const handleDecrease = (id: string) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    )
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

  const resetOrder = () => {
    setEditingOrder(null)
    setCartItems([])
    setDiningOption("Dine In")
    setTypeNote("")
    setCustomerName("")
    setCustomerPhone("")
    setTableNumber("")
    setPax(undefined)
  }

  // ---- Payload API ----
  const buildPayload = (): CreateOrderInput => {
    const typeOrder = mapUiDiningOptionToApi(diningOption)
    const note = typeNote.trim()
    return {
      customer_name: customerName.trim() || DEFAULT_CUSTOMER,
      customer_phone: customerPhone || undefined,
      type_order: typeOrder,
      table_number: typeOrder === "dine-in" && tableNumber ? tableNumber : undefined,
      pax: typeOrder === "dine-in" && pax ? pax : undefined,
      delivery_platform: typeOrder === "delivery" && note ? note : undefined,
      notes: typeOrder !== "delivery" && note ? note : undefined,
      items: cartItems.map((item) => ({
        product_id: item.productId ?? item.id,
        variant_id: item.variantId,
        qty: item.quantity,
        discount_percent:
          item.discountPercent && item.discountPercent > 0 ? item.discountPercent : undefined,
        notes: item.note || undefined,
      })),
    }
  }

  /** Perbarui pesanan Ditahan yang dilanjutkan: header dulu, lalu item (server hitung ulang total). */
  const updateEditingOrder = async (orderId: string) => {
    const { items, ...header } = buildPayload()
    await updateOrderDetailsApi(orderId, {
      customer_name: header.customer_name,
      customer_phone: header.customer_phone ?? "",
      type_order: header.type_order,
      table_number: header.table_number ?? "",
      pax: header.pax,
      delivery_platform: header.delivery_platform ?? "",
      notes: header.notes ?? "",
    })
    return replaceOrderItemsApi(orderId, items)
  }

  // ---- Simpan (ditahan) / Proses (bayar di akhir) ----
  const submitWithoutPayment = async (mode: "hold" | "process") => {
    if (cartItems.length === 0 || isSubmitting) return
    setIsSubmitting(true)
    try {
      let savedOrder: ApiOrder
      if (editingOrder) {
        savedOrder = await updateEditingOrder(editingOrder.id)
        if (mode === "process" && editingOrder.status === "Menunggu") {
          savedOrder = await updateOrderStatusApi(editingOrder.id, "processing")
        }
      } else {
        savedOrder = await createOrderApi({
          ...buildPayload(),
          status: mode === "process" ? "processing" : "pending",
        })
      }
      const wasEditing = Boolean(editingOrder)
      resetOrder()
      const number = savedOrder.invoice ?? "Pesanan"
      setToast(
        mode === "process"
          ? {
              title: "Pesanan diproses",
              description: `${number} dikirim untuk diproses. Pembayaran dilakukan di akhir lewat menu ‘Pesanan’.`,
              variant: "success",
            }
          : wasEditing
            ? {
                title: "Pesanan diperbarui",
                description: `${number} tersimpan dengan produk tambahan.`,
                variant: "success",
              }
            : {
                title: "Pesanan dibuat & tersimpan",
                description: "Masuk pada menu ‘Pesanan’ untuk menyelesaikan transaksi.",
                variant: "success",
              },
      )
      onOrderCreated?.(savedOrder, savedOrder)
    } catch (err) {
      console.error("Gagal menyimpan pesanan:", err)
      setToast({
        title: mode === "process" ? "Gagal memproses pesanan" : "Gagal menyimpan pesanan",
        description: errorMessage(err, "Silakan coba lagi."),
        variant: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveOrder = () => submitWithoutPayment("hold")
  const handleProcessOrder = () => submitWithoutPayment("process")

  // ---- Bayar ----
  const handleOpenPayment = () => {
    if (cartItems.length === 0) return
    setPaymentError(null)
    setView("payment")
  }

  const handlePaymentSuccess = async (result: PaymentResult) => {
    if (isSubmitting) return
    setIsSubmitting(true)
    setPaymentError(null)
    try {
      const payment = {
        method_payment: mapUiPaymentMethodToApi(result.paymentMethod) ?? "cash",
        amount_paid: result.paymentMethod === "Tunai" ? result.amountPaid : undefined,
        bank_name: result.bankName,
      }
      let createdOrder: ApiOrder
      if (editingOrder) {
        // Pesanan Ditahan: simpan tambahan produk lalu bayar (pending → paid)
        await updateEditingOrder(editingOrder.id)
        createdOrder = await payDraftOrderApi(editingOrder.id, payment)
        setEditingOrder(null)
      } else {
        createdOrder = await createOrderApi({ ...buildPayload(), ...payment })
      }

      const discount = createdOrder.discount_total ?? result.totalDiscount
      const finalResult: PaymentResult = {
        ...result,
        transactionId: createdOrder.invoice || result.transactionId,
        createdAt: createdOrder.created_at || result.createdAt,
        date: createdOrder.created_at ? formatDateTime(createdOrder.created_at) : result.date,
        customerName: createdOrder.customer_name || customerName.trim() || DEFAULT_CUSTOMER,
        customerPhone: createdOrder.customer_phone ?? (customerPhone || undefined),
        tableNumber: createdOrder.table_number ?? (tableNumber || undefined),
        subtotal:
          createdOrder.subtotal !== undefined ? createdOrder.subtotal + discount : result.subtotal,
        totalDiscount: discount,
        serviceCharge: createdOrder.service_charge ?? result.serviceCharge,
        tax: createdOrder.tax_amount ?? result.tax,
        rounding: createdOrder.rounding ?? result.rounding,
        totalAmount: createdOrder.payment_amount ?? result.totalAmount,
        amountPaid: createdOrder.amount_paid ?? result.amountPaid,
        change: createdOrder.change_amount ?? result.change,
        bankName: createdOrder.bank_name ?? result.bankName,
      }

      setSuccessData(finalResult)
      setView("success")
      onOrderCreated?.(createdOrder, createdOrder)
    } catch (err) {
      console.error("Gagal memproses pembayaran:", err)
      setPaymentError(errorMessage(err, "Gagal memproses pembayaran."))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNewTransaction = () => {
    setIsReceiptOpen(false)
    setSuccessData(null)
    resetOrder()
    setView("order")
    if (!skipInitialFetch) loadProducts()
  }

  // ---- Render: sukses ----
  if (view === "success" && successData) {
    return (
      <div className="flex h-screen w-screen overflow-y-auto bg-background font-sans text-foreground">
        <PaymentSuccessView
          data={successData}
          paused={isReceiptOpen}
          onPrint={() => setIsReceiptOpen(true)}
          onNewTransaction={handleNewTransaction}
        />
        <ReceiptModal
          isOpen={isReceiptOpen}
          data={successData}
          title="Struk Pembayaran"
          newTransactionLabel="Tutup"
          onNewTransaction={() => setIsReceiptOpen(false)}
          onClose={() => setIsReceiptOpen(false)}
        />
      </div>
    )
  }

  // ---- Render: pembayaran ----
  if (view === "payment") {
    return (
      <div className="flex h-screen w-screen overflow-hidden bg-background font-sans text-foreground">
        <Sidebar
          activeId="cashier"
          role={userRole}
          collapsed={sidebarCollapsed}
          onSelectMenu={onSelectMenu}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          onLogout={onLogout}
        />
        <main className="flex h-full min-w-0 flex-1 overflow-hidden">
          <PaymentModal
            isOpen
            variant="page"
            items={cartItems}
            diningOption={diningOption}
            customerName={customerName.trim() || undefined}
            tableNumber={diningOption === "Dine In" ? tableNumber || undefined : undefined}
            isSubmitting={isSubmitting}
            errorMessage={paymentError}
            onSuccess={handlePaymentSuccess}
            onClose={() => {
              setPaymentError(null)
              setView("order")
            }}
          />
        </main>
      </div>
    )
  }

  // ---- Render: kasir ----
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
          customerPhone={customerPhone}
          typeNote={typeNote}
          tableNumber={tableNumber}
          pax={pax}
          onOrderTypeChange={(option, note) => {
            setDiningOption(option)
            setTypeNote(note)
          }}
          onCustomerInfoChange={(name, phone) => {
            setCustomerName(name)
            setCustomerPhone(phone)
          }}
          onTableChange={(table, nextPax) => {
            setTableNumber(table)
            setPax(nextPax)
          }}
          onIncreaseItem={handleIncrease}
          onDecreaseItem={handleDecrease}
          onEditItem={setEditingItem}
          onSaveOrder={handleSaveOrder}
          onProcessOrder={handleProcessOrder}
          onPayOrder={handleOpenPayment}
          onCancelOrder={() => {
            // Mode lanjutkan: hanya buang perubahan, pesanan asli tetap tersimpan
            if (editingOrder) {
              setToast({
                title: "Perubahan dibuang",
                description: `${editingOrder.orderNumber} tetap tersimpan di menu Pesanan.`,
                variant: "success",
              })
            }
            resetOrder()
          }}
          onClearItems={() => setCartItems([])}
          canIncreaseItem={canIncreaseItem}
          isSubmitting={isSubmitting}
        />
      }
    >
      {toast && (
        <div className="fixed top-5 left-1/2 z-40 -translate-x-1/2">
          <ToastMessage
            title={toast.title}
            description={toast.description}
            variant={toast.variant}
            onClose={() => setToast(null)}
          />
        </div>
      )}

      {editingOrder && (
        <div
          role="status"
          className="mx-6 mt-4 flex items-center gap-3 rounded-control border border-info-border bg-info-subtle px-4 py-3"
        >
          <div className="min-w-0 flex-1">
            <p className="text-body font-semibold text-info-foreground">
              Melanjutkan pesanan {editingOrder.orderNumber}
            </p>
            <p className="text-caption text-info-foreground">
              {editingOrder.status === "Diproses"
                ? "Pesanan sedang diproses. Tambahkan produk lalu tekan Simpan, atau Bayar bila pelanggan selesai."
                : "Tambahkan produk, lalu Simpan, Proses (bayar di akhir), atau Bayar."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetOrder()}
            className="shrink-0 rounded-input px-3 py-1.5 text-body font-semibold text-info-foreground hover:bg-background"
          >
            Batal lanjutkan
          </button>
        </div>
      )}

      <ProductCatalog
        products={products}
        categories={categories}
        isLoading={isLoadingProducts}
        error={productError}
        onRetry={loadProducts}
        onCreateProduct={onSelectMenu ? () => onSelectMenu("products") : undefined}
        onSelectProduct={handleSelectProduct}
      />

      <ItemNoteModal
        isOpen={Boolean(editingItem)}
        itemName={editingItem ? orderItemDisplayName(editingItem) : ""}
        initialNote={editingItem?.note || ""}
        initialDiscountPercent={editingItem?.discountPercent || 0}
        onSave={handleSaveItemNote}
        onClose={() => setEditingItem(null)}
      />

      <VariantPickerModal
        isOpen={Boolean(variantProduct)}
        productName={variantProduct?.name ?? ""}
        basePrice={variantProduct?.price ?? 0}
        variants={variantProduct?.variants ?? []}
        onSelect={(variant) => {
          if (variantProduct) addToCart(variantProduct, variant)
          setVariantProduct(null)
        }}
        onClose={() => setVariantProduct(null)}
      />
    </KasirLayout>
  )
}
