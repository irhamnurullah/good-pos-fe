import { useState, type ReactNode } from "react"
import { Header } from "@/components/organisms/header"
import { Sidebar } from "@/components/organisms/sidebar"

type AppShellProps = {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-svh bg-surface font-sans text-foreground">
      <Sidebar collapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onToggleSidebar={() => setCollapsed((value) => !value)} />
        <main className="flex-1 p-4">{children}</main>
      </div>
    </div>
  )
}
