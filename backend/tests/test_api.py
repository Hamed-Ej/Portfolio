from datetime import datetime, timedelta, timezone
from io import BytesIO
from pathlib import Path
import unittest
from unittest.mock import patch

from sqlalchemy.exc import OperationalError

from app import throttle
from app.auth import ph, verify_password
from app.extensions import db
from app.models import Post
from app.routes import blog
from tests.app_fixture import make_test_app


class ApiTestCase(unittest.TestCase):
    def setUp(self):
        self.app = make_test_app(self)
        self.client = self.app.test_client()

    def login(self):
        result = self.client.post("/api/admin/login", json={
            "username": "admin", "password": "test-password",
        })
        self.assertEqual(result.status_code, 200)
        return {"X-CSRF-Token": self.client.get_cookie("csrf_token").value}

    def test_password_verification_rejects_wrong_and_malformed_hashes(self):
        good = ph.hash("right-password")
        self.assertTrue(verify_password(good, "right-password"))
        self.assertFalse(verify_password(good, "wrong-password"))
        self.assertFalse(verify_password("not-an-argon2-hash", "right-password"))

    def test_admin_rejects_slug_over_column_limit(self):
        headers = self.login()
        for slug in ("a" * 81, "a" * 80):
            with self.subTest(length=len(slug)):
                result = self.client.post(
                    "/api/admin/posts",
                    json={"title": "Valid title", "slug": slug, "content_md": "body"},
                    headers=headers,
                )
                self.assertEqual(result.status_code, 400 if len(slug) > 80 else 201)

    def test_readiness_checks_database_separately_from_liveness(self):
        self.assertEqual(self.client.get("/readyz").status_code, 200)
        with patch.object(db.session, "execute", side_effect=OperationalError("", {}, Exception())):
            with self.assertLogs(self.app.logger, level="ERROR"):
                self.assertEqual(self.client.get("/readyz").status_code, 503)
            self.assertEqual(self.client.get("/healthz").status_code, 200)

    def test_public_pagination_bounds(self):
        with self.app.app_context():
            db.session.add_all([
                Post(title=f"Post {i}", slug=f"post-{i}", status="published")
                for i in range(102)
            ])
            db.session.add(Post(title="Hidden", slug="hidden", status="draft"))
            db.session.commit()
        for query in ("limit=-1", "offset=-1", "offset=9223372036854775808", "limit=bad"):
            with self.subTest(query=query):
                self.assertEqual(self.client.get(f"/api/posts?{query}").status_code, 400)
        page = self.client.get("/api/posts?limit=101").get_json()
        self.assertEqual(len(page), 100)
        self.assertEqual(page[0]["slug"], "post-101")
        self.assertEqual(len(self.client.get("/api/posts?offset=100").get_json()), 2)

    def test_markdown_parser_is_local_to_each_render(self):
        with patch.object(blog, "Cleaner", wraps=blog.Cleaner) as cleaner:
            for title in ("First", "Second"):
                rendered = blog.md_to_html(f"## {title}\n\n<script>demo()</script>")
                self.assertIn(title, rendered)
                self.assertNotIn("<script>", rendered)
            self.assertEqual(cleaner.call_count, 2)

    def test_dotted_upload_round_trip(self):
        headers = self.login()
        result = self.client.post("/api/admin/upload", headers=headers, data={
            "file": (BytesIO(b"\x89PNG\r\n\x1a\n" + b"0" * 32), "a..b.png"),
        })
        self.assertEqual(result.status_code, 200)
        url = result.get_json()["url"]
        with self.client.get(url) as downloaded:
            self.assertEqual(downloaded.status_code, 200)
            self.assertIn(b"PNG", downloaded.data)
        self.assertEqual(self.client.delete("/api/admin" + url, headers=headers).status_code, 200)
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_unavailable_directory_is_not_an_empty_library(self):
        self.login()
        self.assertEqual(self.client.get("/api/admin/uploads").get_json(), [])
        with patch.object(Path, "iterdir", side_effect=PermissionError()):
            with self.assertLogs(self.app.logger, level="ERROR"):
                self.assertEqual(self.client.get("/api/admin/uploads").status_code, 503)
            dashboard = self.client.get("/api/admin/dashboard").get_json()
            self.assertIsNone(dashboard["site"]["uploads_count"])
            self.assertIsNone(dashboard["site"]["uploads_bytes"])

    def test_long_throttle_window_and_remaining_wait(self):
        self.app.config.update(LOGIN_WINDOW_MINUTES=180, LOGIN_MAX_PER_USER=1, LOGIN_MAX_PER_IP=2)
        start = datetime(2026, 1, 1, tzinfo=timezone.utc)
        with self.app.app_context(), patch.object(throttle, "utcnow", return_value=start) as clock:
            throttle.record_failure("peer", "one")
            clock.return_value = start + timedelta(minutes=130)
            throttle.record_failure("peer", "two")
            self.assertEqual(throttle.retry_after("other", "one"), 50 * 60)
            self.assertEqual(throttle.retry_after("peer", "three"), 50 * 60)
            self.assertEqual(throttle.retry_after("peer", "two"), 180 * 60)
            clock.return_value = start + timedelta(minutes=180)
            self.assertEqual(throttle.retry_after("peer", "one"), 0)
