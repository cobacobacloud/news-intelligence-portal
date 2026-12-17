import trafilatura

def extract_text(fetcher, url):
    """Teks hanya untuk indeks pencarian; tidak disimpan sebagai artikel."""
    status, _, body = fetcher.get(url)
    if status != 200:
        return None
    return trafilatura.extract(body, include_comments=False)
