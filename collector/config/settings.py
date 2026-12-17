import os

def env(name, default=None):
    value = os.environ.get(name) or default
    if value is None:
        raise SystemExit(f"Variabel {name} belum diisi")
    return value

class Settings:
    def __init__(self):
        self.url = env("SUPABASE_URL").rstrip("/")
        self.key = env("SUPABASE_SECRET_KEY")
        self.agent = env("COLLECTOR_USER_AGENT", "NIPBot/0.1 (news research portal)")
        self.timeout = float(env("REQUEST_TIMEOUT_SECONDS", "20"))
        self.retries = int(env("MAX_RETRIES", "3"))
        self.delay = float(env("PER_DOMAIN_DELAY_SECONDS", "3"))
        self.max_items = int(env("MAX_ARTICLES_PER_FEED", "50"))
        self.extract = env("ENABLE_EXTRACTION", "false").lower() == "true"
