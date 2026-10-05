import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type ProductStatus = "active" | "inactive"

export type ProductItem = {
  id: string
  name: string
  sku: string
  category: string
  price: number
  stock: number
  status: ProductStatus
  imageSrc?: string
}

export type ProductTableRowProps = {
  product: ProductItem
  isZebra?: boolean
  onEdit?: (product: ProductItem) => void
  onDelete?: (product: ProductItem) => void
  onToggleStatus?: (product: ProductItem) => void
  className?: string
}

export function ProductTableRow({
  product,
  isZebra = false,
  onEdit,
  onDelete,
  onToggleStatus,
  className,
}: ProductTableRowProps) {
  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(product.price)

  const isLowStock = product.stock <= 5

  return (
    <tr
      className={cn(
        "h-[81px] border-b border-border-subtle transition-colors hover:bg-primary-subtle/20",
        isZebra ? "bg-surface-alt/60" : "bg-background",
        className,
      )}
    >
      {/* Kolom 1: Info Produk & SKU */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-input border border-border-subtle bg-surface">
            {product.imageSrc ? (
              <img
                src={product.imageSrc}
                alt={product.name}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-primary-subtle text-caption font-bold text-primary">
                {product.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-body font-semibold text-foreground">
              {product.name}
            </p>
            <p className="text-caption text-subtle">{product.sku}</p>
          </div>
        </div>
      </td>

      {/* Kolom 2: Kategori */}
      <td className="px-4 py-3 whitespace-nowrap">
        <span className="inline-flex rounded-pill border border-border-subtle bg-surface px-2.5 py-0.5 text-caption font-medium text-foreground">
          {product.category}
        </span>
      </td>

      {/* Kolom 3: Harga Jual */}
      <td className="px-4 py-3 whitespace-nowrap">
        <span className="text-body font-semibold text-foreground">
          {formattedPrice}
        </span>
      </td>

      {/* Kolom 4: Stok */}
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex flex-col">
          <span className="text-body font-medium text-foreground">
            {product.stock} porsi
          </span>
          <span
            className={cn(
              "text-[11px] font-medium",
              isLowStock ? "text-danger" : "text-positive-foreground",
            )}
          >
            {isLowStock ? "Stok Menipis" : "Tersedia"}
          </span>
        </div>
      </td>

      {/* Kolom 5: Status */}
      <td className="px-4 py-3 whitespace-nowrap">
        <button
          type="button"
          onClick={() => onToggleStatus?.(product)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-caption font-semibold transition-opacity hover:opacity-80",
            product.status === "active"
              ? "bg-positive-subtle text-positive-foreground"
              : "bg-surface text-subtle",
          )}
          title="Klik untuk mengubah status produk"
        >
          <span
            className={cn(
              "size-1.5 rounded-pill",
              product.status === "active" ? "bg-positive" : "bg-muted",
            )}
          />
          {product.status === "active" ? "Aktif" : "Nonaktif"}
        </button>
      </td>

      {/* Kolom 6: Aksi */}
      <td className="px-4 py-3 text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="small"
            onClick={() => onEdit?.(product)}
          >
            Ubah
          </Button>
          <Button
            type="button"
            variant="tertiary"
            size="small"
            className="text-danger hover:bg-danger/10"
            onClick={() => onDelete?.(product)}
          >
            Hapus
          </Button>
        </div>
      </td>
    </tr>
  )
}
