# Plan slicing Good POS

File ini adalah rencana kerja. Edit bagian yang bertanda `EDIT` sebelum eksekusi. Setelah selesai diedit, minta agent mengeksekusi plan ini.

Status saat ini: **preview pertama sudah jalan** di `pnpm dev`. Token yang dipakai adalah set kecil di `src/styles/tokens.css`. Layar aplikasi belum dikerjakan.

Sumber desain yang sudah diverifikasi lewat Figma MCP pada 29 September 2026:

- File: [Good POS](https://www.figma.com/design/QsxXJutlg8QuFz2EkEORJd/Good-POS?node-id=0-1)
- File key: `QsxXJutlg8QuFz2EkEORJd`
- Satu-satunya halaman: `Styles & KIT` (`node-id` `0:1`)

Halaman itu adalah design kit, bukan layar aplikasi. Slicing layar penuh baru bisa dimulai setelah link frame tiap layar ditambahkan di bagian bawah file ini.

---

## 1. Tujuan

Membangun frontend Good POS dari design kit Figma, dengan urutan:

1. Fondasi project dan tech stack
2. Design token
3. Komponen design system
4. App shell (sidebar + header)
5. Layar aplikasi, satu frame per permintaan

## 2. Tech stack

`EDIT` — centang satu opsi di tiap baris. Yang tercantum adalah usulan, belum keputusan final.

| Area            | Usulan                                   | Pilihan kamu                           |
| --------------- | ---------------------------------------- | -------------------------------------- |
| Framework       | Next.js (App Router)                     | [] Next.js [x] Vite + React [ ] lain:  |
| Bahasa          | TypeScript                               | [x] TypeScript [ ] JavaScript          |
| Styling         | Tailwind CSS + CSS variables untuk token | [x] Tailwind [ ] CSS Modules [ ] lain: |
| Font            | Inter, sesuai komponen produk di Figma   | [x] Inter [ ] lain:                    |
| Ikon            | SVG dari koleksi ikon Figma              | [x] SVG Figma [ ] library ikon         |
| Package manager | pnpm                                     | [x] pnpm [ ] npm [ ] yarn              |
| Data / API      | Belum ada. UI dulu, data statis          | [x] UI dulu [ ] sudah ada API:         |

Catatan yang perlu dikunci sebelum coding:

- Komponen dibangun kita bangun dari shadcn ui yang menerima design token tersebut, sehingga lebih customable dan bila ada kebutuhan untuk multi tenant dengan tema sendiri bisa dirubah melalui css variable
- Kita coba buat atomic design

## 3. Design token

Nilai di bawah ini diambil dari variabel Figma pada komponen nyata (Button, Text field, Sidebar, Header, Menu Card). Nama mengikuti nama variabel Figma.

`EDIT` — ubah nilai atau tandai baris yang ingin diabaikan sebelum token dikunci ke kode.

### Warna

| Token                              | Nilai       | Dipakai pada                     |
| ---------------------------------- | ----------- | -------------------------------- |
| `Color/Text/main`                  | `#33383e`   | teks utama, ikon utama           |
| `Color/Text/subtle`                | `#6c767f`   | teks sekunder                    |
| `Color/Text/muted`                 | `#a1a8af`   | placeholder input                |
| `Color/Text/brand`                 | `#2858f6`   | teks brand, sidebar aktif        |
| `Color/Text/positive`              | `#288f47`   | teks status positif              |
| `Color/Text/invert`                | `#ffffff`   | teks di atas fill brand          |
| `Color/Icon/main`                  | `#33383e`   | ikon default                     |
| `Color/Icon/subtle`                | `#6c767f`   | ikon sidebar nonaktif            |
| `Color/Icon/brand`                 | `#2858f6`   | ikon brand                       |
| `Color/Icon/positive`              | `#31ad56`   | ikon positif                     |
| `Color/Icon/invert`                | `#ffffff`   | ikon di tombol primary           |
| `Color/Border/subtle`              | `#e3e5e8`   | garis halus                      |
| `Color/Border/default`             | `#cdd1d5`   | border input dan tombol tertiary |
| `Color/Border/brand`               | `#2858f6`   | border tombol secondary          |
| `Color/Border/positive`            | `#31ad56`   | border status positif            |
| `Color/Border/negative`            | `#f04343`   | border input error               |
| `Color/Background/main`            | `#ffffff`   | permukaan utama                  |
| `Color/Background/subtle-2`        | `#f4f5f6`   | permukaan header sekunder        |
| `Color/Background/brand-subtle`    | `#f0f4fe`   | item sidebar aktif               |
| `Color/Background/positive-subtle` | `#ebfaee`   | badge positif                    |
| `Color/Elevation/shadow/1`         | `#2425260d` | bayangan kartu                   |

Perlu keputusan (`EDIT`):

- Tombol primary dan sebagian header memakai variabel bernama `var(--p-color-surface-warning)` dengan nilai `#2858f6`. Nama variabel itu tidak cocok dengan nilainya (biru brand, bukan warning). Di kode, nilai ini dipetakan ke token brand sampai kamu mengubahnya.
- Frame `_Filekit` memakai token lain: `Colors/Royal/600` = `#093ce1`, plus font `SF Pro`. Token ini tidak dipakai komponen produk. Abaikan saat implementasi, kecuali kamu centang sebaliknya: [ ] pakai juga token Filekit.

### Tipografi

Font family produk: **Inter**. Letter spacing normal: `0`.

| Role                | Size | Line height | Weight |
| ------------------- | ---- | ----------- | ------ |
| Caption 1 / Regular | 12   | 18          | 400    |
| Caption 1 / Medium  | 12   | 18          | 500    |
| Caption 1 / Bold    | 12   | 18          | 600    |
| Body 3 / Regular    | 14   | 18          | 400    |
| Body 3 / Medium     | 14   | 18          | 500    |
| Body 3 / Bold       | 14   | 18          | 600    |
| Action / Large      | 16   | 20          | 600    |
| Body 1 / Bold       | 18   | 24          | 600    |

Ukuran teks lain (Body 1 Regular, heading halaman) belum muncul di komponen yang dibaca. `EDIT` jika ada skala tambahan:

- Heading: 60
- Body lain: 14

### Spacing, radius, ukuran kontrol

| Token                        | Nilai                                                       |
| ---------------------------- | ----------------------------------------------------------- |
| `Spacing/4`                  | 4                                                           |
| `Spacing/8`                  | 8                                                           |
| `Spacing/12`                 | 12                                                          |
| `Spacing/16`                 | 16                                                          |
| `Spacing/6`                  | 32                                                          |
| `Radius/medium`              | 12                                                          |
| `shapes/radius-input`        | 8                                                           |
| `shapes/control border`      | 1                                                           |
| `Touch target/medium`        | 36                                                          |
| `Touch target/large`         | 44                                                          |
| `Control/Single icon/medium` | 20                                                          |
| Elevation 2                  | drop shadow `0 4px 8px 0` dengan `Color/Elevation/shadow/1` |

Tinggi tombol dari frame Figma, yang perlu diselaraskan dengan token touch target (`EDIT` jika ingin diubah):

| Size          | Tinggi frame | Catatan                                     |
| ------------- | ------------ | ------------------------------------------- |
| Xsmall        | 32           | belum ada token touch target                |
| Small         | 36           | sama dengan `Touch target/medium`           |
| Default (mid) | 44           | sama dengan `Touch target/large`            |
| Large         | 48           | lebih tinggi dari `Touch target/large` (44) |

Ikon di koleksi berukuran 24.

## 4. Design system yang akan dibuat

Urutan implementasi mengikuti kit yang ada. Setiap komponen diambil dari frame-nya, bukan dari seluruh halaman `0:1`.

| Komponen   | Node       | Varian yang ada di Figma                                                                                                                                          | Masuk scope v1 |
| ---------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| Button     | `1:359`    | Type: Primary, Secondary, Tertiary, Link, Link Neutral. Size: Xsmall, Small, Default, Large. State: Default, Hover, Pressed, Disabled. Dengan teks atau ikon saja | [x]            |
| Text field | `4:3185`   | Type: single line, textarea. Size: Small, Default. State: default, filled, hover, focus, error, disabled, read only, chips                                        | [x]            |
| Icon       | `116:5570` | Koleksi ikon 24px, lihat daftar di bawah                                                                                                                          | [x]            |
| Sidebar    | `116:5571` | Expanded (`240`) dan collapsed. Item: default, hover, active                                                                                                      | [x]            |
| Header     | `116:6223` | Satu simbol header, tinggi 68                                                                                                                                     | [x]            |
| Menu Card  | `4:4536`   | Kartu produk 152 x 200                                                                                                                                            | [x]            |
| Filekit    | `115:4695` | Header dokumentasi kit (title, subtitle, error)                                                                                                                   | [ ]            |

`EDIT` — hapus centang komponen yang tidak ingin dibuat di putaran pertama.

### Ikon yang ada di koleksi

Home-trend, Search, chevron-right, chevron-left, chevron-up, chevron-down, menu-burger, plus, minus, arrow-left, arrow-down, arrow-up, arrow-right, notifications, menu-close, menu-open, bookmark, Dashboard, Cashier, Lock, Orders, box, inventory, Receipt, report, Print, Notes, money, Qr, Bank, Close, check-one-outline, check-one-fill, Edit, Trash.

## 5. Bentuk kode

Struktur folder :

- Gunakan react vite ts client side
- struktur standar react atomic design

Aturan implementasi:

- Token hidup sebagai CSS variables. Komponen membaca token, bukan menulis hex langsung.
- Nama komponen dan varian mengikuti nama di Figma (Primary, Secondary, Tertiary, dan seterusnya).
- Satu komponen design system selesai dan terlihat di halaman preview sebelum lanjut ke komponen berikutnya.
- Layar aplikasi memakai komponen itu. Layar tidak menyalin style mentah dari Figma.

## 6. Layar aplikasi

Belum ada frame layar di file Figma. Nama modul di bawah ini **disimpulkan dari nama ikon sidebar**, bukan dari desain layar. Anggap belum final.

`EDIT` — isi link frame tiap layar. Kosongkan baris yang belum didesain.

| Modul     | Ada di ikon sidebar | Link frame Figma | Catatan |
| --------- | ------------------- | ---------------- | ------- |
| Dashboard | ya                  |                  |         |
| Cashier   | ya                  |                  |         |
| Orders    | ya                  |                  |         |
| Inventory | ya                  |                  |         |
| Receipt   | ya                  |                  |         |
| Report    | ya                  |                  |         |
| Lock      | ya                  |                  |         |
| Lainnya   |                     |                  |         |

Tanpa link frame, eksekusi berhenti di app shell. Layar tidak akan direka dari perkiraan.

## 7. Urutan eksekusi

Centang yang boleh dikerjakan. Yang tidak dicentang ditunda.

- [x] 1. Scaffold project sesuai tech stack di bagian 2
- [x] 2. Masukkan design token ke `src/styles/tokens.css`
- [x] 3. Halaman preview token (warna, tipe, spacing, radius)
- [x] 4. Ikon
- [x] 5. Button
- [x] 6. Text field
- [x] 7. Menu Card
- [x] 8. Sidebar dan Header sebagai app shell
- [ ] 9. Layar aplikasi, hanya baris di bagian 6 yang sudah punya link frame

## 8. Di luar scope sampai kamu menambahkannya

- Backend, autentikasi, dan data nyata
- Layar yang belum punya link frame
- Token dan font dari frame `_Filekit`
- Dark mode (tidak ada di kit yang terbaca)
