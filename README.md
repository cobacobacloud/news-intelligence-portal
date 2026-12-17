# News Intelligence Portal

Status: **Tahap 1** (kerangka antarmuka). Belum ada database, collector, atau data berita.

## File dan fungsinya (`frontend/`)
| File | Fungsi |
|---|---|
| package.json, package-lock.json, vite.config.js, index.html | Dependensi, build, halaman induk |
| src/main.jsx, src/App.jsx | Titik masuk dan daftar rute |
| src/layouts/AppLayout.jsx | Sidebar (desktop), navigasi bawah (HP), pencarian, tema |
| src/pages/Dashboard.jsx | Statistik dan panel dashboard |
| src/pages/Search.jsx | Filter pencarian (tersimpan di URL) |
| src/pages/Sources.jsx, Placeholder.jsx | Halaman yang diisi pada tahap berikutnya |
| src/components/ui.jsx | Panel, loading, empty, error, pagination |
| src/components/NewsCard.jsx | Kartu berita (terpakai saat ada data) |
| src/hooks/ | Tema terang/gelap dan pemuatan data |
| src/services/news.js | Sumber data dashboard (masih kosong) |
| src/utils/date.js, date.test.js | Waktu WIB, validasi tautan, dan tesnya |
| src/styles/index.css | Warna dan huruf |

## Instalasi dan menjalankan
Butuh Node.js 24 LTS (atau minimal 22 terbaru).

    cd frontend
    npm install
    npm run dev      # buka alamat yang tampil di terminal
    npm test
    npm run build

## Lewat browser saja (GitHub Codespaces, ada kuota gratis)
1. Buat repositori publik `news-intelligence-portal` di GitHub.
2. Pilih **Code > Codespaces > Create codespace on main**.
3. Seret file ZIP ke panel file, lalu jalankan `unzip nip-tahap1.zip && cp -a news-intelligence-portal/. . && rm -rf news-intelligence-portal nip-tahap1.zip`
4. Jalankan perintah di atas, lalu buka port yang ditawarkan.
5. Simpan: `git add . && git commit -m "Tahap 1" && git push`

Situs publik baru dipasang di Tahap 7.

## Checklist keberhasilan
- [ ] `npm test` dan `npm run build` sukses
- [ ] Desktop: sidebar di kiri. HP (lebar 360 px): navigasi di bawah, bisa digeser
- [ ] Tombol tema bekerja dan pilihan bertahan setelah muat ulang
- [ ] Mengetik di pencarian lalu Enter membuka halaman Cari dengan kata kunci
- [ ] Semua menu terbuka; halaman kosong tidak menampilkan data contoh
