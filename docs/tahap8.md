# Tahap 8: pengujian dan optimasi

## Pasang
1. SQL Editor: jalankan database/migrations/006_performa.sql, lalu cek_pencarian.sql (harus LULUS).
2. git push (deploy otomatis menolak build yang memuat kunci rahasia).

## Uji keamanan situs hidup (terminal Codespaces)
    NIP_URL=https://xxxx.supabase.co NIP_KEY=sb_publishable_... python3 database/tests/cek_publik.py
Semua baris harus LULUS.

## Uji stabilitas 72 jam
Biarkan collector berjalan 72 jam, lalu jalankan di SQL Editor:

    select s.name, count(*) as run, count(*) filter (where l.status = 'success') as sukses,
           count(*) filter (where l.status = 'failed') as gagal, max(l.error_message) as galat_terakhir
    from public.sync_logs l join public.sources s on s.id = l.source_id
    where l.started_at > now() - interval '72 hours' group by s.name order by gagal desc;

Catatan: sync_logs lebih dari 30 hari dihapus otomatis.
Lulus bila: hampir semua run sukses, tidak ada sumber yang selalu gagal, dan jumlah run sekitar 72 per sumber.

## Kapasitas
    select pg_size_pretty(pg_database_size(current_database())) as ukuran, (select count(*) from public.articles) as berita;
Catat hari ini dan 7 hari lagi. Perkiraan bulan penuh = pertambahan per hari x 30.

## Checklist manual
- [ ] Tampilan HP (360 px): menu bawah bisa digeser, tidak ada teks terpotong
- [ ] Mode gelap terbaca, semua tombol bisa dipakai dengan keyboard (Tab)
- [ ] Dashboard memberi peringatan bila sinkronisasi > 3 jam
- [ ] Pencarian: Indonesia, Inggris, filter tanggal, "1000+" muncul bila hasil banyak
- [ ] Pulihkan backup: dekripsi dan hitung baris (lihat docs/tahap7.md)
