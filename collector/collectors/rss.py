import feedparser

def read_feed(fetcher, feed):
    """Kembalikan (entries, cache). entries None berarti feed tidak berubah (304)."""
    headers = {}
    if feed.get("etag"):
        headers["If-None-Match"] = feed["etag"]
    if feed.get("last_modified"):
        headers["If-Modified-Since"] = feed["last_modified"]
    status, res_headers, body = fetcher.get(feed["feed_url"], headers)
    if status == 304:
        return None, {}
    if status != 200:
        raise ValueError(f"HTTP {status}")
    parsed = feedparser.parse(body)
    if parsed.bozo and not parsed.entries:
        raise ValueError("Feed tidak bisa dibaca")
    return parsed.entries, {"etag": res_headers.get("etag"), "last_modified": res_headers.get("last-modified")}
