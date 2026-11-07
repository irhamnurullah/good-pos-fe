import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { ProfilPage } from "./profil-page"
import * as tenantApi from "@/lib/api/tenant"
import { TenantProvider, useTenant } from "@/contexts/tenant-context"
import type { ApiTenantProfile } from "@/lib/api/tenant"

const tenant: ApiTenantProfile = {
  id: "enc:t",
  name: "Kopi Rembulan",
  initials: "KO",
  address: "Jl. Melati Raya No. 12, Bandung, Jawa Barat 40132",
  phone_number: "022-123",
  logo_url: "",
  receipt_footer: "Terima kasih",
  tax_percent: 11,
  service_charge_percent: 5,
  service_dine_in_only: true,
  rounding_unit: 100,
}

function TenantName() {
  return <span data-testid="ctx-name">{useTenant().tenant?.name}</span>
}

function renderPage(role = "Pemilik", onSelectMenu = vi.fn()) {
  render(
    <TenantProvider enabled={false} initialTenant={tenant}>
      <ProfilPage onSelectMenu={onSelectMenu} userRole={role} />
      <TenantName />
    </TenantProvider>,
  )
  return { onSelectMenu }
}

describe("ProfilPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(tenantApi, "getTenantProfileApi").mockResolvedValue(tenant)
  })

  it("merender form profil terisi data usaha", async () => {
    renderPage()
    expect(screen.getByRole("heading", { name: "Profil" })).toBeInTheDocument()
    expect(screen.getByText("Informasi ini tampil di struk pelanggan.")).toBeInTheDocument()
    expect(screen.getByLabelText("Nama usaha")).toHaveValue("Kopi Rembulan")
    expect(screen.getByLabelText("Alamat")).toHaveValue(tenant.address)
    expect(screen.getByLabelText("Pajak (%)")).toHaveValue("11")
    expect(screen.getByLabelText("Dine in saja")).toBeChecked()
    expect(screen.getByLabelText(/^Pembulatan total/)).toHaveValue("100")
    expect(screen.getAllByText("KO").length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText("Printer thermal Bluetooth")).toBeInTheDocument()
    expect(screen.getByText("Penyimpanan data")).toBeInTheDocument()
    await waitFor(() => expect(tenantApi.getTenantProfileApi).toHaveBeenCalled())
  })

  it("menyimpan perubahan dan memperbarui konteks tenant", async () => {
    const update = vi
      .spyOn(tenantApi, "updateTenantProfileApi")
      .mockImplementation(async (data) => ({ ...tenant, ...data }))
    renderPage()
    fireEvent.change(screen.getByLabelText("Nama usaha"), { target: { value: "Kopi Senja" } })
    fireEvent.change(screen.getByLabelText("Pajak (%)"), { target: { value: "10" } })
    fireEvent.click(screen.getByLabelText("Dine in saja"))
    fireEvent.change(screen.getByLabelText(/^Pembulatan total/), { target: { value: "500" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }))
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Kopi Senja",
          initials: "KS",
          tax_percent: 10,
          service_charge_percent: 5,
          service_dine_in_only: false,
          rounding_unit: 500,
        }),
      ),
    )
    expect(await screen.findByRole("status")).toHaveTextContent("Profil usaha berhasil disimpan.")
    expect(screen.getByTestId("ctx-name")).toHaveTextContent("Kopi Senja")
  })

  it("memvalidasi nama, persen, dan URL logo", async () => {
    const update = vi.spyOn(tenantApi, "updateTenantProfileApi")
    renderPage()
    fireEvent.change(screen.getByLabelText("Nama usaha"), { target: { value: " " } })
    fireEvent.change(screen.getByLabelText("Pajak (%)"), { target: { value: "150" } })
    fireEvent.change(screen.getByLabelText(/^URL logo/), { target: { value: "logo.png" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }))
    expect(await screen.findByText("Nama usaha wajib diisi")).toBeInTheDocument()
    expect(screen.getByText("Isi angka bulat 0–100")).toBeInTheDocument()
    expect(screen.getByText("URL harus diawali http:// atau https://")).toBeInTheDocument()
    expect(update).not.toHaveBeenCalled()
  })

  it("read-only untuk non-Pemilik", () => {
    renderPage("Kasir")
    expect(screen.getByLabelText("Nama usaha")).toBeDisabled()
    expect(screen.getByLabelText("Dine in saja")).toBeDisabled()
    expect(screen.queryByRole("button", { name: "Simpan perubahan" })).toBeNull()
    expect(screen.getByText("Hanya Pemilik yang dapat mengubah profil usaha.")).toBeInTheDocument()
  })

  it("tautan Kelola di halaman Pengguna membuka menu users", () => {
    const { onSelectMenu } = renderPage()
    fireEvent.click(screen.getByRole("button", { name: "Kelola di halaman Pengguna" }))
    expect(onSelectMenu).toHaveBeenCalledWith("users")
  })

  it("menampilkan error dari server saat simpan gagal", async () => {
    vi.spyOn(tenantApi, "updateTenantProfileApi").mockRejectedValue(new Error("Akses ditolak"))
    renderPage()
    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Akses ditolak")
  })
})
