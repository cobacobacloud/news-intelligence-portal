from types import SimpleNamespace
import pytest
from extractors.http import assert_public
from main import run
from processors.normalize import canonical_url, normalize

RSS = b"""<?xml version="1.0"?><rss version="2.0"><channel><title>t</title>
<item><title>Satu</title><link>https://example.com/a?utm_source=x</link><description>&lt;b&gt;Isi&lt;/b&gt;</description>
<pubDate>Wed, 16 Dec 2026 10:00:00 +0700</pubDate></item>
<item><title>Dua</title><link>https://example.com/b</link></item></channel></rss>"""

class FakeFetcher:
    def get(self, url, headers=None):
        if "rusak" in url:
            raise ValueError("timeout")
        return 200, {}, RSS

class FakeRepo:
    def __init__(self):
        self.urls, self.logs = set(), []
    def active_sources(self):
        feed = lambda i, u: {"id": i, "feed_url": u, "category_id": None}
        return [{"id": "s", "name": "Uji", "language": "id", "allow_extraction": False,
                 "source_feeds": [feed("1", "https://rusak"), feed("2", "https://ok")]}]
    def insert_article(self, row):
        if row["canonical_url"] in self.urls:
            return None
        self.urls.add(row["canonical_url"])
        return "id"
    def update_feed(self, *_): pass
    def log(self, row): self.logs.append(row)

def test_dua_kali_jalan_tanpa_duplikat_dan_feed_rusak_tidak_menghentikan():
    repo, cfg = FakeRepo(), SimpleNamespace(max_items=50, extract=False)
    assert run(repo, FakeFetcher(), cfg) == ["failed", "success"]
    run(repo, FakeFetcher(), cfg)
    assert [r["inserted"] for r in repo.logs] == [0, 2, 0, 0]
    assert repo.logs[-1]["duplicates"] == 2

def test_normalisasi():
    assert canonical_url("HTTPS://Example.com/a?utm_source=x&id=1#y") == "https://example.com/a?id=1"
    assert normalize({"title": "x", "link": "javascript:alert(1)"}) is None
    a = normalize({"title": " <i>Judul</i> ", "link": "https://example.com", "summary": "k " * 400})
    assert a["title"] == "Judul" and len(a["excerpt"]) <= 301

@pytest.mark.parametrize("url", ["http://127.0.0.1/", "http://169.254.169.254/", "file:///etc/passwd"])
def test_tolak_alamat_internal(url):
    with pytest.raises(ValueError):
        assert_public(url)
