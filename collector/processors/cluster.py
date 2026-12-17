"""Mengelompokkan berita berjudul mirip (satu bahasa, selisih maks. 72 jam). Berbasis kata, bukan pemahaman makna."""
import re
from datetime import datetime, timedelta

STOP = set("""yang dan di ke dari untuk dengan pada ini itu akan dalam tidak ada juga bisa usai saat kata soal jadi
the a an and of to in on for with at by from as is are was were be has have after over says said new its his her their
indonesia indonesian news""".split())
WINDOW = timedelta(hours=72)

def tokens(title):
    return {w for w in re.findall(r"[a-z0-9]+", title.lower()) if len(w) > 2 and w not in STOP}

def similarity(a, b):
    shared = a & b
    score = len(shared) / len(a | b) if shared else 0
    return score if (len(shared) >= 3 and score >= 0.25) or (len(shared) >= 2 and score >= 0.5) else 0

def when(article):
    return datetime.fromisoformat((article["published_at"] or article["fetched_at"]).replace("Z", "+00:00"))

def cluster(repo):
    """Topik baru hanya dibuat bila minimal dua media. Aman dijalankan berulang."""
    items = sorted(repo.recent_articles(), key=when)
    for a in items:
        a["tok"] = tokens(a["title"])
        links = a.get("article_topics") or []
        a["topic"] = links[0]["topic_id"] if links else None
    linked = 0
    for a in items:
        if a["topic"]:
            continue
        best, score = None, 0
        for b in items:
            if b is a or b["language"] != a["language"] or abs(when(a) - when(b)) > WINDOW:
                continue
            if not b["topic"] and b["source_id"] == a["source_id"]:
                continue
            s = similarity(a["tok"], b["tok"])
            if s > score:
                best, score = b, s
        if not best:
            continue
        if not best["topic"]:
            first = min(a, best, key=when)
            best["topic"] = repo.create_topic(first, max(when(a), when(best)).isoformat())
            repo.link(best["id"], best["topic"], score)
            linked += 1
        a["topic"] = best["topic"]
        repo.link(a["id"], a["topic"], score)
        repo.touch_topic(a["topic"], when(a).isoformat())
        linked += 1
    return linked
