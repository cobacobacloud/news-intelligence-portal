# Tahap 2: database dan keamanan

## File
| File | Fungsi |
|---|---|
| database/migrations/001_schema.sql | 16 tabel dan constraint |
| database/migrations/002_functions_indexes.sql | Timestamp, Full Text Search, indeks, profil otomatis |
| database/policies/001_rls.sql | Hak akses dan RLS |
| database/seeds/001_seed.sql | Kategori dan 4 sumber (nonaktif) |
| database/tests/cek_keamanan.sql | Uji hak akses (di-rollback) |
| database/tests/cek_feed.py | Uji alamat feed |
| database/tests/local_stub.sql | Hanya untuk uji lokal |

## Instalasi (browser)
1. supabase.com > New project (region Singapore). Simpan password database.
2. SQL Editor, jalankan **berurutan**, masing-masing sekali: 001_schema, 002_functions_indexes, 001_rls, 001_seed.
3. Authentication > pengaturan sign in: matikan "Allow new users to sign up".
4. Authentication > Users > Add user (akun Anda), lalu di SQL Editor:
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'EMAIL_ANDA');`

## Pengujian
1. SQL Editor: jalankan cek_keamanan.sql. Hasil harus `LULUS`.
2. Codespaces: `python3 database/tests/cek_feed.py`
3. Untuk feed yang OK dan ketentuannya Anda setujui:
   `update public.sources set status = 'active' where slug in ('antara-en');`

## Checklist
- [ ] Empat skrip SQL berjalan tanpa error
- [ ] cek_keamanan.sql menampilkan LULUS
- [ ] Akun admin dibuat, pendaftaran publik mati
- [ ] Setiap sumber yang diaktifkan lolos cek_feed.py
