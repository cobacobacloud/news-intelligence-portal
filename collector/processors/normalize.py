import hashlib, html, re
from datetime import datetime, timezone
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

TRACKING = re.compile(r"^(utm_.*|at_(medium|campaign)|fbclid|gclid|cmp|ocid)$", re.I)

def clean_text(value):
    text = html.unescape(re.sub(r"<[^>]*>", " ", value or ""))
    return " ".join(text.replace("\x00", "").split())

def shorten(text, limit=300):
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + "…"

def canonical_url(url):
    p = urlsplit(url.strip())
    query = urlencode([(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if not TRACKING.match(k)])
    return urlunsplit((p.scheme.lower(), p.netloc.lower(), p.path or "/", query, ""))

def normalize(entry, now=None):
    """Kembalikan baris artikel, atau None bila judul/tautan tidak layak."""
    now = now or datetime.now(timezone.utc)
    title = shorten(clean_text(entry.get("title")), 490)
    url = (entry.get("link") or "").strip()
    if not title or not url.lower().startswith(("http://", "https://")):
        return None
    excerpt = shorten(clean_text(entry.get("summary")))
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    published = min(datetime(*parsed[:6], tzinfo=timezone.utc), now) if parsed else None
    return {
        "title": title, "url": url, "canonical_url": canonical_url(url),
        "excerpt": excerpt or None, "author": clean_text(entry.get("author"))[:200] or None,
        "published_at": published.isoformat() if published else None,
        "content_hash": hashlib.sha256(f"{title}\n{excerpt}".lower().encode()).hexdigest(),
    }
