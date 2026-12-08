# Repair Management System — Frontend

Aplikasi manajemen tugas perbaikan berbasis **Vue 3 + Vuetify 3 + Vite**, terhubung ke
API Express `nodejsAPIservicesRofiq` di `http://127.0.0.1:2026`.

## Menjalankan

```bash
cd frontend
npm install
npm run dev
```

Buka <http://127.0.0.1:5173>. Pastikan API sudah berjalan di port **2026**.

```bash
npm run build     # build produksi ke folder dist/
npm run preview   # pratinjau hasil build
```

## Koneksi API

- Saat development, request ke `/task`, `/task_list`, dan `/task_detail` diteruskan
  otomatis oleh proxy Vite ke `http://127.0.0.1:2026` (API tidak mengirim header CORS).
- Jika ingin memanggil API secara langsung, isi `VITE_API_BASE=http://127.0.0.1:2026`
  di `.env` **dan** aktifkan CORS di sisi API.
- Untuk produksi, letakkan `dist/` di belakang reverse proxy yang meneruskan path
  `/task*` ke API, atau set `VITE_API_BASE` ke origin API yang mendukung CORS.

## Halaman

1. **Daftar Tugas** (`/`)
   - Filter `GET /task_list/:tgl1/:tgl2/:status` dengan status numerik:
     `0` = belum, `1` = proses, `2` = selesai (API tidak menerima `all`).
   - Detail tugas (`GET /task_detail/:id`).
   - Update status proses, hasil perbaikan, dan status selesai lewat dialog
     (menampilkan status code respons, termasuk 422).
2. **Skenario Uji API** (`/skenario`)
   - 11 skenario sesuai tabel pengujian, lengkap dengan expected vs actual status
     code dan viewer request/response JSON.
   - Parameter status memakai kode numerik (`0`/`1`/`2`).
   - Target update dipilih otomatis dari task berstatus `belum`, karena endpoint
     update langsung mengubah data MySQL dan API tidak menyediakan reset.
   - `estimasiProses` dikirim sebagai **string** sesuai validasi service API.

## Pemetaan endpoint

| Aksi | Method & path | Body |
|---|---|---|
| List tugas | `GET /task_list/:tgl1/:tgl2/:status` | — (`status`: 0/1/2) |
| Detail | `GET /task_detail/:id` | — |
| Status proses | `PUT /task/update_status_proses` | `{ "idPelaporan": 1, "estimasiProses": "120" }` |
| Hasil perbaikan | `PUT /task/update_hasil` | `{ "idPelaporan": 1, "hasilPerbaikan": "...", "biayaPerbaikan": 750000 }` |
| Status selesai | `PUT /task/update_status_selesai` | `{ "idPelaporan": 1 }` |

Respons sukses: `{ code, status: "success", message, data }`. Respons error memakai
`{ code, status: "error", message, data: null }`.
