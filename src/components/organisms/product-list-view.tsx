import { useState } from "react"
import { Button } from "@/components/atoms/button"
import type { ProductItem } from "@/components/molecules/product-table-row"
import { ProductTableRow } from "@/components/molecules/product-table-row"
import { cn } from "@/lib/utils"

export type ProductListViewProps = {
  products: ProductItem[]
  onAddProduct: () => void
  onEditProduct: (product: ProductItem) => void
  onDeleteProduct: (product: ProductItem) => void
  onToggleStatus: (product: ProductItem) => void
  className?: string
}

const CATEGORY_TABS = ["Semua", "Minuman", "Makanan", "Dessert"]

export function ProductListView({
  products,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onToggleStatus,
  className,
}: ProductListViewProps) {
  const [activeTab, setActiveTab] = useState<"produk" | "kategori">("produk")
  const [selectedCategory, setSelectedCategory] = useState("Semua")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Semua" ||
      product.category.toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleResetFilters = () => {
    setSelectedCategory("Semua")
    setSearchQuery("")
  }

  return (
    <div className={cn("flex flex-1 flex-col overflow-hidden bg-surface", className)}>
      {/* Sub-tab Navigasi: Produk & Kategori (Figma node-id=173:25143) */}
      <div className="flex items-center gap-2 border-b border-border-subtle bg-background px-6 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab("produk")}
          className={cn(
            "border-b-2 px-4 py-3 text-body font-semibold transition-colors",
            activeTab === "produk"
              ? "border-primary text-primary"
              : "border-transparent text-subtle hover:text-foreground",
          )}
        >
          Daftar Produk
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("kategori")}
          className={cn(
            "border-b-2 px-4 py-3 text-body font-semibold transition-colors",
            activeTab === "kategori"
              ? "border-primary text-primary"
              : "border-transparent text-subtle hover:text-foreground",
          )}
        >
          Kategori
        </button>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden p-6">
        {/* Toolbar: Search, Filter Kategori, & Tambah Produk (Figma node-id=173:25149) */}
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            {/* Input Pencarian */}
            <div className="relative min-w-[280px] max-w-md flex-1">
              <svg
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama produk atau SKU..."
                className="h-11 w-full rounded-input border border-border bg-background pl-10 pr-4 text-body text-foreground outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Filter Kategori Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-pill px-3.5 py-1.5 text-caption font-semibold transition-colors whitespace-nowrap",
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "border border-border-subtle bg-background text-subtle hover:bg-surface hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Tombol Tambah Produk (Figma: width 185, height 44) */}
          <Button
            type="button"
            variant="primary"
            onClick={onAddProduct}
            className="h-11 w-full sm:w-[185px] shrink-0"
          >
            + Tambah Produk
          </Button>
        </div>

        {/* Tabel Produk (Figma node-id=173:25152) */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-control border border-border-subtle bg-background shadow-xs">
          <div className="flex-1 overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="h-11 border-b border-border-subtle bg-surface text-caption font-semibold text-subtle">
                  <th className="px-4 py-2 font-semibold">Info Produk</th>
                  <th className="px-4 py-2 font-semibold">Kategori</th>
                  <th className="px-4 py-2 font-semibold">Harga</th>
                  <th className="px-4 py-2 font-semibold">Stok</th>
                  <th className="px-4 py-2 font-semibold">Status</th>
                  <th className="px-4 py-2 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product, index) => (
                  <ProductTableRow
                    key={product.id}
                    product={product}
                    isZebra={index % 2 === 1}
                    onEdit={onEditProduct}
                    onDelete={onDeleteProduct}
                    onToggleStatus={onToggleStatus}
                  />
                ))}
              </tbody>
            </table>

            {/* State Kosong / Pencarian Nihil (Figma node-id=173:24080) */}
            {filteredProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <div className="mb-4 flex size-20 items-center justify-center rounded-pill bg-surface text-muted">
                  <svg
                    aria-hidden="true"
                    className="size-10"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                </div>
                <h3 className="text-body font-bold text-foreground">
                  {searchQuery || selectedCategory !== "Semua"
                    ? "Produk Tidak Ditemukan"
                    : "Belum Ada Produk"}
                </h3>
                <p className="mt-1 max-w-sm text-caption text-subtle">
                  {searchQuery || selectedCategory !== "Semua"
                    ? `Tidak ada produk yang cocok dengan pencarian atau filter "${searchQuery || selectedCategory}".`
                    : "Katalog produk masih kosong. Tambahkan produk baru untuk mulai mengelola stok dan harga."}
                </p>
                <div className="mt-5">
                  {searchQuery || selectedCategory !== "Semua" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleResetFilters}
                    >
                      Reset Filter
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={onAddProduct}
                    >
                      + Tambah Produk Sekarang
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Table Footer: Ringkasan Total Produk */}
          <div className="flex items-center justify-between border-t border-border-subtle bg-background px-4 py-3 text-caption text-subtle">
            <span>
              Menampilkan {filteredProducts.length} dari {products.length} total produk
            </span>
            <div className="flex items-center gap-4">
              <span>
                Aktif:{" "}
                <strong className="text-foreground">
                  {products.filter((p) => p.status === "active").length}
                </strong>
              </span>
              <span>
                Stok Menipis:{" "}
                <strong className="text-danger">
                  {products.filter((p) => p.stock <= 5).length}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
