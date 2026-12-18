# Tahap 7: Deployment

## Pengaturan GitHub
1. Settings > Pages > Source: GitHub Actions.
2. Settings > Secrets and variables > Actions > Variables: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY.
3. Tab Secrets: BACKUP_PASSPHRASE (minimal 16 karakter, simpan juga di tempat aman).
4. SQL Editor: jalankan 005_admin.sql.

## Pulihkan / cek backup
Unduh artifact nip-backup, ekstrak backup.enc ke folder utama, lalu:

    read -rs BACKUP_PASSPHRASE; export BACKUP_PASSPHRASE
    openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in backup.enc -out /tmp/backup.json.gz -pass env:BACKUP_PASSPHRASE
    python3 collector/backup.py count /tmp/backup.json.gz

`restore` (butuh SUPABASE_URL dan SUPABASE_SECRET_KEY) hanya menambahkan baris yang hilang.
Akun Auth tidak ikut dibackup. Artifact dihapus otomatis setelah 90 hari.

## Checklist
- [ ] Situs publik terbuka di HP dan komputer
- [ ] Admin bisa mengaktifkan/menonaktifkan sumber
- [ ] Backup berhasil dibuat, didekripsi, dan dihitung
- [ ] Log collector menampilkan "Retensi"
