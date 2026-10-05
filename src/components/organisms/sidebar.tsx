import { useState } from "react"
import { Avatar } from "@/components/atoms/avatar"
import { cn } from "@/lib/utils"

export type SidebarMenuItem = {
  id: string
  label: string
  iconSrc: string
}

const MENU_ITEMS: SidebarMenuItem[] = [
  { id: "dashboard", label: "Dashboard", iconSrc: "/assets/kasir/icon-dashboard.svg" },
  { id: "cashier", label: "Kasir", iconSrc: "/assets/kasir/icon-cashier.svg" },
  { id: "orders", label: "Pesanan", iconSrc: "/assets/kasir/icon-orders.svg" },
  { id: "products", label: "Produk", iconSrc: "/assets/kasir/tabler-list.svg" },
  { id: "inventory", label: "Inventori", iconSrc: "/assets/kasir/icon-inventory.svg" },
  { id: "transactions", label: "Transaksi", iconSrc: "/assets/kasir/icon-receipt.svg" },
  { id: "reports", label: "Laporan", iconSrc: "/assets/kasir/icon-report.svg" },
]

export type SidebarProps = {
  activeId?: string
  onSelectMenu?: (id: string) => void
  collapsed?: boolean
  onToggleCollapse?: () => void
  onLogout?: () => void
  className?: string
}

export function Sidebar({
  activeId = "cashier",
  onSelectMenu,
  collapsed = false,
  onToggleCollapse,
  onLogout,
  className,
}: SidebarProps) {
  const [internalActive, setInternalActive] = useState(activeId)

  const handleSelect = (id: string) => {
    setInternalActive(id)
    onSelectMenu?.(id)
  }

  return (
    <aside
      className={cn(
        "relative flex h-full shrink-0 flex-col border-r border-border bg-background transition-all duration-200",
        collapsed ? "w-20" : "w-60",
        className,
      )}
    >
      <div className="relative flex h-[68px] items-center border-b border-border-subtle p-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <Avatar shape="rounded" size="medium" variant="brand">
            KO
          </Avatar>
          {!collapsed && (
            <div className="flex flex-col overflow-hidden text-left leading-tight">
              <span className="truncate text-body font-semibold text-foreground">
                Kopi Rembulan
              </span>
              <span className="truncate text-caption text-subtle">Supervisor</span>
            </div>
          )}
        </div>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
            className="absolute -right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background shadow-xs transition-colors hover:bg-surface outline-none"
          >
            <img
              src={
                collapsed
                  ? "/assets/kasir/chevron-right.svg"
                  : "/assets/kasir/chevron-left.svg"
              }
              alt=""
              className="size-4"
              aria-hidden
            />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {MENU_ITEMS.map((item) => {
          const isActive = (onSelectMenu ? activeId : internalActive) === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={cn(
                "group relative flex h-11 w-full items-center gap-3 rounded-control px-3 py-2 text-left text-body transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                isActive
                  ? "bg-primary-subtle font-semibold text-primary"
                  : "font-normal text-foreground hover:bg-surface",
                collapsed && "justify-center px-0",
              )}
            >
              {isActive && !collapsed && (
                <span className="absolute -left-3 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
              )}
              <img
                src={item.iconSrc}
                alt=""
                className={cn(
                  "size-5 shrink-0 transition-opacity",
                  isActive ? "opacity-100" : "opacity-75 group-hover:opacity-100",
                )}
                aria-hidden
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-border-subtle p-3">
        <button
          type="button"
          onClick={onLogout}
          aria-label="Kunci kasir"
          className={cn(
            "flex h-11 w-full items-center gap-3 rounded-control px-3 py-2 text-left text-body font-normal text-foreground transition-colors hover:bg-surface outline-none",
            collapsed && "justify-center px-0",
          )}
        >
          <svg
            className="size-5 shrink-0 text-subtle"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          {!collapsed && <span>Kunci Kasir</span>}
        </button>
      </div>
    </aside>
  )
}
