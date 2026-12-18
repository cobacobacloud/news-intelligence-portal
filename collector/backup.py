"""python backup.py export FILE | restore FILE | count FILE"""
import gzip, json, sys

# Urutan mengikuti foreign key.
TABLES = ["categories", "sources", "source_feeds", "articles", "tags", "article_tags", "topics", "article_topics",
          "profiles", "research_projects", "research_articles", "saved_articles", "analysis_results",
          "content_drafts", "app_settings"]
SKIP = ("body_tsv", "search_vector")

def export(repo, path):
    data = {}
    for table in TABLES:
        rows, offset = [], 0
        while True:
            page = repo.page(table, offset)
            if not page:
                break
            rows += [{k: v for k, v in r.items() if k not in SKIP} for r in page]
            offset += len(page)
        data[table] = rows
    with gzip.open(path, "wt", encoding="utf-8") as f:
        json.dump(data, f)
    return {t: len(r) for t, r in data.items()}

def load(path):
    with gzip.open(path, "rt", encoding="utf-8") as f:
        return json.load(f)

def restore(repo, path):
    data = load(path)
    for table in TABLES:
        for i in range(0, len(data[table]), 500):
            repo.restore(table, data[table][i:i + 500])

if __name__ == "__main__":
    action, path = sys.argv[1], sys.argv[2]
    if action == "count":
        print({t: len(r) for t, r in load(path).items()})
    else:
        from config.settings import Settings
        from database.repository import Repository
        repo = Repository(Settings())
        print(export(repo, path) if action == "export" else restore(repo, path) or "Selesai dipulihkan")
