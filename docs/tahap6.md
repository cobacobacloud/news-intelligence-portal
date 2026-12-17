# Tahap 6: Riset dan Content Studio

Tidak ada SQL atau dependensi baru. Masuk dengan akun yang dibuat di Tahap 2.

## Alur
Riset > buat proyek. Buka berita > Simpan ke proyek. Riset > isi tanggal kejadian dan catatan > unduh laporan/CSV.
Studio > pilih format dan proyek > sunting > Simpan. Final wajib punya catatan verifikasi dan sumber.
"Salin prompt AI" untuk ditempel ke asisten AI pilihan Anda (tanpa API).

## Uji: cd frontend && npm test && npm run dev
- [ ] Login salah ditolak; login benar bertahan setelah muat ulang
- [ ] Berita bisa disimpan; menyimpan dua kali ditolak
- [ ] Laporan dan CSV terunduh
- [ ] Draf tersimpan; final tanpa catatan ditolak
- [ ] Setelah keluar, Riset dan Studio meminta login
