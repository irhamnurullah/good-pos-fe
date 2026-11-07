import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CategoryManager, type CategoryRow } from "./category-manager"

const categories: CategoryRow[] = [
  { id: "c1", name: "Kopi", sortOrder: 0, productCount: 3 },
  { id: "c2", name: "Snack", sortOrder: 1, productCount: 0 },
]

const handlers = () => ({
  onCreate: vi.fn().mockResolvedValue(undefined),
  onUpdate: vi.fn().mockResolvedValue(undefined),
  onDelete: vi.fn(),
})

describe("CategoryManager", () => {
  it("menampilkan daftar kategori dan jumlah produk", () => {
    render(<CategoryManager categories={categories} {...handlers()} />)
    expect(screen.getByText("Kopi")).toBeInTheDocument()
    expect(screen.getByText("3 produk")).toBeInTheDocument()
    expect(screen.getByText("0 produk")).toBeInTheDocument()
  })

  it("state memuat, error, dan kosong", () => {
    const onRetry = vi.fn()
    const { rerender } = render(<CategoryManager categories={[]} isLoading {...handlers()} />)
    expect(screen.getByText("Memuat kategori...")).toBeInTheDocument()
    rerender(<CategoryManager categories={[]} error="Gagal memuat" onRetry={onRetry} {...handlers()} />)
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }))
    expect(onRetry).toHaveBeenCalled()
    rerender(<CategoryManager categories={[]} {...handlers()} />)
    expect(screen.getByText("Belum ada kategori")).toBeInTheDocument()
  })

  it("tambah, ubah, dan hapus kategori", async () => {
    const h = handlers()
    render(<CategoryManager categories={categories} {...h} />)

    fireEvent.click(screen.getByRole("button", { name: "Tambah Kategori" }))
    fireEvent.change(screen.getByLabelText("Nama Kategori"), { target: { value: "Teh" } })
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() => expect(h.onCreate).toHaveBeenCalledWith({ name: "Teh", sortOrder: 0 }))

    fireEvent.click(screen.getByRole("button", { name: "Ubah kategori Snack" }))
    expect(screen.getByLabelText("Nama Kategori")).toHaveValue("Snack")
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }))
    await waitFor(() =>
      expect(h.onUpdate).toHaveBeenCalledWith(categories[1], { name: "Snack", sortOrder: 1 }),
    )

    fireEvent.click(screen.getByRole("button", { name: "Hapus kategori Kopi" }))
    expect(h.onDelete).toHaveBeenCalledWith(categories[0])
  })

  it("menyembunyikan aksi bila tidak berhak", () => {
    render(<CategoryManager categories={categories} canManage={false} {...handlers()} />)
    expect(screen.queryByRole("button", { name: "Tambah Kategori" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Hapus kategori/ })).not.toBeInTheDocument()
  })
})
