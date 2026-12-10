import { useCallback, useEffect, useState } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import { Avatar } from "@/components/atoms/avatar"
import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { ActionIcon } from "@/components/atoms/action-icon"
import { UserFormModal } from "@/components/molecules/user-form-modal"
import {
  createUserApi,
  getUsersApi,
  updateUserApi,
  type ApiUser,
  type CreateUserInput,
  type UpdateUserInput,
} from "@/lib/api/users"
import { formatDateTime } from "@/lib/format"
import { canAccessMenu, isOwner, ROLE_CASHIER, ROLE_OWNER, ROLE_SUPERVISOR, type MenuId } from "@/lib/permissions"
import { getInitials, useOptionalAuth } from "@/contexts/auth-context"

type BadgeVariant = "info" | "positive" | "neutral"

const ROLE_BADGE: Record<string, BadgeVariant> = {
  [ROLE_OWNER]: "info",
  [ROLE_SUPERVISOR]: "positive",
  [ROLE_CASHIER]: "neutral",
}

const MENU_LABELS: { id: MenuId; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "cashier", label: "Kasir" },
  { id: "orders", label: "Pesanan" },
  { id: "products", label: "Produk" },
  { id: "inventory", label: "Inventori" },
  { id: "transactions", label: "Transaksi" },
  { id: "reports", label: "Laporan" },
  { id: "users", label: "Pengguna" },
  { id: "profile", label: "Profil" },
]

const ROLE_DESCRIPTIONS: { role: string; description: string }[] = [
  { role: ROLE_OWNER, description: "Akses penuh termasuk laporan, profil usaha, dan pengelolaan akun." },
  { role: ROLE_SUPERVISOR, description: "Kelola produk, inventori, dan laporan. Tidak bisa mengubah akun." },
  { role: ROLE_CASHIER, description: "Fokus transaksi: kasir, pesanan tersimpan, inventori, dan riwayat." },
]

const cardClass = "rounded-control border border-border-subtle bg-background"

export function PenggunaPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const auth = useOptionalAuth()
  const role = userRole ?? auth?.user?.role
  const canManage = isOwner(role)
  // ID terenkripsi memakai IV acak → cocokkan akun sendiri lewat email.
  const myEmail = auth?.user?.email?.toLowerCase()

  const [users, setUsers] = useState<ApiUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ApiUser | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      setUsers(await getUsersApi())
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengguna")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const isSelf = (u: ApiUser) => Boolean(myEmail) && u.email.toLowerCase() === myEmail

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (u: ApiUser) => {
    setEditing(u)
    setModalOpen(true)
  }

  const handleCreate = async (data: CreateUserInput) => {
    const created = await createUserApi(data)
    setUsers((prev) => [...prev, created])
  }

  const handleUpdate = async (id: string, data: UpdateUserInput) => {
    const updated = await updateUserApi(id, data)
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updated } : u)))
  }

  return (
    <PageLayout
      title="Pengguna & Hak Akses"
      activeMenu="users"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-body text-subtle">
          {users.length} akun terdaftar. Setiap orang masuk dengan PIN masing-masing sehingga aktivitas kasir
          tetap dapat ditelusuri.
        </p>
        {canManage ? (
          <Button onClick={openCreate}>
            <ActionIcon name="plus" />
            Tambah Pengguna
          </Button>
        ) : null}
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-input border border-danger bg-danger-subtle px-4 py-3 text-body text-danger-foreground"
        >
          <span>{error}</span>
          <Button variant="tertiary" size="xsmall" onClick={load}>
            Coba lagi
          </Button>
        </div>
      ) : null}

      <section aria-label="Daftar pengguna" className={cardClass}>
        {isLoading && users.length === 0 ? (
          <p className="p-5 text-body text-subtle">Memuat pengguna…</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {users.map((u) => {
              const self = isSelf(u)
              return (
                <li key={u.id} className="flex flex-wrap items-center gap-4 px-4 py-4">
                  <Avatar className="size-11 text-body">{getInitials(u.name)}</Avatar>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center gap-2 text-action font-semibold text-foreground">
                      <span className="truncate">{u.name}</span>
                      {self ? <span className="text-caption font-medium text-primary">(Anda)</span> : null}
                    </span>
                    <span className="text-caption text-subtle">
                      {u.last_active_at
                        ? `Terakhir aktif ${formatDateTime(u.last_active_at)}`
                        : `Dibuat ${formatDateTime(u.created_at)}`}
                    </span>
                  </div>
                  <span className="text-body text-subtle" aria-label="PIN tersembunyi">
                    PIN <span className="tracking-widest text-foreground">••••</span>
                  </span>
                  <Badge size="small" variant={ROLE_BADGE[u.role] ?? "neutral"}>
                    {u.role}
                  </Badge>
                  <Badge size="small" variant={u.is_active ? "positive" : "danger"}>
                    {u.is_active ? "Aktif" : "Nonaktif"}
                  </Badge>
                  {canManage ? (
                    <Button
                      variant="link-neutral"
                      iconOnly
                      size="small"
                      aria-label={`Ubah ${u.name}`}
                      onClick={() => openEdit(u)}
                      className="text-subtle"
                    >
                      <ActionIcon name="edit" />
                    </Button>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="role-access" className={`${cardClass} flex flex-col gap-4 p-5`}>
        <h2 id="role-access" className="flex items-center gap-2 text-action font-semibold text-foreground">
          <ActionIcon name="shield" className="text-subtle" />
          Hak akses per peran
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ROLE_DESCRIPTIONS.map(({ role: r, description }) => (
            <div key={r} className="flex flex-col gap-3 rounded-control border border-border-subtle p-4">
              <Badge size="small" variant={ROLE_BADGE[r]} className="self-start">
                {r}
              </Badge>
              <p className="text-body text-subtle">{description}</p>
              <ul aria-label={`Menu ${r}`} className="flex flex-col gap-1">
                {MENU_LABELS.filter((m) => canAccessMenu(r, m.id)).map((m) => (
                  <li key={m.id} className="flex items-center gap-2 text-body text-foreground">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                    {m.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {canManage ? (
        <UserFormModal
          isOpen={modalOpen}
          user={editing}
          isSelf={editing ? isSelf(editing) : false}
          onClose={() => setModalOpen(false)}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      ) : null}
    </PageLayout>
  )
}
