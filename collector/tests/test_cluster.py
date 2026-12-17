from processors.cluster import cluster

def art(i, source, title, lang="en"):
    return {"id": i, "source_id": source, "title": title, "language": lang,
            "published_at": "2026-12-17T01:00:00+00:00", "fetched_at": "2026-12-17T01:00:00+00:00"}

class Repo:
    def __init__(self, rows):
        self.rows, self.links, self.topics = rows, {}, 0
    def recent_articles(self):
        return [{**r, "article_topics": [{"topic_id": self.links[r["id"]]}] if r["id"] in self.links else []} for r in self.rows]
    def create_topic(self, *_):
        self.topics += 1
        return self.topics
    def link(self, a, t, _): self.links[a] = t
    def touch_topic(self, *_): pass

def test_dua_media_digabung_dan_aman_diulang():
    repo = Repo([art(1, "a", "Flood hits Jakarta suburbs overnight"), art(2, "b", "Jakarta suburbs flood after overnight rain"),
                 art(3, "b", "Central bank holds interest rate"), art(4, "a", "Banjir Jakarta rendam rumah warga", "id")])
    assert cluster(repo) == 2
    assert repo.links == {1: 1, 2: 1}
    assert cluster(repo) == 0 and repo.topics == 1
