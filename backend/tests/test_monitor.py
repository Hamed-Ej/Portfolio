"""Tests for the uptime/downtime monitor (heartbeat + gap detection).

Run from backend/:  python -m unittest discover -s tests -v
"""
import os
import tempfile
import time
import unittest
from datetime import timedelta
from pathlib import Path

_TMPDIR = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
os.environ["SECRET_KEY"] = "test-secret-that-is-definitely-long-enough-123456"
os.environ["JWT_SECRET"] = "test-jwt-secret-that-is-also-long-enough-123456"
os.environ["ADMIN_PASSWORD"] = "test-password"
os.environ["ALLOW_INSECURE_SECRETS"] = "1"
os.environ["COOKIE_SECURE"] = "0"
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_TMPDIR.name, 'test.db').as_posix()}"
os.environ["UPLOAD_FOLDER"] = str(Path(_TMPDIR.name, "uploads"))
# Disable the automatic thread in create_app(); tests start it explicitly with
# a short interval so the suite stays fast and deterministic.
os.environ["MONITOR_HEARTBEAT_SECONDS"] = "0"

from app import create_app  # noqa: E402
from app import monitor  # noqa: E402
from app.extensions import db  # noqa: E402
from app.models import Downtime, ServerState  # noqa: E402


class MonitorTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls._orig_throttle = monitor.TOUCH_THROTTLE
        cls._orig_interval = cls.app.config.get("MONITOR_HEARTBEAT_SECONDS")

    @classmethod
    def tearDownClass(cls):
        with cls.app.app_context():
            db.session.remove()
            db.engine.dispose()
        _TMPDIR.cleanup()

    def setUp(self):
        self.app.config["MONITOR_HEARTBEAT_SECONDS"] = 0
        with self.app.app_context():
            db.drop_all()
            db.create_all()
            monitor._prev_raw = None

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
        monitor.TOUCH_THROTTLE = self._orig_throttle
        self.app.config["MONITOR_HEARTBEAT_SECONDS"] = self._orig_interval

    def _last_seen(self):
        with self.app.app_context():
            db.session.remove()
            state = db.session.get(ServerState, 1)
            return state.last_seen_at if state else None

    def test_restart_after_fresh_heartbeat_is_not_downtime(self):
        """The old false positive: idle evening, then a deploy restarts the API."""
        with self.app.app_context():
            monitor.on_boot()
            state = db.session.get(ServerState, 1)
            state.last_seen_at = monitor._now() - timedelta(seconds=20)
            db.session.commit()

            monitor.on_boot()
            self.assertEqual(Downtime.query.count(), 0)

    def test_restart_after_real_outage_records_downtime(self):
        with self.app.app_context():
            monitor.on_boot()
            state = db.session.get(ServerState, 1)
            outage_start = monitor._now() - timedelta(hours=22, minutes=30)
            state.last_seen_at = outage_start
            db.session.commit()

            before_boot = monitor._now()
            monitor.on_boot()

            rows = Downtime.query.all()
            self.assertEqual(len(rows), 1)
            self.assertEqual(rows[0].started_at, outage_start)
            self.assertGreaterEqual(rows[0].ended_at, before_boot)

    def test_heartbeat_keeps_last_seen_fresh_without_http_traffic(self):
        monitor.TOUCH_THROTTLE = timedelta(seconds=0)
        self.app.config["MONITOR_HEARTBEAT_SECONDS"] = 0.05
        with self.app.app_context():
            monitor.on_boot()
            initial = db.session.get(ServerState, 1).last_seen_at

        thread, stop = monitor.start_heartbeat(self.app)
        try:
            self.assertIsNotNone(thread)
            self.assertTrue(thread.daemon)
            advanced = False
            deadline = time.monotonic() + 3
            while time.monotonic() < deadline:
                time.sleep(0.05)
                if self._last_seen() > initial:
                    advanced = True
                    break
            self.assertTrue(advanced, "heartbeat never advanced last_seen_at")

            # A restart right after a heartbeat must not invent downtime.
            with self.app.app_context():
                monitor.on_boot()
                self.assertEqual(Downtime.query.count(), 0)
        finally:
            stop.set()
            thread.join(timeout=2)

    def test_heartbeat_interval_can_be_disabled(self):
        self.app.config["MONITOR_HEARTBEAT_SECONDS"] = 0
        thread, stop = monitor.start_heartbeat(self.app)
        self.assertIsNone(thread)
        self.assertIsNone(stop)

    def test_touch_records_freeze_gap(self):
        """A frozen VM resumes without a boot; the next touch sees the gap."""
        with self.app.app_context():
            monitor.on_boot()
            state = db.session.get(ServerState, 1)
            stale = monitor._now() - timedelta(hours=2)
            state.last_seen_at = stale
            db.session.commit()

            monitor.touch()

            rows = Downtime.query.all()
            self.assertEqual(len(rows), 1)
            self.assertEqual(rows[0].started_at, stale)
            self.assertGreater(rows[0].ended_at, stale)
            self.assertGreater(self._last_seen(), stale)

    def test_touch_ignores_short_restart_gap(self):
        monitor.TOUCH_THROTTLE = timedelta(seconds=15)
        with self.app.app_context():
            monitor.on_boot()
            state = db.session.get(ServerState, 1)
            state.last_seen_at = monitor._now() - timedelta(seconds=60)
            db.session.commit()

            monitor.touch()
            self.assertEqual(Downtime.query.count(), 0)


if __name__ == "__main__":
    unittest.main()
