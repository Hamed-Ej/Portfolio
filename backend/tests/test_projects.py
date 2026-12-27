"""Tests for GitHub pinned-repository fetching/parsing on the Projects API."""
import time
import unittest
from unittest import mock

from app import projects

PINNED_HTML = """
<div class="js-pinned-items-reorder-container">
  <h2 class="f4 mb-2 text-normal">Pinned</h2>
  <ol class="d-flex flex-wrap list-style-none gutter-condensed mb-2 js-pinned-items-reorder-list">
    <li class="tmp-mb-3 d-flex pinned-item-list-item js-pinned-item-list-item">
      <div class="Box d-flex tmp-p-3 width-full public source">
        <a href="/Hamed-Ej/Portfolio" class="Link mr-1 text-bold wb-break-word">
          <span class="repo">Portfolio</span>
        </a>
        <p class="pinned-item-desc color-fg-muted text-small mt-2 mb-0">

        </p>
        <p class="mb-0 mt-2 f6 color-fg-muted">
          <span class="tmp-mr-3 d-inline-block">
            <span class="repo-language-color" style="background-color: #3178c6"></span>
            <span itemprop="programmingLanguage">TypeScript</span>
          </span>
        </p>
      </div>
    </li>
    <li class="tmp-mb-3 d-flex pinned-item-list-item js-pinned-item-list-item">
      <div class="Box d-flex tmp-p-3 width-full public source">
        <a href="/Hamed-Ej/rpdf" class="Link mr-1 text-bold wb-break-word">
          <span class="repo">rpdf</span>
        </a>
        <p class="pinned-item-desc color-fg-muted text-small mt-2 mb-0">
          A fast, minimal, native PDF reader &amp; <strong>more</strong>
        </p>
        <p class="mb-0 mt-2 f6 color-fg-muted">
          <span class="tmp-mr-3 d-inline-block">
            <span itemprop="programmingLanguage">Rust</span>
          </span>
        </p>
      </div>
    </li>
    <li class="tmp-mb-3 d-flex pinned-item-list-item js-pinned-item-list-item">
      <div class="Box d-flex tmp-p-3 width-full public source">
        <a href="/Hamed-Ej/other-repo" class="Link mr-1 text-bold wb-break-word">
          <span class="repo">other-repo</span>
        </a>
        <p class="pinned-item-desc color-fg-muted text-small mt-2 mb-0"></p>
        <p class="mb-0 mt-2 f6 color-fg-muted">
          <span itemprop="programmingLanguage">Go</span>
        </p>
      </div>
    </li>
  </ol>
</div>
"""


class ProjectsTestCase(unittest.TestCase):
    def setUp(self):
        with projects._cache_lock:
            projects._cache.update(username=None, projects=None, fetched_at=0.0)
        self._orig_ttl = projects.CACHE_TTL_SECONDS
        projects.CACHE_TTL_SECONDS = 600

    def tearDown(self):
        projects.CACHE_TTL_SECONDS = self._orig_ttl
        with projects._cache_lock:
            projects._cache.update(username=None, projects=None, fetched_at=0.0)

    def test_parse_pinned_repos_preserves_order_and_fields(self):
        repos = projects.parse_pinned_repos(PINNED_HTML, "Hamed-Ej")
        self.assertEqual(
            [r["name"] for r in repos], ["Portfolio", "rpdf", "other-repo"]
        )
        self.assertEqual(repos[0]["desc"], "")
        self.assertEqual(repos[0]["language"], "TypeScript")
        self.assertEqual(repos[0]["url"], "https://github.com/Hamed-Ej/Portfolio")
        self.assertEqual(
            repos[1]["desc"], "A fast, minimal, native PDF reader & more"
        )
        self.assertEqual(repos[1]["language"], "Rust")

    def test_fetch_pinned_projects_fills_descriptions(self):
        with mock.patch.object(projects, "_fetch_html", return_value=PINNED_HTML):
            result = projects.fetch_pinned_projects("Hamed-Ej")
        self.assertEqual(
            [p["name"] for p in result], ["Portfolio", "rpdf", "other-repo"]
        )
        self.assertIn("Next.js", result[0]["desc"])
        self.assertEqual(
            result[1]["desc"], "A fast, minimal, native PDF reader & more"
        )
        self.assertEqual(result[2]["desc"], "Go project on GitHub.")
        for item in result:
            self.assertTrue(item["url"].startswith("https://github.com/Hamed-Ej/"))

    def test_organization_pin_preserves_owner_and_avoids_personal_description(self):
        html = PINNED_HTML.replace("/Hamed-Ej/Portfolio", "/Other-Org/Portfolio")
        with mock.patch.object(projects, "_fetch_html", return_value=html):
            pin = projects.fetch_pinned_projects("Hamed-Ej")[0]
        self.assertEqual(pin["url"], "https://github.com/Other-Org/Portfolio")
        self.assertEqual(pin["desc"], "TypeScript project on GitHub.")

    def test_get_pinned_projects_caches_and_refreshes_after_ttl(self):
        calls = []

        def fake_fetch(url):
            calls.append(url)
            return PINNED_HTML

        with mock.patch.object(projects, "_fetch_html", side_effect=fake_fetch):
            first = projects.get_pinned_projects("Hamed-Ej")
            second = projects.get_pinned_projects("Hamed-Ej")
            self.assertEqual(len(calls), 1)
            self.assertEqual(first, second)

            with projects._cache_lock:
                projects._cache["fetched_at"] = time.monotonic() - 601
            projects.get_pinned_projects("Hamed-Ej")
            self.assertEqual(len(calls), 2)

    def test_get_pinned_projects_serves_stale_cache_when_github_fails(self):
        with mock.patch.object(projects, "_fetch_html", return_value=PINNED_HTML):
            fresh = projects.get_pinned_projects("Hamed-Ej")
        with projects._cache_lock:
            projects._cache["fetched_at"] = time.monotonic() - 601
        with mock.patch.object(
            projects, "_fetch_html", side_effect=OSError("network down")
        ) as fetch:
            stale = projects.get_pinned_projects("Hamed-Ej")
            self.assertEqual(projects.get_pinned_projects("Hamed-Ej"), fresh)
            fetch.assert_called_once()
            self.assertEqual(projects.get_pinned_projects("Hamed-Ej", force=True), fresh)
            self.assertEqual(fetch.call_count, 2)
        self.assertEqual(stale, fresh)

    def test_get_pinned_projects_falls_back_when_no_cache_and_github_fails(self):
        with mock.patch.object(
            projects, "_fetch_html", side_effect=OSError("network down")
        ) as fetch:
            result = projects.get_pinned_projects("Hamed-Ej")
            self.assertEqual(projects.get_pinned_projects("Hamed-Ej"), result)
            fetch.assert_called_once()
            with projects._cache_lock:
                projects._cache["retry_at"] = time.monotonic() - 1
            projects.get_pinned_projects("Hamed-Ej")
            self.assertEqual(fetch.call_count, 2)
        self.assertEqual(result[0]["name"], "Portfolio")
        self.assertEqual(result, projects.FALLBACK_PROJECTS)

    def test_get_pinned_projects_falls_back_on_unexpected_page(self):
        with mock.patch.object(
            projects, "_fetch_html", return_value="<html>no pins here</html>"
        ):
            result = projects.get_pinned_projects("Hamed-Ej")
        self.assertEqual(result, projects.FALLBACK_PROJECTS)


if __name__ == "__main__":
    unittest.main()
