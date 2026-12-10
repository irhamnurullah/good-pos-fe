import { Button } from "@/components/atoms/button"
import { Input } from "@/components/atoms/input"
import { LineIcon } from "@/components/atoms/line-icon"
import type { ProductItemVariant } from "@/components/molecules/product-table-row"
import { cn } from "@/lib/utils"

export type VariantEditorProps = {
  variants: ProductItemVariant[]
  onChange: (variants: ProductItemVariant[]) => void
  disabled?: boolean
  className?: string
}

/**
 * Editor varian produk: nama + tambahan harga + status aktif per baris.
 * Daftar yang dikirim ke server adalah daftar lengkap (baris yang dihapus ikut terhapus di server).
 */
export function VariantEditor({ variants, onChange, disabled = false, className }: VariantEditorProps) {
  const update = (index: number, patch: Partial<ProductItemVariant>) => {
    onChange(variants.map((v, i) => (i === index ? { ...v, ...patch } : v)))
  }

  const remove = (index: number) => {
    onChange(variants.filter((_, i) => i !== index))
  }

  const add = () => {
    onChange([...variants, { name: "", priceDelta: 0, isActive: true }])
  }

  return (
    <fieldset className={cn("flex flex-col gap-2", className)} disabled={disabled}>
      <legend className="mb-1 text-body font-medium text-foreground">Varian</legend>

      {variants.length === 0 ? (
        <p className="text-caption text-subtle">Belum ada varian. Produk dijual dengan harga dasar.</p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[1fr_128px_56px_36px] gap-2 text-caption text-subtle">
            <span>Nama varian</span>
            <span>Tambahan harga</span>
            <span>Aktif</span>
            <span className="sr-only">Hapus</span>
          </div>
          {variants.map((variant, index) => (
            <div
              key={variant.id ?? `baru-${index}`}
              className="grid grid-cols-[1fr_128px_56px_36px] items-center gap-2"
              data-testid="variant-row"
            >
              <Input
                fieldSize="small"
                value={variant.name}
                placeholder="mis. Es / Panas"
                aria-label={`Nama varian ${index + 1}`}
                onChange={(e) => update(index, { name: e.target.value })}
              />
              <Input
                fieldSize="small"
                type="number"
                inputMode="numeric"
                value={Number.isFinite(variant.priceDelta) ? variant.priceDelta : 0}
                aria-label={`Tambahan harga varian ${index + 1}`}
                onChange={(e) => update(index, { priceDelta: Number(e.target.value) })}
              />
              <label className="flex items-center justify-center">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={variant.isActive}
                  aria-label={`Varian ${index + 1} aktif`}
                  onChange={(e) => update(index, { isActive: e.target.checked })}
                />
              </label>
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`Hapus varian ${index + 1}`}
                className="flex size-9 items-center justify-center rounded-control text-subtle hover:bg-danger-subtle hover:text-danger outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <LineIcon name="trash" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Button type="button" variant="link" size="small" className="self-start" onClick={add}>
        <LineIcon name="plus" />
        Tambah Varian
      </Button>
    </fieldset>
  )
}
