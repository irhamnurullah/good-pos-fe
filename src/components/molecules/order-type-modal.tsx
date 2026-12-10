import { useEffect, useState } from "react"
import { Button } from "@/components/atoms/button"
import { FormModal } from "@/components/molecules/form-modal"
import type { DiningOption } from "@/components/molecules/order-dining-option"
import { cn } from "@/lib/utils"

/** Label tampilan Figma untuk setiap tipe order. */
const DINING_OPTION_LABEL: Record<DiningOption, string> = {
  "Dine In": "Dine In",
  "Take Away": "Takeaway",
  Delivery: "Delivery",
}

const OPTIONS: DiningOption[] = ["Dine In", "Take Away", "Delivery"]

export type OrderTypeModalProps = {
  isOpen: boolean
  initialOption?: DiningOption
  /** Catatan tipe order (mis. "Meja 2" atau platform delivery "Shopee Food"). */
  initialNote?: string
  onSave: (option: DiningOption, note: string) => void
  onClose: () => void
  className?: string
}

/** Modal "Tipe Order" (Figma: Change order type). */
export function OrderTypeModal({
  isOpen,
  initialOption = "Dine In",
  initialNote = "",
  onSave,
  onClose,
  className,
}: OrderTypeModalProps) {
  const [option, setOption] = useState<DiningOption>(initialOption)
  const [note, setNote] = useState(initialNote)

  useEffect(() => {
    if (isOpen) {
      setOption(initialOption)
      setNote(initialNote)
    }
  }, [isOpen, initialOption, initialNote])

  return (
    <FormModal
      isOpen={isOpen}
      title="Tipe Order"
      closeLabel="Tutup modal tipe order"
      onClose={onClose}
      className={className}
      footer={
        <Button
          variant="primary"
          size="default"
          className="w-full"
          onClick={() => onSave(option, note.trim())}
        >
          Simpan
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div role="radiogroup" aria-label="Tipe order" className="flex flex-wrap gap-2">
          {OPTIONS.map((opt) => {
            const active = option === opt
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setOption(opt)}
                className={cn(
                  "h-11 rounded-control border px-4 text-body transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                  active
                    ? "border-primary bg-primary-subtle font-semibold text-primary"
                    : "border-border bg-background text-foreground hover:bg-surface",
                )}
              >
                {DINING_OPTION_LABEL[opt]}
              </button>
            )
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="order-type-note" className="text-body font-medium text-foreground">
            Catatan
          </label>
          <textarea
            id="order-type-note"
            rows={3}
            value={note}
            maxLength={100}
            onChange={(e) => setNote(e.target.value)}
            placeholder={option === "Delivery" ? "Contoh: Shopee Food" : "Contoh: Meja 2"}
            className="w-full resize-none rounded-control border border-border bg-background p-3 text-body text-foreground outline-none placeholder:text-muted focus:border-primary"
          />
        </div>
      </div>
    </FormModal>
  )
}
