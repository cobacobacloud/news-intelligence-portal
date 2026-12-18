from backup import TABLES, export, load, restore

class Repo:
    def __init__(self):
        self.saved = {}
    def page(self, table, offset):
        return [{"id": "1", "search_vector": "x"}] if offset == 0 and table == "articles" else []
    def restore(self, table, rows):
        self.saved[table] = rows

def test_bolak_balik(tmp_path):
    f, repo = tmp_path / "b.gz", Repo()
    assert export(repo, f)["articles"] == 1
    restore(repo, f)
    assert repo.saved == {"articles": [{"id": "1"}]} and list(load(f)) == TABLES
