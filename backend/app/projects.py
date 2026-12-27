"""GitHub pinned repositories for the Projects page.

Fetches the public profile page, parses the Pinned section (in pinned order),
and returns the same {name, desc, url} shape the frontend expects. The result
is cached in memory for a few minutes, with the last good result and a static
fallback used when GitHub is unreachable or the page layout changes. Editing
pins on GitHub therefore updates the site on its own - no code change or
deploy needed.
"""
from html.parser import HTMLParser
import logging
import os
import re
import threading
import time
from urllib.request import Request, urlopen

logger = logging.getLogger(__name__)

GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "Hamed-Ej")
# How long a fetched pinned list is served before asking GitHub again.
CACHE_TTL_SECONDS = float(os.getenv("PROJECTS_CACHE_TTL_SECONDS", "600"))
RETRY_SECONDS = 30
FETCH_TIMEOUT_SECONDS = float(os.getenv("PROJECTS_FETCH_TIMEOUT_SECONDS", "10"))

# Pinned repositories that have no GitHub description; keeps their cards useful.
DEFAULT_DESCRIPTIONS = {
    "portfolio": "Personal portfolio and blog: a Next.js frontend with a Flask + SQLite content API, self-hosted on a Freestyle VM.",
    "ai-agent": "A small chat-based function-calling agent with a tiny calculator utility.",
}

# Last-resort list if GitHub is unreachable before the first successful fetch.
FALLBACK_PROJECTS = [
    {
        "name": "Portfolio",
        "desc": "Personal portfolio and blog: a Next.js frontend with a Flask + SQLite content API, self-hosted on a Freestyle VM.",
        "url": "https://github.com/Hamed-Ej/Portfolio",
    },
    {
        "name": "rpdf",
        "desc": "A fast, minimal, native PDF reader for Windows built in Rust with GPUI and hayro.",
        "url": "https://github.com/Hamed-Ej/rpdf",
    },
    {
        "name": "Password-Generator",
        "desc": "A flexible, user-friendly password generator with multiple generation modes, built with Python and Streamlit.",
        "url": "https://github.com/Hamed-Ej/Password-Generator",
    },
    {
        "name": "cli-chat-bot",
        "desc": "A lightweight, terminal-based AI chatbot with streaming responses, token validation, automated conversation summarization, and token usage cost tracking.",
        "url": "https://github.com/Hamed-Ej/cli-chat-bot",
    },
    {
        "name": "ai-agent",
        "desc": "A small chat-based function-calling agent with a tiny calculator utility.",
        "url": "https://github.com/Hamed-Ej/ai-agent",
    },
    {
        "name": "telegram-rate-bot",
        "desc": "Hourly Telegram post of the Iranian free-market dollar (TGJU) and USDT (Exir) rates, deployed as a systemd timer on a Freestyle VM.",
        "url": "https://github.com/Hamed-Ej/telegram-rate-bot",
    },
]

_VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}


