import type { IconName } from "@/components/atoms/icon"
import { Icon } from "@/components/atoms/icon"
import { cn } from "@/lib/utils"

type NavItemProps = {
  icon: IconName
  label: string
  active?: boolean
  collapsed?: boolean
  onClick?: () => void
}

export function NavItem({ icon, label, active = false, collapsed = false, onClick }: NavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex rounded-input text-body transition-colors",
        collapsed ? "h-[58px] w-[86px] flex-col items-center justify-center gap-1" : "h-11 w-full items-center gap-2 px-3",
        active ? "bg-primary-subtle font-semibold text-primary" : "text-foreground hover:bg-surface",
      )}
    >
      <Icon name={icon} className={cn("size-6", active ? "text-primary" : "text-subtle")} />
      <span className={cn(collapsed && "text-caption")}>{label}</span>
    </button>
  )
}
