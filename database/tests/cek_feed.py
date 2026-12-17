"""Memeriksa feed seed: robots.txt, HTTP, dan jumlah item. Tanpa dependensi."""
import sys, urllib.request, urllib.robotparser
import xml.etree.ElementTree as ET
from urllib.parse import urljoin

AGENT = "NIPBot/0.1 (news research portal)"
FEEDS = [
    "https://en.antaranews.com/rss/news.xml",
    "https://feeds.bbci.co.uk/indonesia/rss.xml",
    "https://feeds.bbci.co.uk/news/world/rss.xml",
    "https://www.theguardian.com/world/rss",
]

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=20) as res:
        return res.read(5_000_000)

def check(url):
    robots = urllib.robotparser.RobotFileParser()
    try:
        robots.parse(get(urljoin(url, "/robots.txt")).decode("utf-8", "ignore").splitlines())
        if not robots.can_fetch(AGENT, url):
            return False, "ditolak robots.txt"
    except urllib.error.HTTPError as e:
        if e.code != 404:
            return False, f"robots.txt HTTP {e.code}"
    root = ET.fromstring(get(url))
    items = [e for e in root.iter() if e.tag.split("}")[-1] in ("item", "entry")]
    return bool(items), f"{len(items)} item"

failed = 0
for url in FEEDS:
    try:
        ok, note = check(url)
    except Exception as e:
        ok, note = False, str(e)
    failed += not ok
    print("OK   " if ok else "GAGAL", url, "-", note)
sys.exit(1 if failed else 0)
