"""Uji semua kandidat dengan aturan yang sama dengan collector (robots.txt, anti-SSRF).
Jalankan dari folder utama: python3 database/tests/cek_feed_paket.py"""
import json, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "collector"))
from collectors.rss import read_feed
from extractors.http import Fetcher
from processors.normalize import normalize

# Aktivasi awal dibatasi agar database 500 MB tidak cepat penuh.
PRIORITAS = ["ANTARA News", "Detik News", "CNN Indonesia", "Tempo", "Republika", "Liputan6", "Mongabay Indonesia", "Al Jazeera"]

def check(fetcher, url):
    entries, _ = read_feed(fetcher, {"feed_url": url})
    items = [a for a in map(normalize, entries) if a]
    if not items:
        return False, "tidak ada item yang layak"
    dates = [datetime.fromisoformat(a["published_at"]) for a in items if a["published_at"]]
    if not dates:
        return False, "tanpa tanggal terbit"
    if max(dates) < datetime.now(timezone.utc) - timedelta(days=7):
        return False, f"basi, terakhir {max(dates):%Y-%m-%d}"
    return True, f"{len(items)} item"

def main():
    fetcher = Fetcher(SimpleNamespace(agent="NIPBot/0.1 (news research portal)", timeout=15, retries=1, delay=1))
    ok = []
    for s in json.loads((ROOT / "database/seeds/rss_sources.json").read_text(encoding="utf-8"))["sources"]:
        try:
            good, note = check(fetcher, s["feed_url"])
        except Exception as e:
            good, note = False, str(e)[:120]
        print("OK   " if good else "GAGAL", s["media_name"], "-", note, flush=True)
        if good:
            ok.append((s["media_name"], s["feed_url"]))
    pilih = [url for name, url in ok if name in PRIORITAS]
    print(f"\n{len(ok)} feed lolos.")
    if pilih:
        daftar = ",\n  ".join("'" + u.replace("'", "''") + "'" for u in pilih)
        (ROOT / "aktifkan.sql").write_text(
            "update public.sources set status = 'active' where id in (\n"
            f"  select source_id from public.source_feeds where feed_url in (\n  {daftar}));\n"
            "select name, status from public.sources where status = 'active' order by name;\n", encoding="utf-8")
        print("Perintah aktivasi ditulis ke aktifkan.sql")

if __name__ == "__main__":
    main()
