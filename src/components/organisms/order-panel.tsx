import { useState } from "react"
import { Badge } from "@/components/atoms/badge"
import { OrderDiningOption, type DiningOption } from "@/components/molecules/order-dining-option"
import { OrderEmptyState } from "@/components/molecules/order-empty-state"
import { OrderItemRow, type OrderItem } from "@/components/molecules/order-item-row"
import { OrderSummaryFooter } from "@/components/molecules/order-summary-footer"
import { cn } from "@/lib/utils"

export type OrderPanelProps = {
  items: OrderItem[]
  diningOption?: DiningOption
  customerName?: string
  onDiningOptionChange?: (val: DiningOption) => void
  onCustomerChange?: (val: string) => void
  onIncreaseItem: (id: string) => void
  onDecreaseItem: (id: string) => void
  onEditItem?: (item: OrderItem) => void
  onSaveOrder?: () => void
  onPayOrder?: () => void
  className?: string
}

export function OrderPanel({
  items,
  diningOption: controlledDiningOption,
  customerName: controlledCustomerName,
  onDiningOptionChange,
  onCustomerChange,
  onIncreaseItem,
  onDecreaseItem,
  onEditItem,
  onSaveOrder,
  onPayOrder,
  className,
}: OrderPanelProps) {
  const [internalDiningOption, setInternalDiningOption] = useState<DiningOption>("Dine In")
  const [internalCustomerName, setInternalCustomerName] = useState("")

  const diningOption = controlledDiningOption ?? internalDiningOption
  const customerName = controlledCustomerName ?? internalCustomerName

  const handleDiningOptionChange = (option: DiningOption) => {
    if (onDiningOptionChange) {
      onDiningOptionChange(option)
    } else {
      setInternalDiningOption(option)
    }
  }

  const handleCustomerChange = (name: string) => {
    if (onCustomerChange) {
      onCustomerChange(name)
    } else {
      setInternalCustomerName(name)
    }
  }

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => {
    const itemTotal = item.discountPercent
      ? item.price * (1 - item.discountPercent / 100) * item.quantity
      : item.price * item.quantity
    return sum + itemTotal
  }, 0)

  return (
    <aside
      className={cn(
        "flex h-full w-[388px] shrink-0 flex-col border-l border-border bg-surface",
        className,
      )}
    >
      <div className="flex flex-col border-b border-border-subtle bg-background">
        <div className="p-4">
          <h2 className="text-title font-semibold text-foreground">Pesanan</h2>
        </div>

        <OrderDiningOption
          diningOption={diningOption}
          customerName={customerName}
          onDiningOptionChange={handleDiningOptionChange}
          onCustomerChange={handleCustomerChange}
        />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden bg-background">
        <div className="flex items-center gap-2 border-b border-border-subtle p-4">
          <span className="text-action font-semibold text-foreground">Produk</span>
          <Badge variant="brand" size="small">
            {totalQuantity}
          </Badge>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <OrderEmptyState />
          ) : (
            <div className="flex flex-col">
              {items.map((item) => (
                <OrderItemRow
                  key={item.id}
                  item={item}
                  onIncrease={onIncreaseItem}
                  onDecrease={onDecreaseItem}
                  onEdit={onEditItem}
                />
              ))}
            </div>
          )}
        </div>

        <OrderSummaryFooter
          total={totalPrice}
          onSave={onSaveOrder}
          onPay={onPayOrder}
        />
      </div>
    </aside>
  )
}
