"""HTTP sopan dan aman: robots.txt, jeda per domain, retry, batas ukuran, anti-SSRF."""
import ipaddress, socket, time
from urllib.parse import urljoin, urlsplit
from urllib.robotparser import RobotFileParser
import httpx

MAX_BYTES = 5_000_000

def assert_public(url):
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise ValueError(f"URL tidak diizinkan: {url}")
    for info in socket.getaddrinfo(parts.hostname, None):
        if not ipaddress.ip_address(info[4][0].split("%")[0]).is_global:
            raise ValueError(f"Alamat internal ditolak: {parts.hostname}")

class Fetcher:
    def __init__(self, settings):
        self.s = settings
        self.client = httpx.Client(timeout=settings.timeout, headers={"User-Agent": settings.agent})
        self.last_hit, self.robots = {}, {}

    def _request(self, url, headers):
        for attempt in range(1, self.s.retries + 1):
            host = urlsplit(url).hostname
            time.sleep(max(0, self.last_hit.get(host, 0) + self.s.delay - time.monotonic()))
            self.last_hit[host] = time.monotonic()
            try:
                with self.client.stream("GET", url, headers=headers) as res:
                    if res.status_code == 429 or res.status_code >= 500:
                        raise httpx.TransportError(f"HTTP {res.status_code}")
                    body = bytearray()
                    for chunk in res.iter_bytes():
                        body += chunk
                        if len(body) > MAX_BYTES:
                            raise ValueError("Respons terlalu besar")
                    return res.status_code, res.headers, bytes(body)
            except httpx.TransportError:
                if attempt >= self.s.retries:
                    raise
                time.sleep(2 ** attempt)
        raise ValueError("MAX_RETRIES harus minimal 1")

    def allowed(self, url):
        parts = urlsplit(url)
        root = f"{parts.scheme}://{parts.netloc}"
        if root not in self.robots:
            status, _, body = self.get(root + "/robots.txt", check_robots=False)
            rules = RobotFileParser()
            if status in (401, 403):
                rules.parse(["User-agent: *", "Disallow: /"])
            else:
                rules.parse(body.decode("utf-8", "ignore").splitlines() if status == 200 else [])
            self.robots[root] = rules
        return self.robots[root].can_fetch(self.s.agent, url)

    def get(self, url, headers=None, check_robots=True):
        for _ in range(6):  # redirect diperiksa satu per satu
            assert_public(url)
            if check_robots and not self.allowed(url):
                raise PermissionError(f"Ditolak robots.txt: {url}")
            status, res_headers, body = self._request(url, headers or {})
            if status in (301, 302, 303, 307, 308):
                url = urljoin(url, res_headers["location"])
                continue
            return status, res_headers, body
        raise ValueError("Terlalu banyak redirect")
