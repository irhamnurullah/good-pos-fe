import { useState, type ReactNode } from "react"
import { Header } from "@/components/organisms/header"
import { Sidebar } from "@/components/organisms/sidebar"
import { cn } from "@/lib/utils"

export type KasirLayoutProps = {
  headerTitle?: string
  activeMenu?: string
  onSelectMenu?: (id: string) => void
  children: ReactNode
  /** Panel kanan (keranjang/detail). Opsional untuk halaman tanpa panel. */
  orderPanel?: ReactNode
  userName?: string
  userRole?: string
  userInitials?: string
  onLogout?: () => void
  className?: string
}

export function KasirLayout({
  headerTitle = "Kasir",
  activeMenu = "cashier",
  onSelectMenu,
  children,
  orderPanel,
  userName,
  userRole,
  userInitials,
  onLogout,
  className,
}: KasirLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div
      className={cn(
        "flex h-screen w-screen overflow-hidden bg-surface-alt font-sans text-foreground",
        className,
      )}
    >
      <Sidebar
        activeId={activeMenu}
        collapsed={sidebarCollapsed}
        onSelectMenu={onSelectMenu}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onLogout={onLogout}
      />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          title={headerTitle}
          userName={userName}
          userRole={userRole}
          userInitials={userInitials}
          onLogout={onLogout}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        />

        <div className="flex h-[calc(100vh-68px)] min-h-0 w-full overflow-hidden">
          <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
            {children}
          </main>
          {orderPanel}
        </div>
      </div>
    </div>
  )
}
