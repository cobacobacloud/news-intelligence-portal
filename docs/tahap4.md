# Tahap 4: pencarian

## File
- database/migrations/004_search.sql (fungsi pencarian dan statistik), database/tests/cek_pencarian.sql
- frontend/src: pages/Search.jsx, Article.jsx, Dashboard.jsx; components/NewsCard.jsx, Bars.jsx; services/news.js; utils/search.js, search.test.js; App.jsx

## Instalasi dan uji
1. SQL Editor: jalankan 004_search.sql, lalu cek_pencarian.sql (harus LULUS).
2. cd frontend && npm test && npm run dev

## Cara mencari
Judul, kutipan, dan indeks isi (bila ekstraksi aktif). Tokoh dan lembaga dicari sebagai kata; pakai tanda kutip untuk frasa, tanda minus untuk mengecualikan.

## Checklist
- [ ] Kata Indonesia dan Inggris memberi hasil yang sesuai
- [ ] Filter media, bahasa, negara, kategori, dan tanggal bekerja
- [ ] Paginasi berpindah halaman; judul membuka halaman baca
- [ ] Grafik dan distribusi kategori terisi
