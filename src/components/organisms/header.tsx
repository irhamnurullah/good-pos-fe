import { Avatar } from "@/components/atoms/avatar"
import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { cn } from "@/lib/utils"

export type HeaderProps = {
  title?: string
  syncStatus?: string
  userName?: string
  userRole?: string
  userInitials?: string
  onToggleSidebar?: () => void
  onLogout?: () => void
  className?: string
}

export function Header({
  title = "Kasir",
  syncStatus = "Tersinkron · 18.05",
  userName = "Ayu Lestari",
  userRole = "Supervisor",
  userInitials,
  onToggleSidebar,
  onLogout,
  className,
}: HeaderProps) {
  const computedInitials =
    userInitials ||
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join("") ||
    "AL"
  return (
    <header
      className={cn(
        "flex h-[68px] shrink-0 items-center justify-between border-b border-border bg-background/90 px-6 backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle menu sidebar"
            className="flex size-9 items-center justify-center rounded-control border border-border text-foreground hover:bg-surface md:hidden"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </button>
        )}
        <h1 className="text-title font-semibold text-foreground">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="positive" className="h-9 gap-2 rounded-control px-3 py-2">
          <img
            src="/assets/kasir/wifi.svg"
            alt=""
            className="size-4 shrink-0"
            aria-hidden
          />
          <span className="text-caption font-medium text-positive-foreground">
            {syncStatus}
          </span>
        </Badge>

        <button
          type="button"
          aria-label="Notifikasi"
          className="flex size-9 items-center justify-center rounded-control bg-surface text-foreground transition-colors hover:bg-border-subtle outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <img
            src="/assets/kasir/notifications.svg"
            alt=""
            className="size-5 shrink-0"
            aria-hidden
          />
        </button>

        <div className="flex items-center gap-3 border-l border-border-subtle pl-3">
          <Avatar shape="circle" size="small" variant="brand">
            {computedInitials}
          </Avatar>
          <div className="flex flex-col text-left leading-tight">
            <span className="text-body font-semibold text-foreground">{userName}</span>
            <span className="text-caption text-subtle">{userRole}</span>
          </div>

          {onLogout && (
            <Button
              type="button"
              variant="tertiary"
              size="small"
              onClick={onLogout}
              aria-label="Keluar sesi"
              className="ml-1 text-caption text-subtle hover:bg-danger/10 hover:text-danger"
            >
              Keluar
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
