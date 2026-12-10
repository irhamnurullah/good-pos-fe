import { LineIcon } from "@/components/atoms/line-icon"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ProductStatus = "active" | "inactive"

export type ProductItemVariant = {
  id?: string
  name: string
  priceDelta: number
  isActive: boolean
}

export type ProductItem = {
  id: string
  name: string
  sku: string
  category: string
  categoryId?: string
  price: number
  stock: number
  lowStockThreshold?: number
  status: ProductStatus
  imageSrc?: string
  description?: string
  variants?: ProductItemVariant[]
}

/** Template kolom tabel produk (Figma ListItem 173:24920) — dipakai header & baris. */
export const PRODUCT_TABLE_COLUMNS =
  "grid grid-cols-[56px_minmax(160px,1fr)_minmax(96px,160px)_104px_96px_56px_88px] items-center gap-3"

export type ProductTableRowProps = {
  product: ProductItem
  /** Tampilkan tombol ubah/hapus (Pemilik/Supervisor). */
  canManage?: boolean
  onEdit?: (product: ProductItem) => void
  onDelete?: (product: ProductItem) => void
  className?: string
}

export function ProductTableRow({
  product,
  canManage = true,
  onEdit,
  onDelete,
  className,
}: ProductTableRowProps) {
  const variantCount = product.variants?.length ?? 0

  return (
    <div
      role="row"
      className={cn(
        PRODUCT_TABLE_COLUMNS,
        "min-h-[81px] border-b border-border-subtle bg-background px-4 py-3 last:border-b-0",
        className,
      )}
    >
      <div role="cell" className="size-14 overflow-hidden rounded-input border border-border-subtle bg-surface">
        {product.imageSrc ? (
          <img src={product.imageSrc} alt={product.name} className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center bg-primary-subtle text-caption font-bold text-primary">
            {product.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <div role="cell" className="flex min-w-0 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-body text-foreground">{product.name}</p>
          {product.status === "inactive" ? (
            <span className="shrink-0 rounded-pill bg-surface px-2 text-caption text-subtle">Nonaktif</span>
          ) : null}
        </div>
        <p className="truncate text-body text-subtle">{product.sku}</p>
      </div>

      <div role="cell" className="truncate text-body text-foreground">
        {product.category}
      </div>

      <div role="cell" className="text-right text-body text-foreground">
        {formatRupiah(product.price)}
      </div>

      <div role="cell" className="text-body text-foreground">
        {variantCount > 0 ? `${variantCount} Variant` : "-"}
      </div>

      <div role="cell" className="text-right text-body text-foreground">
        {product.stock}
      </div>

      <div role="cell" className="flex items-center justify-end gap-2">
        {canManage ? (
          <>
            <button
              type="button"
              onClick={() => onEdit?.(product)}
              aria-label={`Ubah ${product.name}`}
              className="flex size-9 items-center justify-center rounded-control text-subtle transition-colors hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/30 outline-none"
            >
              <LineIcon name="edit" className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(product)}
              aria-label={`Hapus ${product.name}`}
              className="flex size-9 items-center justify-center rounded-control text-subtle transition-colors hover:bg-danger-subtle hover:text-danger focus-visible:ring-2 focus-visible:ring-primary/30 outline-none"
            >
              <LineIcon name="trash" className="size-6" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  )
}
