# Tahap 5: News Intelligence

## File
- collector: processors/cluster.py, database/repository.py, main.py, tests/test_cluster.py
- frontend/src: pages/Intelligence.jsx, Topic.jsx, Dashboard.jsx; components/TopicList.jsx; utils/analysis.js (+test); services/news.js; App.jsx

Tidak ada SQL baru.

## Uji
1. git push, lalu Actions > News collector > Run workflow. Log menampilkan "Topik: N artikel dikelompokkan".
2. cd frontend && npm test && npm run dev, buka Intelligence.

## Checklist
- [ ] Run kedua tidak membuat topik ganda
- [ ] Setiap butir analisis bisa ditelusuri ke berita di kronologi
- [ ] Tidak ada klaim yang disebut terverifikasi

## Batasan
Berbasis kata, tidak lintas bahasa. Koreksi manual dan penyimpanan analisis menunggu login (Tahap 6).
