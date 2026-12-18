from datetime import datetime, timedelta, timezone
import httpx

class Repository:
    def __init__(self, settings):
        # Secret key baru (sb_secret_) dikirim lewat header apikey saja.
        self.api = httpx.Client(base_url=f"{settings.url}/rest/v1/", headers={"apikey": settings.key}, timeout=settings.timeout)

    def _call(self, method, path, **kwargs):
        res = self.api.request(method, path, **kwargs)
        if res.is_error:
            raise RuntimeError(f"Database HTTP {res.status_code}: {res.text[:300]}")
        return res

    def active_sources(self):
        return self._call("GET", "sources", params={
            "status": "eq.active",
            "select": "id,name,language,allow_extraction,source_feeds(id,feed_url,category_id,etag,last_modified)",
        }).json()

    def insert_article(self, row):
        """Kembalikan id, atau None bila duplikat."""
        res = self.api.post("articles", json=row, params={"select": "id"}, headers={"Prefer": "return=representation"})
        if res.status_code == 409 and res.json().get("code") == "23505":
            return None
        if res.is_error:
            raise RuntimeError(f"Database HTTP {res.status_code}: {res.text[:300]}")
        return res.json()[0]["id"]

    def set_body(self, article_id, text):
        self._call("POST", "rpc/set_article_body", json={"p_id": article_id, "p_text": text[:100_000]})

    def update_feed(self, feed_id, values):
        self._call("PATCH", "source_feeds", params={"id": f"eq.{feed_id}"}, json=values)

    def log(self, row):
        self._call("POST", "sync_logs", json=row)

    def recent_articles(self):
        since = (datetime.now(timezone.utc) - timedelta(hours=72)).isoformat()
        return self._call("GET", "articles", params={
            "select": "id,title,source_id,language,published_at,fetched_at,article_topics(topic_id)",
            "status": "eq.published", "fetched_at": f"gte.{since}", "order": "fetched_at.desc", "limit": "1000",
        }).json()

    def create_topic(self, first, last_seen):
        # slug dari id artikel pertama, sehingga pengulangan tidak membuat topik ganda
        res = self._call("POST", "topics", params={"on_conflict": "slug"}, json={
            "title": first["title"], "slug": f"t-{first['id']}",
            "first_seen_at": first["published_at"] or first["fetched_at"], "last_seen_at": last_seen,
        }, headers={"Prefer": "return=representation,resolution=merge-duplicates"})
        return res.json()[0]["id"]

    def link(self, article_id, topic_id, score):
        self._call("POST", "article_topics", params={"on_conflict": "article_id,topic_id"},
                   json={"article_id": article_id, "topic_id": topic_id, "score": round(score, 3)},
                   headers={"Prefer": "resolution=ignore-duplicates"})

    def touch_topic(self, topic_id, seen):
        self._call("PATCH", "topics", params={"id": f"eq.{topic_id}", "last_seen_at": f"lt.{seen}"}, json={"last_seen_at": seen})

    def apply_retention(self):
        return self._call("POST", "rpc/apply_retention", json={}).json()

    def page(self, table, offset):
        return self._call("GET", table, params={"select": "*", "order": "id", "offset": offset, "limit": 1000}).json()

    def restore(self, table, rows):
        # Hanya menambahkan baris yang hilang; data yang ada tidak ditimpa.
        self._call("POST", table, params={"on_conflict": "id"}, json=rows, headers={"Prefer": "resolution=ignore-duplicates"})
