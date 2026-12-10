import { render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TenantProvider, pricingFromTenant, useTenant } from "./tenant-context"
import * as tenantApi from "@/lib/api/tenant"

function Probe() {
  const { tenant, pricing } = useTenant()
  return (
    <div>
      <span>{tenant?.name ?? "kosong"}</span>
      <span>pajak {pricing.taxPercent}</span>
    </div>
  )
}

const tenant = {
  id: "x",
  name: "Kopi Rembulan",
  initials: "KO",
  tax_percent: 10,
  service_charge_percent: 0,
  service_dine_in_only: true,
  rounding_unit: 0,
}

describe("TenantProvider", () => {
  beforeEach(() => vi.restoreAllMocks())

  it("tanpa provider memakai default", () => {
    render(<Probe />)
    expect(screen.getByText("kosong")).toBeInTheDocument()
    expect(screen.getByText("pajak 11")).toBeInTheDocument()
  })

  it("memuat profil usaha bila enabled", async () => {
    vi.spyOn(tenantApi, "getTenantProfileApi").mockResolvedValue(tenant)
    render(
      <TenantProvider enabled>
        <Probe />
      </TenantProvider>,
    )
    await waitFor(() => expect(screen.getByText("Kopi Rembulan")).toBeInTheDocument())
    expect(screen.getByText("pajak 10")).toBeInTheDocument()
  })

  it("tidak memanggil API bila belum enabled", () => {
    const spy = vi.spyOn(tenantApi, "getTenantProfileApi")
    render(
      <TenantProvider enabled={false}>
        <Probe />
      </TenantProvider>,
    )
    expect(spy).not.toHaveBeenCalled()
  })

  it("pricingFromTenant memetakan field", () => {
    expect(pricingFromTenant(tenant)).toEqual({
      taxPercent: 10,
      serviceChargePercent: 0,
      serviceDineInOnly: true,
      roundingUnit: 0,
    })
  })
})
