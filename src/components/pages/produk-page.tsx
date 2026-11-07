import { useCallback, useEffect, useRef, useState } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import { ProductListView } from "@/components/organisms/product-list-view"
import { CategoryManager, type CategoryRow } from "@/components/organisms/category-manager"
import { ProductEditModal, type ProductFormValues } from "@/components/molecules/product-edit-modal"
import type { CategoryFormValues } from "@/components/molecules/category-form-modal"
import type { ProductItem } from "@/components/molecules/product-table-row"
import {
  createCategoryApi,
  createProductApi,
  deleteCategoryApi,
  deleteProductApi,
  getCategoriesApi,
  getProductsApi,
  mapApiProductToProductItem,
  setProductPriceApi,
  updateCategoryApi,
  updateProductApi,
  type ApiCategory,
} from "@/lib/api"
import { canManageCatalog } from "@/lib/permissions"
import { cn } from "@/lib/utils"

type Tab = "produk" | "kategori"

function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback
}

function confirmAction(message: string) {
  return typeof window === "undefined" || window.confirm(message)
}

function toCategoryRow(c: ApiCategory): CategoryRow {
  return { id: c.id, name: c.name, sortOrder: c.sort_order ?? 0, productCount: c.product_count ?? 0 }
}

export function ProdukPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const canManage = canManageCatalog(userRole)
  const [tab, setTab] = useState<Tab>("produk")

  const [products, setProducts] = useState<ProductItem[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState<string | null>(null)

  const [categories, setCategories] = useState<CategoryRow[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)
  const [notification, setNotification] = useState<{ text: string; tone: "info" | "error" } | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const notify = useCallback((text: string, tone: "info" | "error" = "info") => {
    setNotification({ text, tone })
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setNotification(null), 3500)
  }, [])

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const loadProducts = useCallback(async () => {
    setProductsLoading(true)
    setProductsError(null)
    try {
      const data = await getProductsApi()
      setProducts((data ?? []).map(mapApiProductToProductItem))
    } catch (err) {
      setProductsError(errorMessage(err, "Gagal memuat produk."))
    } finally {
      setProductsLoading(false)
    }
  }, [])

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true)
    setCategoriesError(null)
    try {
      const data = await getCategoriesApi()
      setCategories((data ?? []).map(toCategoryRow))
    } catch (err) {
      setCategoriesError(errorMessage(err, "Gagal memuat kategori."))
    } finally {
      setCategoriesLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProducts()
    void loadCategories()
  }, [loadProducts, loadCategories])

  const openAdd = () => {
    setEditingProduct(null)
    setModalOpen(true)
  }

  const openEdit = (product: ProductItem) => {
    setEditingProduct(product)
    setModalOpen(true)
  }

  // Error dilempar ulang agar modal menampilkan pesan dan tetap terbuka.
  const handleSaveProduct = async (values: ProductFormValues) => {
    const shared = {
      name: values.name,
      sku: values.sku || undefined,
      description: values.description || undefined,
      category_id: values.categoryId,
      low_stock_threshold: values.lowStockThreshold,
      is_active: values.isActive,
      image_url: values.imageUrl || undefined,
    }

    if (values.id) {
      await updateProductApi(values.id, {
        ...shared,
        variants: values.variants.map((v) => ({
          id: v.id,
          name: v.name,
          price_delta: v.priceDelta,
          is_active: v.isActive,
        })),
      })
      const existing = products.find((p) => p.id === values.id)
      if (!existing || existing.price !== values.price) {
        await setProductPriceApi(values.id, values.price)
      }
      notify(`Produk "${values.name}" berhasil diperbarui.`)
    } else {
      await createProductApi({
        ...shared,
        stock: values.stock,
        price: values.price,
        variants: values.variants.map((v) => ({
          name: v.name,
          price_delta: v.priceDelta,
          is_active: v.isActive,
        })),
      })
      notify(`Produk "${values.name}" berhasil ditambahkan.`)
    }
    void loadProducts()
    void loadCategories()
  }

  const handleDeleteProduct = async (product: ProductItem) => {
    if (!confirmAction(`Yakin ingin menghapus produk "${product.name}"?`)) return
    try {
      await deleteProductApi(product.id)
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      notify(`Produk "${product.name}" berhasil dihapus.`)
      void loadCategories()
    } catch (err) {
      notify(errorMessage(err, "Gagal menghapus produk."), "error")
    }
  }

  const handleCreateCategory = async (values: CategoryFormValues) => {
    await createCategoryApi({ name: values.name, sort_order: values.sortOrder })
    notify(`Kategori "${values.name}" berhasil ditambahkan.`)
    void loadCategories()
  }

  const handleUpdateCategory = async (category: CategoryRow, values: CategoryFormValues) => {
    await updateCategoryApi(category.id, { name: values.name, sort_order: values.sortOrder })
    notify(`Kategori "${values.name}" berhasil diperbarui.`)
    void loadCategories()
    // Nama kategori di tabel produk ikut berubah.
    if (category.name !== values.name) void loadProducts()
  }

  const handleDeleteCategory = async (category: CategoryRow) => {
    if (!confirmAction(`Yakin ingin menghapus kategori "${category.name}"?`)) return
    try {
      await deleteCategoryApi(category.id)
      setCategories((prev) => prev.filter((c) => c.id !== category.id))
      notify(`Kategori "${category.name}" berhasil dihapus.`)
    } catch (err) {
      notify(errorMessage(err, "Gagal menghapus kategori."), "error")
    }
  }

  const tabClass = (active: boolean) =>
    cn(
      "-mb-px border-b-2 px-4 py-3 text-action font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
      active ? "border-primary text-primary" : "border-transparent text-subtle hover:text-foreground",
    )

  return (
    <PageLayout
      title="Produk"
      activeMenu="products"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
    >
      <div role="tablist" aria-label="Katalog" className="flex self-start border-b border-border">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "produk"}
          className={tabClass(tab === "produk")}
          onClick={() => setTab("produk")}
        >
          Produk
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "kategori"}
          className={tabClass(tab === "kategori")}
          onClick={() => setTab("kategori")}
        >
          Kategori
        </button>
      </div>

      {notification ? (
        <div
          role="status"
          className={cn(
            "rounded-control border px-4 py-3 text-body",
            notification.tone === "error"
              ? "border-danger bg-danger-subtle text-danger-foreground"
              : "border-positive bg-positive-subtle text-positive-foreground",
          )}
        >
          {notification.text}
        </div>
      ) : null}

      {tab === "produk" ? (
        <ProductListView
          products={products}
          isLoading={productsLoading}
          error={productsError}
          canManage={canManage}
          onRetry={() => void loadProducts()}
          onAddProduct={openAdd}
          onEditProduct={openEdit}
          onDeleteProduct={(p) => void handleDeleteProduct(p)}
        />
      ) : (
        <CategoryManager
          categories={categories}
          isLoading={categoriesLoading}
          error={categoriesError}
          canManage={canManage}
          onRetry={() => void loadCategories()}
          onCreate={handleCreateCategory}
          onUpdate={handleUpdateCategory}
          onDelete={(c) => void handleDeleteCategory(c)}
        />
      )}

      {canManage ? (
        <ProductEditModal
          isOpen={modalOpen}
          product={editingProduct}
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveProduct}
        />
      ) : null}
    </PageLayout>
  )
}
