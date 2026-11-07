import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { getTenantProfileApi, type ApiTenantProfile } from "@/lib/api/tenant"
import { DEFAULT_PRICING, type PricingSettings } from "@/lib/order-calc"

export interface TenantContextValue {
  tenant: ApiTenantProfile | null
  pricing: PricingSettings
  isLoading: boolean
  refreshTenant: () => Promise<void>
  setTenant: (tenant: ApiTenantProfile) => void
}

const TenantContext = createContext<TenantContextValue | null>(null)

export function pricingFromTenant(tenant: ApiTenantProfile | null | undefined): PricingSettings {
  if (!tenant) return DEFAULT_PRICING
  return {
    taxPercent: tenant.tax_percent,
    serviceChargePercent: tenant.service_charge_percent,
    serviceDineInOnly: tenant.service_dine_in_only,
    roundingUnit: tenant.rounding_unit,
  }
}

export interface TenantProviderProps {
  children: ReactNode
  /** Muat profil usaha hanya bila sesi aktif & PIN terverifikasi. */
  enabled: boolean
  initialTenant?: ApiTenantProfile | null
}

export function TenantProvider({ children, enabled, initialTenant = null }: TenantProviderProps) {
  const [tenant, setTenant] = useState<ApiTenantProfile | null>(initialTenant)
  const [isLoading, setIsLoading] = useState(false)

  const refreshTenant = useCallback(async () => {
    setIsLoading(true)
    try {
      setTenant(await getTenantProfileApi())
    } catch (err) {
      console.error("Gagal memuat profil usaha:", err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (enabled) refreshTenant()
  }, [enabled, refreshTenant])

  return (
    <TenantContext.Provider
      value={{ tenant, pricing: pricingFromTenant(tenant), isLoading, refreshTenant, setTenant }}
    >
      {children}
    </TenantContext.Provider>
  )
}

const FALLBACK: TenantContextValue = {
  tenant: null,
  pricing: DEFAULT_PRICING,
  isLoading: false,
  refreshTenant: async () => {},
  setTenant: () => {},
}

/** Aman dipakai tanpa provider (mis. di unit test): mengembalikan default. */
export function useTenant(): TenantContextValue {
  return useContext(TenantContext) ?? FALLBACK
}
