import { useMemo, useState } from "react"
import { Button } from "@/components/atoms/button"
import { LineIcon } from "@/components/atoms/line-icon"
import {
  PRODUCT_TABLE_COLUMNS,
  ProductTableRow,
  type ProductItem,
} from "@/components/molecules/product-table-row"
import { cn } from "@/lib/utils"

export type ProductListViewProps = {
  products: ProductItem[]
  isLoading?: boolean
  error?: string | null
  /** Pemilik/Supervisor: tampilkan tombol tambah/ubah/hapus. */
  canManage?: boolean
  onRetry?: () => void
  onAddProduct: () => void
  onEditProduct: (product: ProductItem) => void
  onDeleteProduct: (product: ProductItem) => void
  className?: string
}

/** Tab "Produk": pencarian nama/SKU, tombol tambah, dan tabel produk (Figma 173:25139 / 173:24080). */
export function ProductListView({
  products,
  isLoading = false,
  error,
  canManage = true,
  onRetry,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  className,
}: ProductListViewProps) {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
    )
  }, [products, searchQuery])

  const addButton = canManage ? (
    <Button onClick={onAddProduct} className="shrink-0">
      <LineIcon name="plus" className="size-6" />
      Tambah Produk
    </Button>
  ) : null

  let body
  if (isLoading) {
    body = <p className="p-12 text-center text-body text-subtle">Memuat produk...</p>
  } else if (error) {
    body = (
      <div className="flex flex-col items-center gap-3 p-12 text-center">
        <p role="alert" className="text-body text-danger">{error}</p>
        {onRetry ? (
          <Button variant="tertiary" size="small" onClick={onRetry}>
            Coba Lagi
          </Button>
        ) : null}
      </div>
    )
  } else if (products.length === 0) {
    body = (
      <div className="flex flex-col items-center gap-1 px-6 py-16 text-center">
        <div className="mb-3 flex size-20 items-center justify-center rounded-pill bg-primary-subtle text-primary">
          <LineIcon name="box" className="size-10" />
        </div>
        <p className="text-action font-semibold text-foreground">Belum ada produk</p>
        <p className="text-body text-muted">Buat produk untuk memulai transaksi.</p>
        {addButton ? <div className="mt-3">{addButton}</div> : null}
      </div>
    )
  } else if (filteredProducts.length === 0) {
    body = (
      <div className="flex flex-col items-center gap-1 px-6 py-16 text-center">
        <p className="text-action font-semibold text-foreground">Produk tidak ditemukan</p>
        <p className="text-body text-muted">Tidak ada produk yang cocok dengan "{searchQuery}".</p>
        <Button variant="link" size="small" className="mt-2" onClick={() => setSearchQuery("")}>
          Hapus pencarian
        </Button>
      </div>
    )
  } else {
    body = filteredProducts.map((product) => (
      <ProductTableRow
        key={product.id}
        product={product}
        canManage={canManage}
        onEdit={onEditProduct}
        onDelete={onDeleteProduct}
      />
    ))
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center gap-4">
        <label className="relative flex-1">
          <span className="sr-only">Cari produk</span>
          <LineIcon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau SKU"
            className="h-11 w-full rounded-control border border-border bg-background pr-3 pl-10 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"
          />
        </label>
        {addButton}
      </div>

      <div className="overflow-x-auto rounded-input border border-border bg-background">
        <div role="table" aria-label="Daftar produk" className="min-w-[760px]">
          <div
            role="row"
            className={cn(PRODUCT_TABLE_COLUMNS, "h-11 border-b border-border-subtle bg-surface px-4 text-body text-foreground")}
          >
            <span role="columnheader">Gambar</span>
            <span role="columnheader">Nama Produk</span>
            <span role="columnheader">Kategori</span>
            <span role="columnheader" className="text-right">Harga</span>
            <span role="columnheader">Variant</span>
            <span role="columnheader" className="text-right">Stok</span>
            <span role="columnheader" className="text-right">Tindakan</span>
          </div>
          {body}
        </div>
      </div>
    </div>
  )
}
