import { useState } from "react"
import { Button } from "@/components/atoms/button"
import { CategoryPill } from "@/components/molecules/category-pill"
import { MenuCard } from "@/components/molecules/menu-card"
import { cn } from "@/lib/utils"

export type Product = {
  id: string
  name: string
  price: number
  category: string
  imageSrc?: string
}

export type ProductCatalogProps = {
  products: Product[]
  onSelectProduct: (product: Product) => void
  className?: string
}

const CATEGORIES = ["Semua", "Makanan", "Minuman", "Dessert"]

export function ProductCatalog({ products, onSelectProduct, className }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua")
  const [searchQuery, setSearchQuery] = useState("")

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Semua" || product.category.toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleResetFilters = () => {
    setSelectedCategory("Semua")
    setSearchQuery("")
  }

  return (
    <div className={cn("flex flex-1 flex-col overflow-hidden bg-surface", className)}>
      <div className="flex flex-col gap-3 border-b border-border-subtle bg-background px-6 pt-6 pb-4">
        <div className="relative flex h-11 w-full items-center rounded-control border border-border bg-background px-3 transition-colors focus-within:border-primary">
          <svg
            className="size-5 shrink-0 text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari produk"
            className="h-full w-full bg-transparent px-2 text-body text-foreground placeholder:text-muted outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus kata kunci pencarian"
              className="p-1 text-muted hover:text-foreground"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            className="flex size-12 shrink-0 items-center justify-center rounded-control border border-border bg-background text-foreground transition-colors hover:bg-surface outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            aria-label="Tampilan daftar kategori"
          >
            <img src="/assets/kasir/tabler-list.svg" alt="" className="size-6" aria-hidden />
          </button>

          <div className="flex items-center gap-2">
            {CATEGORIES.map((cat) => (
              <CategoryPill
                key={cat}
                label={cat}
                active={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {filteredProducts.length === 0 ? (
          <div
            data-testid="empty-search-state"
            className="flex h-80 flex-col items-center justify-center rounded-control border border-dashed border-border bg-background p-8 text-center"
          >
            <div className="flex size-14 items-center justify-center rounded-full bg-surface-alt text-subtle">
              <svg
                className="size-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </div>
            <p className="mt-4 text-action font-semibold text-foreground">Produk tidak ditemukan</p>
            <p className="mt-1 max-w-sm text-caption text-subtle">
              Tidak ada produk yang cocok dengan pencarian &quot;{searchQuery || selectedCategory}&quot;. Coba gunakan kata kunci lain atau reset filter.
            </p>
            <Button
              variant="secondary"
              size="small"
              className="mt-4"
              onClick={handleResetFilters}
            >
              Reset Filter
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 justify-items-start">
            {filteredProducts.map((product) => {
              const formattedPrice = new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
              }).format(product.price)

              return (
                <MenuCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  price={formattedPrice}
                  imageSrc={product.imageSrc}
                  category={product.category}
                  onSelect={() => onSelectProduct(product)}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
