import { useState } from "react"
import { cn } from "@/lib/utils"

export type DiningOption = "Dine In" | "Take Away"

export type OrderDiningOptionProps = {
  diningOption?: DiningOption
  customerName?: string
  onDiningOptionChange?: (option: DiningOption) => void
  onCustomerChange?: (name: string) => void
  className?: string
}

export function OrderDiningOption({
  diningOption = "Dine In",
  customerName = "",
  onDiningOptionChange,
  onCustomerChange,
  className,
}: OrderDiningOptionProps) {
  const [isEditingCustomer, setIsEditingCustomer] = useState(false)
  const [tempCustomer, setTempCustomer] = useState(customerName)

  const toggleOption = () => {
    const next = diningOption === "Dine In" ? "Take Away" : "Dine In"
    onDiningOptionChange?.(next)
  }

  const handleSaveCustomer = () => {
    onCustomerChange?.(tempCustomer)
    setIsEditingCustomer(false)
  }

  return (
    <div className={cn("flex w-full flex-col bg-background", className)}>
      <button
        type="button"
        onClick={toggleOption}
        className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-surface outline-none focus-visible:bg-surface"
      >
        <span className="text-body font-semibold text-foreground">{diningOption}</span>
        <img
          src="/assets/kasir/chevron-right.svg"
          alt=""
          className="size-5 shrink-0"
          aria-hidden
        />
      </button>

      <div className="mx-4 border-t border-border-subtle" />

      <div className="flex items-center gap-2 px-4 py-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-primary">
          <img
            src="/assets/kasir/mage-user-fill.svg"
            alt=""
            className="size-5"
            aria-hidden
          />
        </div>
        {isEditingCustomer ? (
          <div className="flex flex-1 items-center gap-2">
            <input
              type="text"
              value={tempCustomer}
              onChange={(e) => setTempCustomer(e.target.value)}
              placeholder="Nama customer"
              className="h-8 flex-1 rounded-input border border-border px-2 text-body text-foreground outline-none focus:border-primary"
              autoFocus
            />
            <button
              type="button"
              onClick={handleSaveCustomer}
              className="rounded-input bg-primary px-2 py-1 text-caption font-semibold text-primary-foreground"
            >
              OK
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingCustomer(true)}
            className="text-left text-body text-muted hover:text-foreground outline-none"
          >
            {customerName ? customerName : "Tambah customer"}
          </button>
        )}
      </div>
    </div>
  )
}
