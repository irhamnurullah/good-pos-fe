import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { FormModal } from "@/components/molecules/form-modal"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/utils"

export type VariantOption = {
  id: string
  name: string
  priceDelta: number
}

export type VariantPickerModalProps = {
  isOpen: boolean
  productName: string
  basePrice: number
  variants: VariantOption[]
  onSelect: (variant: VariantOption) => void
  onClose: () => void
  className?: string
}

/** Pemilih varian produk sebelum masuk keranjang (nama varian + tambahan harga). */
export function VariantPickerModal({
  isOpen,
  productName,
  basePrice,
  variants,
  onSelect,
  onClose,
  className,
}: VariantPickerModalProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (isOpen) setSelectedIndex(0)
  }, [isOpen])

  const selected = variants[selectedIndex]

  return (
    <FormModal
      isOpen={isOpen}
      title="Pilih Varian"
      closeLabel="Tutup pilihan varian"
      onClose={onClose}
      className={className}
      footer={
        <Button
          variant="primary"
          size="default"
          className="w-full"
          disabled={!selected}
          onClick={() => selected && onSelect(selected)}
        >
          Tambah ke Pesanan
          {selected ? ` · ${formatRupiah(basePrice + selected.priceDelta)}` : ""}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-body font-medium text-foreground">{productName}</p>
        <div role="radiogroup" aria-label={`Varian ${productName}`} className="flex flex-col gap-2">
          {variants.map((variant, index) => {
            const active = index === selectedIndex
            return (
              <button
                key={`${variant.id}-${index}`}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "flex h-12 w-full items-center justify-between rounded-control border px-3 text-left text-body transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                  active
                    ? "border-primary bg-primary-subtle font-semibold text-primary"
                    : "border-border bg-background text-foreground hover:bg-surface",
                )}
              >
                <span>{variant.name}</span>
                <span className={cn("text-body", active ? "text-primary" : "text-subtle")}>
                  {variant.priceDelta < 0
                    ? formatRupiah(variant.priceDelta)
                    : `+${formatRupiah(variant.priceDelta)}`}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </FormModal>
  )
}
