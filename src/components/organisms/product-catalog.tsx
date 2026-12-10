import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/atoms/button"
import { CategoryPill } from "@/components/molecules/category-pill"
import { MenuCard } from "@/components/molecules/menu-card"
import { OrderEmptyState } from "@/components/molecules/order-empty-state"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ProductVariantOption = {
  id: string
  name: string
  /** Tambahan harga terhadap harga dasar produk. */
  priceDelta: number
}

export type Product = {
  id: string
  name: string
  price: number
  category: string
  categoryId?: string
  imageSrc?: string
  stock?: number
  variants?: ProductVariantOption[]
}

export type ProductCatalogProps = {
  products: Product[]
  onSelectProduct: (product: Product) => void
  /**
   * Nama kategori (urut) dari GET /category. Bila kosong, kategori diambil dari produk.
   * Kategori dibandingkan lewat NAMA (ID terenkripsi berbeda tiap respons).
   */
  categories?: string[]
  isLoading?: boolean
  /** Pesan galat saat memuat produk. */
  error?: string | null
  onRetry?: () => void
  /** Tombol "Tambah Produk" pada state belum ada produk. */
  onCreateProduct?: () => void
  className?: string
}

export const ALL_CATEGORY = "Semua"

function isSoldOut(product: Product) {
  return typeof product.stock === "number" && product.stock <= 0
}

export function ProductCatalog({
  products,
  onSelectProduct,
  categories,
  isLoading = false,
  error = null,
  onRetry,
  onCreateProduct,
  className,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY)
  const [searchQuery, setSearchQuery] = useState("")
  const [isListOpen, setIsListOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)

  const categoryNames = useMemo(() => {
    const source =
      categories && categories.length > 0 ? categories : products.map((p) => p.category)
    const seen = new Set<string>()
    const names: string[] = []
    for (const name of source) {
      const key = name.trim().toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      names.push(name.trim())
    }
    return [ALL_CATEGORY, ...names]
  }, [categories, products])

  // Kategori terpilih hilang (mis. data dimuat ulang) → kembali ke "Semua"
  useEffect(() => {
    if (!categoryNames.some((c) => c.toLowerCase() === selectedCategory.toLowerCase())) {
      setSelectedCategory(ALL_CATEGORY)
    }
  }, [categoryNames, selectedCategory])

  useEffect(() => {
    if (!isListOpen) return
    const onClick = (e: MouseEvent) => {
      if (listRef.current && !listRef.current.contains(e.target as Node)) setIsListOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsListOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    window.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      window.removeEventListener("keydown", onKey)
    }
  }, [isListOpen])

  const query = searchQuery.trim().toLowerCase()
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === ALL_CATEGORY ||
      product.category.trim().toLowerCase() === selectedCategory.toLowerCase()
    const matchesSearch = !query || product.name.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })

  const selectCategory = (cat: string) => {
    setSelectedCategory(cat)
    setIsListOpen(false)
  }

  let content
  if (isLoading && products.length === 0) {
    content = (
      <div
        data-testid="catalog-loading"
        aria-busy="true"
        aria-label="Memuat produk"
        className="flex flex-wrap content-start gap-4"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-[200px] w-[174px] animate-pulse rounded-control bg-background">
            <div className="h-[108px] rounded-input bg-border-subtle" />
            <div className="flex flex-col gap-3 p-3">
              <div className="h-3 w-3/4 rounded-pill bg-border-subtle" />
              <div className="h-3 w-1/2 rounded-pill bg-border-subtle" />
            </div>
          </div>
        ))}
      </div>
    )
  } else if (error && products.length === 0) {
    content = (
      <OrderEmptyState
        className="h-full"
        title="Gagal memuat produk"
        description={error}
        action={
          onRetry ? (
            <Button variant="secondary" size="small" onClick={onRetry}>
              Coba Lagi
            </Button>
          ) : undefined
        }
      />
    )
  } else if (products.length === 0) {
    content = (
      <OrderEmptyState
        className="h-full"
        title="Belum ada produk"
        description="Buat produk untuk memulai transaksi."
        action={
          onCreateProduct ? (
            <Button variant="primary" size="default" onClick={onCreateProduct}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M12 5v14M5 12h14" />
              </svg>
              Tambah Produk
            </Button>
          ) : undefined
        }
      />
    )
  } else if (filteredProducts.length === 0) {
    content = (
      <div data-testid="empty-search-state" className="flex h-full">
        <OrderEmptyState
          title="Produk tidak ditemukan"
          description="Coba kata kunci atau filter lainnya."
        />
      </div>
    )
  } else {
    content = (
      <div className="flex flex-wrap content-start gap-4">
        {filteredProducts.map((product) => {
          const variantCount = product.variants?.length ?? 0
          return (
            <MenuCard
              key={product.id}
              id={product.id}
              name={product.name}
              price={formatRupiah(product.price)}
              imageSrc={product.imageSrc}
              category={product.category}
              soldOut={isSoldOut(product)}
              caption={variantCount > 0 ? `${variantCount} varian` : undefined}
              onSelect={() => onSelectProduct(product)}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col overflow-hidden bg-surface", className)}>
      <div className="flex flex-col gap-3 bg-background px-6 pt-6 pb-4">
        <div className="relative flex h-11 w-full items-center gap-2 rounded-control border border-border bg-background px-3 transition-colors focus-within:border-primary">
          <svg
            className="size-5 shrink-0 text-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari menu"
            aria-label="Cari menu"
            className="h-full w-full bg-transparent text-body text-foreground placeholder:text-muted outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus kata kunci pencarian"
              className="flex size-6 items-center justify-center text-foreground hover:text-subtle"
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div ref={listRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsListOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={isListOpen}
              aria-label="Tampilan daftar kategori"
              className="flex size-12 items-center justify-center rounded-control border border-border bg-background text-foreground transition-colors hover:bg-surface outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <img src="/assets/kasir/tabler-list.svg" alt="" className="size-6" aria-hidden />
            </button>
            {isListOpen && (
              <div
                role="listbox"
                aria-label="Daftar kategori"
                className="absolute top-full left-0 z-30 mt-1 flex max-h-80 w-56 flex-col gap-1 overflow-y-auto rounded-control border border-border-subtle bg-background p-1 shadow-lg"
              >
                {categoryNames.map((cat) => {
                  const active = cat === selectedCategory
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => selectCategory(cat)}
                      className={cn(
                        "flex h-11 w-full items-center rounded-input px-3 text-left text-body outline-none",
                        active
                          ? "bg-primary-subtle font-semibold text-primary"
                          : "text-foreground hover:bg-surface",
                      )}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
            {categoryNames.map((cat) => (
              <CategoryPill
                key={cat}
                label={cat}
                active={selectedCategory === cat}
                aria-pressed={selectedCategory === cat}
                onClick={() => selectCategory(cat)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-6">{content}</div>
    </div>
  )
}
