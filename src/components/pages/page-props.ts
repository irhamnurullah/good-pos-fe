/** Props standar untuk halaman yang dirender App setelah PIN terverifikasi. */
export type AppPageProps = {
  onSelectMenu: (menuId: string) => void
  userName?: string
  userRole?: string
  onLogout?: () => void
}
