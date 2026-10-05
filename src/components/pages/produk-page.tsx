import { useState, useEffect } from "react"
import { Header } from "@/components/organisms/header"
import { Sidebar } from "@/components/organisms/sidebar"
import { ProductListView } from "@/components/organisms/product-list-view"
import { ProductEditModal } from "@/components/molecules/product-edit-modal"
import type { ProductItem } from "@/components/molecules/product-table-row"
import {
  getProductsApi,
  createProductApi,
  updateProductApi,
  setProductPriceApi,
  deleteProductApi,
  mapApiProductToProductItem,
} from "@/lib/api"
import { cn } from "@/lib/utils"

export const INITIAL_PRODUCT_ITEMS: ProductItem[] = [
  {
    id: "p1",
    name: "Iced Matcha Latte",
    sku: "MTC-001",
    category: "Minuman",
    price: 25000,
    stock: 45,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p2",
    name: "Roti Bakar Cokelat",
    sku: "RTB-002",
    category: "Makanan",
    price: 18000,
    stock: 15,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p3",
    name: "Croissant Butter",
    sku: "CRS-003",
    category: "Makanan",
    price: 24000,
    stock: 8,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p4",
    name: "Matcha Mille Crepes",
    sku: "MLC-004",
    category: "Dessert",
    price: 35000,
    stock: 3,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p5",
    name: "Cheesecake Slice",
    sku: "CHK-005",
    category: "Dessert",
    price: 32000,
    stock: 12,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p6",
    name: "Espresso Single",
    sku: "ESP-006",
    category: "Minuman",
    price: 18000,
    stock: 50,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p7",
    name: "Americano Ice",
    sku: "AMR-007",
    category: "Minuman",
    price: 22000,
    stock: 35,
    status: "active",
    imageSrc: "/assets/kasir/matcha.png",
  },
  {
    id: "p8",
    name: "Caramel Macchiato",
    sku: "CRM-008",
    category: "Minuman",
    price: 28000,
    stock: 0,
    status: "inactive",
    imageSrc: "/assets/kasir/matcha.png",
  },
]

export type ProdukPageProps = {
  initialProducts?: ProductItem[]
  skipInitialFetch?: boolean
  onSelectMenu?: (menuId: string) => void
  userName?: string
  userRole?: string
  onLogout?: () => void
  className?: string
}

export function ProdukPage({
  initialProducts,
  skipInitialFetch = false,
  onSelectMenu,
  userName,
  userRole,
  onLogout,
  className,
}: ProdukPageProps) {
  const [products, setProducts] = useState<ProductItem[]>(
    () => initialProducts ?? INITIAL_PRODUCT_ITEMS,
  )
  const [, setIsLoading] = useState(false)
  const [notification, setNotification] = useState<string | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)

  const showNotification = (msg: string) => {
    setNotification(msg)
    setTimeout(() => setNotification(null), 3000)
  }

  // Mengambil daftar produk dari API (GET /product)
  useEffect(() => {
    if (skipInitialFetch) return

    let isMounted = true
    setIsLoading(true)
    getProductsApi()
      .then((apiProducts) => {
        if (isMounted && apiProducts) {
          setProducts(apiProducts.map(mapApiProductToProductItem))
        }
      })
      .catch((err) => {
        console.error("Gagal memuat produk dari server:", err)
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [skipInitialFetch])

  const handleOpenAdd = () => {
    setEditingProduct(null)
    setIsEditModalOpen(true)
  }

  const handleOpenEdit = (product: ProductItem) => {
    setEditingProduct(product)
    setIsEditModalOpen(true)
  }

  // Menyimpan produk baru (create) atau memperbarui produk & set harga (update & set price)
  const handleSaveProduct = async (
    data: Omit<ProductItem, "id"> & { id?: string },
  ) => {
    if (data.id) {
      // 1. Update data produk (PATCH /product/:id)
      const existing = products.find((p) => p.id === data.id)
      await updateProductApi(data.id, {
        name: data.name,
        sku: data.sku,
        category: data.category,
        stock: data.stock,
        is_active: data.status === "active",
        image_url: data.imageSrc,
      })

      // 2. Jika harga berubah, simpan harga baru ke riwayat harga (POST /product/:id/price)
      if (!existing || existing.price !== data.price) {
        await setProductPriceApi(data.id, data.price)
      }

      setProducts((prev) =>
        prev.map((item) =>
          item.id === data.id
            ? { ...item, ...data, id: data.id as string }
            : item,
        ),
      )
      showNotification(`Produk "${data.name}" berhasil diperbarui.`)
    } else {
      // Tambah produk baru (POST /product)
      const created = await createProductApi({
        name: data.name,
        sku: data.sku,
        category: data.category,
        stock: data.stock,
        is_active: data.status === "active",
        price: data.price,
        image_url: data.imageSrc,
      })

      const newProduct = mapApiProductToProductItem(created)
      setProducts((prev) => [newProduct, ...prev])
      showNotification(`Produk "${data.name}" berhasil ditambahkan.`)
    }
  }

  // Hapus produk (DELETE /product/:id)
  const handleDeleteProduct = async (product: ProductItem) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Yakin ingin menghapus produk "${product.name}"?`)
    ) {
      return
    }

    try {
      await deleteProductApi(product.id)
      setProducts((prev) => prev.filter((item) => item.id !== product.id))
      showNotification(`Produk "${product.name}" berhasil dihapus.`)
    } catch (err) {
      console.error("Gagal menghapus produk:", err)
      showNotification(
        err instanceof Error ? err.message : "Gagal menghapus produk.",
      )
    }
  }

  // Toggle status produk aktif / nonaktif (PATCH /product/:id)
  const handleToggleStatus = async (product: ProductItem) => {
    const nextStatus = product.status === "active" ? "inactive" : "active"
    try {
      await updateProductApi(product.id, {
        is_active: nextStatus === "active",
      })
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                status: nextStatus,
              }
            : item,
        ),
      )
      showNotification(
        `Status produk "${product.name}" diubah menjadi ${
          nextStatus === "active" ? "Aktif" : "Nonaktif"
        }.`,
      )
    } catch (err) {
      console.error("Gagal mengubah status produk:", err)
      showNotification(
        err instanceof Error ? err.message : "Gagal mengubah status produk.",
      )
    }
  }

  return (
    <div className={cn("flex h-screen w-full overflow-hidden bg-background", className)}>
      <Sidebar activeId="products" onSelectMenu={onSelectMenu} onLogout={onLogout} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          title="Produk"
          userName={userName}
          userRole={userRole}
          onLogout={onLogout}
        />

        {notification && (
          <div
            role="status"
            className="absolute top-20 right-96 z-40 rounded-control bg-foreground px-4 py-2 text-body text-background shadow-lg transition-opacity"
          >
            {notification}
          </div>
        )}

        <ProductListView
          products={products}
          onAddProduct={handleOpenAdd}
          onEditProduct={handleOpenEdit}
          onDeleteProduct={handleDeleteProduct}
          onToggleStatus={handleToggleStatus}
        />
      </div>

      <ProductEditModal
        isOpen={isEditModalOpen}
        product={editingProduct}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveProduct}
      />
    </div>
  )
}
