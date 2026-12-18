"""Menguji situs hidup dengan hak pengunjung (publishable key). Tidak mengubah data.
NIP_URL=https://xxxx.supabase.co NIP_KEY=sb_publishable_... python3 database/tests/cek_publik.py"""
import json, os, sys, urllib.error, urllib.request

URL, KEY = os.environ.get("NIP_URL", "").rstrip("/"), os.environ.get("NIP_KEY", "")
NOL = "00000000-0000-0000-0000-000000000000"

def call(method, path, body=None):
    req = urllib.request.Request(f"{URL}/rest/v1/{path}", method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"apikey": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            return res.status, res.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()

def ditolak(status):
    return status in (401, 403)

# (nama, metode, path, isi, aturan lulus)
CEK = [
    ("kolom terms_note tertutup", "GET", "sources?select=terms_note&limit=1", None, ditolak),
    ("sync_logs tertutup", "GET", "sync_logs?select=id&limit=1", None, ditolak),
    ("profiles tertutup", "GET", "profiles?select=id&limit=1", None, ditolak),
    ("app_settings tertutup", "GET", "app_settings?select=id&limit=1", None, ditolak),
    ("research_projects tertutup", "GET", "research_projects?select=id&limit=1", None, ditolak),
    ("tidak bisa menambah kategori", "POST", "categories", {}, ditolak),
    ("tidak bisa mengubah berita", "PATCH", f"articles?id=eq.{NOL}", {"title": "x"}, ditolak),
    ("tidak bisa menghapus berita", "DELETE", f"articles?id=eq.{NOL}", None, ditolak),
    ("admin_stats tertutup", "POST", "rpc/admin_stats", {}, lambda s: s >= 400),
    ("apply_retention tertutup", "POST", "rpc/apply_retention", {}, ditolak),
    ("set_article_body tertutup", "POST", "rpc/set_article_body", {"p_id": NOL, "p_text": "x"}, ditolak),
    ("berita terbit terbaca", "GET", "articles?select=id&limit=1", None, lambda s: s == 200),
]

if __name__ == "__main__":
    if not URL or not KEY.startswith("sb_publishable_"):
        sys.exit("Isi NIP_URL dan NIP_KEY (harus sb_publishable_...)")
    gagal = 0
    for nama, metode, path, body, lulus in CEK:
        status, _ = call(metode, path, body)
        ok = lulus(status)
        gagal += not ok
        print("LULUS" if ok else "GAGAL", nama, f"(HTTP {status})")
    status, isi = call("GET", "articles?select=id&status=eq.hidden&limit=1")
    ok = status == 200 and json.loads(isi) == []
    gagal += not ok
    print("LULUS" if ok else "GAGAL", "berita tersembunyi tidak terlihat")
    sys.exit(1 if gagal else 0)