class _PinnedReposParser(HTMLParser):
    """Extract the items inside GitHub's pinned-repositories ordered list."""

    def __init__(self, username):
        super().__init__(convert_charrefs=True)
        self.username = username
        self.repos = []
        self._in_list = False
        self._list_depth = 0
        self._item = None
        self._capture_key = None
        self._capture_depth = 0
        self._buf = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set((attrs.get("class") or "").split())

        if not self._in_list:
            if tag == "ol" and "js-pinned-items-reorder-list" in classes:
                self._in_list = True
                self._list_depth = 1
            return

        if self._capture_key is not None:
            if tag in _VOID_TAGS:
                self._buf.append(" ")
            else:
                self._capture_depth += 1
            return

        if tag == "ol":
            self._list_depth += 1
        elif tag == "li" and "pinned-item-list-item" in classes:
            self._item = {"name": "", "desc": "", "language": "", "url": ""}
        elif self._item is not None:
            if tag == "a" and not self._item["url"]:
                href = attrs.get("href") or ""
                # The profile may pin repositories belonging to an organization.
                if re.fullmatch(r"/[A-Za-z0-9-]+/[A-Za-z0-9_.-]+", href):
                    self._item["url"] = f"https://github.com{href}"
            elif tag == "span" and "repo" in classes:
                self._start_capture("name")
            elif tag == "p" and "pinned-item-desc" in classes:
                self._start_capture("desc")
            elif tag == "span" and attrs.get("itemprop") == "programmingLanguage":
                self._start_capture("language")

    def handle_startendtag(self, tag, attrs):
        if self._capture_key is not None:
            self._buf.append(" ")
            return
        if tag in _VOID_TAGS:
            return
        self.handle_starttag(tag, attrs)
        if self._capture_key is not None and self._capture_depth == 1:
            self._finish_capture()

    def _start_capture(self, key):
        self._capture_key = key
        self._capture_depth = 1
        self._buf = []

    def _finish_capture(self):
        text = " ".join("".join(self._buf).split())
        if (
            self._item is not None
            and self._capture_key
            and not self._item.get(self._capture_key)
        ):
            self._item[self._capture_key] = text
        self._capture_key = None
        self._capture_depth = 0
        self._buf = []

    def handle_endtag(self, tag):
        if not self._in_list:
            return
        if self._capture_key is not None:
            self._capture_depth -= 1
            if self._capture_depth <= 0:
                self._finish_capture()
            return
        if tag == "li" and self._item is not None:
            item = self._item
            self._item = None
            name = item.get("name") or (item["url"].rsplit("/", 1)[-1] if item["url"] else "")
            if name:
                item["name"] = name
                if not item["url"]:
                    item["url"] = f"https://github.com/{self.username}/{name}"
                self.repos.append(item)
        elif tag == "ol":
            self._list_depth -= 1
            if self._list_depth <= 0:
                self._in_list = False

    def handle_data(self, data):
        if self._capture_key is not None:
            self._buf.append(data)


def parse_pinned_repos(html, username):
    """Return pinned repo dicts (name, desc, language, url) in page order."""
    parser = _PinnedReposParser(username)
    parser.feed(html)
    parser.close()
    return parser.repos


def _fetch_html(url):
    req = Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; ejbari.me portfolio projects fetcher)",
            "Accept": "text/html,application/xhtml+xml",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    with urlopen(req, timeout=FETCH_TIMEOUT_SECONDS) as resp:
        charset = resp.headers.get_content_charset() or "utf-8"
        return resp.read().decode(charset, errors="replace")


def fetch_pinned_projects(username=None):
    """Fetch and parse the pinned repositories from the public profile page."""
    username = username or GITHUB_USERNAME
    html = _fetch_html(f"https://github.com/{username}")
    repos = parse_pinned_repos(html, username)
    projects = []
    for repo in repos:
        name = repo["name"]
        language = repo.get("language") or ""
        url = repo["url"]
        owner = url.split("/")[-2]
        desc = repo.get("desc")
        if not desc and owner.lower() == username.lower():
            desc = DEFAULT_DESCRIPTIONS.get(name.lower())
        if not desc:
            desc = (
                f"{language} project on GitHub."
                if language
                else f"Project by {owner} on GitHub."
            )
        projects.append(
            {
                "name": name,
                "desc": desc,
                "url": url,
            }
        )
    if not projects:
        raise ValueError("no pinned repositories found on profile page")
    return projects


_cache_lock = threading.Lock()
_cache = {"username": None, "projects": None, "fetched_at": 0.0, "retry_at": 0.0}
_refreshing = set()


def get_pinned_projects(username=None, force=False):
    """Return cached pinned projects, refreshing from GitHub when stale.

    On failure, serve the last good result if we have one, else the static
    fallback, so the Projects page never breaks because GitHub is down.
    """
    username = username or GITHUB_USERNAME
    now = time.monotonic()
    with _cache_lock:
        same_user = _cache["username"] == username
        cached = _cache["projects"] if same_user else None
        fresh = cached is not None and now - _cache["fetched_at"] < CACHE_TTL_SECONDS
        backing_off = same_user and now < _cache["retry_at"]
        if username in _refreshing or (not force and (fresh or backing_off)):
            return cached or FALLBACK_PROJECTS
        _refreshing.add(username)

    try:
        projects = fetch_pinned_projects(username)
        with _cache_lock:
            _cache.update(username=username, projects=projects, fetched_at=time.monotonic(), retry_at=0.0)
        return projects
    except Exception as exc:
        logger.warning("could not fetch pinned repositories: %s", exc)
        with _cache_lock:
            _cache.update(username=username, projects=cached, retry_at=time.monotonic() + RETRY_SECONDS)
        return cached or FALLBACK_PROJECTS
    finally:
        with _cache_lock:
            _refreshing.discard(username)
