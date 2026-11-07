import type { ReactNode } from "react"
import { KasirLayout } from "@/components/templates/kasir-layout"
import { cn } from "@/lib/utils"

export type PageLayoutProps = {
  title: string
  activeMenu: string
  onSelectMenu?: (id: string) => void
  userName?: string
  userRole?: string
  onLogout?: () => void
  /** Panel kanan opsional (mis. detail pesanan). */
  sidePanel?: ReactNode
  /** Batasi lebar konten (Figma Inventori/Profil memakai kolom tengah ±976px). */
  contentWidth?: "full" | "narrow"
  children: ReactNode
  className?: string
}

/**
 * Template halaman umum: sidebar + header + area konten yang dapat di-scroll.
 * Dipakai oleh Dashboard, Transaksi, Inventori, Laporan, Pengguna, Profil.
 */
export function PageLayout({
  title,
  activeMenu,
  onSelectMenu,
  userName,
  userRole,
  onLogout,
  sidePanel,
  contentWidth = "full",
  children,
  className,
}: PageLayoutProps) {
  return (
    <KasirLayout
      headerTitle={title}
      activeMenu={activeMenu}
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
      orderPanel={sidePanel}
    >
      <div className="h-full overflow-y-auto">
        <div
          className={cn(
            "flex w-full flex-col gap-4 p-6",
            contentWidth === "narrow" && "mx-auto max-w-[976px]",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </KasirLayout>
  )
}
