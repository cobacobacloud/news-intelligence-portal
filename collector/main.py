import logging, sys
from datetime import datetime, timezone

from collectors.rss import read_feed
from config.settings import Settings
from database.repository import Repository
from extractors.article import extract_text
from extractors.http import Fetcher
from processors.cluster import cluster
from processors.normalize import normalize

log = logging.getLogger("nip")

def now():
    return datetime.now(timezone.utc).isoformat()

def process_feed(repo, fetcher, source, feed, settings):
    row = {"source_id": source["id"], "feed_id": feed["id"], "started_at": now(),
           "found": 0, "inserted": 0, "duplicates": 0}
    errors, cache = [], {}
    try:
        entries, cache = read_feed(fetcher, feed)
        for entry in (entries or [])[: settings.max_items]:
            article = normalize(entry)
            if not article:
                continue
            row["found"] += 1
            try:
                article_id = repo.insert_article({**article, "source_id": source["id"],
                    "category_id": feed["category_id"], "language": source["language"]})
            except Exception as e:
                errors.append(str(e))
                continue
            if not article_id:
                row["duplicates"] += 1
                continue
            row["inserted"] += 1
            if settings.extract and source["allow_extraction"]:
                try:
                    text = extract_text(fetcher, article["url"])
                    if text:
                        repo.set_body(article_id, text)
                except Exception as e:
                    log.warning("Ekstraksi gagal %s: %s", article["url"], e)
        row["status"] = "partial" if errors else "success"
    except Exception as e:
        errors.append(str(e))
        row["status"] = "failed"
    row.update(finished_at=now(), error_message="; ".join(errors[:3])[:1000] or None)
    # Cache hanya disimpan bila semua item tersimpan, supaya yang gagal diambil ulang.
    repo.update_feed(feed["id"], {**({} if errors else cache), "last_status": row["status"]})
    repo.log(row)
    return row

def run(repo, fetcher, settings):
    results = []
    for source in repo.active_sources():
        for feed in source["source_feeds"]:
            try:
                r = process_feed(repo, fetcher, source, feed, settings)
                log.info("%s: %s, ditemukan %s, baru %s, duplikat %s %s", source["name"], r["status"],
                         r["found"], r["inserted"], r["duplicates"], r["error_message"] or "")
                results.append(r["status"])
            except Exception as e:  # satu sumber gagal tidak menghentikan lainnya
                log.error("%s: %s", source["name"], e)
                results.append("failed")
    return results

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    logging.getLogger("httpx").setLevel(logging.WARNING)
    cfg = Settings()
    repository = Repository(cfg)
    statuses = run(repository, Fetcher(cfg), cfg)
    try:
        log.info("Topik: %s artikel dikelompokkan", cluster(repository))
    except Exception as e:  # berita tetap tersimpan walau pengelompokan gagal
        log.error("Pengelompokan gagal: %s", e)
    if not statuses:
        log.warning("Tidak ada sumber aktif")
    try:
        log.info("Retensi: %s berita lama dihapus", repository.apply_retention())
    except Exception as e:
        log.error("Retensi gagal: %s", e)
    sys.exit(1 if statuses and all(s == "failed" for s in statuses) else 0)
