# Tahap 3: News Collector

## File
- collector/: main.py (alur), collectors/rss.py, extractors/ (HTTP aman, ekstraksi), processors/normalize.py, database/repository.py, config/settings.py, tests/
- database/migrations/003_article_body.sql
- .github/workflows/news-collector.yml
- frontend/src/services/api.js, services/news.js, pages/Sources.jsx

## Instalasi
1. SQL Editor: jalankan 003_article_body.sql sekali.
2. GitHub > repositori > Settings > Secrets and variables > Actions > New repository secret:
   SUPABASE_URL dan SUPABASE_SECRET_KEY (sb_secret_...).
3. git add . && git commit -m "Tahap 3" && git push

## Menjalankan
GitHub > Actions > News collector > Run workflow. Setelah itu berjalan tiap jam (menit 17, bisa terlambat).

## Menampilkan di frontend
Buat frontend/.env.local (tidak ikut di-commit):

    VITE_SUPABASE_URL=https://xxxx.supabase.co
    VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

Lalu: cd frontend && npm run dev

## Pengujian
    cd collector && pip install -r requirements-dev.txt && python -m pytest

## Checklist
- [ ] Workflow hijau, log menunjukkan artikel baru
- [ ] Run kedua: duplikat terhitung, tidak ada baris ganda
- [ ] `select status, found, inserted, duplicates, error_message from sync_logs order by started_at desc;` wajar
- [ ] Dashboard dan Sumber menampilkan data asli
- [ ] Jadwal otomatis pernah berjalan sendiri
