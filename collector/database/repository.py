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
