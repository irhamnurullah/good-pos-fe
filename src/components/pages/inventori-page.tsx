import { useCallback, useEffect, useRef, useState } from "react"
import { PageLayout } from "@/components/templates/page-layout"
import type { AppPageProps } from "@/components/pages/page-props"
import { InventoryList, type InventorySummary } from "@/components/organisms/inventory-list"
import type { InventoryItem, MovementState } from "@/components/molecules/inventory-row"
import { StockAdjustModal, type StockAdjustValues } from "@/components/molecules/stock-adjust-modal"
import {
  adjustStockApi,
  getInventoryApi,
  getStockMovementsApi,
  setLowStockThresholdApi,
} from "@/lib/api"
import { mapInventoryItems, mapStockMovement } from "@/components/pages/inventori-mappers"
import { canManageCatalog } from "@/lib/permissions"
import { cn } from "@/lib/utils"

const EMPTY_SUMMARY: InventorySummary = { total: 0, lowCount: 0, outCount: 0, categories: [] }

function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback
}

export function InventoriPage({ onSelectMenu, userName, userRole, onLogout }: AppPageProps) {
  const canManage = canManageCatalog(userRole)
  const [items, setItems] = useState<InventoryItem[]>([])
  const [summary, setSummary] = useState<InventorySummary>(EMPTY_SUMMARY)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [movements, setMovements] = useState<Record<string, MovementState>>({})
  const [adjusting, setAdjusting] = useState<InventoryItem | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const notify = (text: string) => {
    setNotice(text)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setNotice(null), 3500)
  }

  const loadInventory = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true)
    setError(null)
    try {
      const res = await getInventoryApi()
      setItems(mapInventoryItems(res?.items ?? []))
      setSummary({
        total: res?.summary?.total ?? 0,
        lowCount: res?.summary?.low_count ?? 0,
        outCount: res?.summary?.out_count ?? 0,
        categories: (res?.summary?.categories ?? []).map((c) => ({ name: c.name, count: c.count })),
      })
    } catch (err) {
      setError(errorMessage(err, "Gagal memuat inventori."))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadInventory()
  }, [loadInventory])

  const loadMovements = useCallback(async (item: InventoryItem) => {
    setMovements((prev) => ({
      ...prev,
      [item.rowKey]: { isLoading: true, items: prev[item.rowKey]?.items ?? [] },
    }))
    try {
      const data = await getStockMovementsApi(item.id)
      setMovements((prev) => ({
        ...prev,
        [item.rowKey]: { isLoading: false, items: (data ?? []).map(mapStockMovement) },
      }))
    } catch (err) {
      setMovements((prev) => ({
        ...prev,
        [item.rowKey]: { isLoading: false, error: errorMessage(err, "Gagal memuat riwayat."), items: [] },
      }))
    }
  }, [])

  // Error dilempar ulang agar modal menampilkan pesan dan tetap terbuka.
  const handleAdjust = async (values: StockAdjustValues) => {
    if (!adjusting) return
    const item = adjusting
    if (values.stock) {
      await adjustStockApi(item.id, values.stock)
    }
    if (values.lowStockThreshold !== null && canManage) {
      await setLowStockThresholdApi(item.id, values.lowStockThreshold)
    }
    notify(`Stok "${item.name}" berhasil diperbarui.`)
    await loadInventory(true)
    if (movements[item.rowKey]) void loadMovements(item)
  }

  return (
    <PageLayout
      title="Inventori"
      activeMenu="inventory"
      onSelectMenu={onSelectMenu}
      userName={userName}
      userRole={userRole}
      onLogout={onLogout}
      contentWidth="narrow"
    >
      {notice ? (
        <div
          role="status"
          className={cn("rounded-control border border-positive bg-positive-subtle px-4 py-3 text-body text-positive-foreground")}
        >
          {notice}
        </div>
      ) : null}

      <InventoryList
        items={items}
        summary={summary}
        isLoading={isLoading}
        error={error}
        onRetry={() => void loadInventory()}
        movements={movements}
        onExpand={(item) => void loadMovements(item)}
        onAdjust={setAdjusting}
      />

      <StockAdjustModal
        isOpen={adjusting !== null}
        item={adjusting}
        canEditThreshold={canManage}
        onClose={() => setAdjusting(null)}
        onSubmit={handleAdjust}
      />
    </PageLayout>
  )
}
