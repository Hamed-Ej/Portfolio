"""Tests for the uptime/downtime monitor (heartbeat + gap detection).

Run from backend/:  python -m unittest discover -s tests -v
"""
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier
from unittest.mock import patch

from app import monitor
from app.extensions import db
from app.models import Downtime, MetricSample, ServerState
from tests.app_fixture import make_test_app


class MonitorTestCase(unittest.TestCase):
    def setUp(self):
        self.app = make_test_app(self)
        self.enterContext(patch.object(monitor, "_prev_raw", None))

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
        self.enterContext(patch.object(monitor, "TOUCH_THROTTLE", timedelta(0)))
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

    def test_simultaneous_workers_record_one_sample(self):
        now = monitor._now()
        ready = Barrier(2, timeout=5)

        def read_counters():
            # Force both workers to pass the initial "no recent sample" check.
            ready.wait()
            return (100, 50, 20, 1, 200, 300)

        def sample():
            with self.app.app_context():
                monitor._record_metric_sample(now)

        with patch.object(monitor, "_read_raw_counters", read_counters):
            with ThreadPoolExecutor(max_workers=2) as pool:
                tasks = [pool.submit(sample) for _ in range(2)]
                for task in tasks:
                    task.result()
        with self.app.app_context():
            self.assertEqual(MetricSample.query.count(), 1)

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
        with self.app.app_context():
            monitor.on_boot()
            state = db.session.get(ServerState, 1)
            stale = monitor._now() - timedelta(seconds=60)
            state.last_seen_at = stale
            db.session.commit()

            monitor.touch()
            self.assertEqual(Downtime.query.count(), 0)
            self.assertGreater(self._last_seen(), stale)


if __name__ == "__main__":
    unittest.main()
