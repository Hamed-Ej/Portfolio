from datetime import datetime, timezone
from .extensions import db


def utcnow():
    return datetime.now(timezone.utc)


def iso_utc(dt):
    """Serialize naive UTC datetimes with an explicit +00:00 offset for JS Date()."""
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()


class Post(db.Model):
    __tablename__ = "posts"
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(80), unique=True, nullable=False, index=True)
    title = db.Column(db.String(120), nullable=False)
    excerpt = db.Column(db.String(300), nullable=False, default="")
    content_md = db.Column(db.Text, nullable=False, default="")
    content_html = db.Column(db.Text, nullable=False, default="")
    cover_image = db.Column(db.String(500), nullable=True)
    lang = db.Column(db.String(5), nullable=False, default="en", server_default="en")  # en | fa
    status = db.Column(db.String(20), nullable=False, default="draft")  # draft | published
    published_at = db.Column(db.DateTime, nullable=True, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=utcnow, onupdate=utcnow)

    def to_dict(self, include_content=True):
        d = {
            "id": self.id,
            "slug": self.slug,
            "title": self.title,
            "excerpt": self.excerpt,
            "cover_image": self.cover_image,
            "lang": self.lang or "en",
            "status": self.status,
            "published_at": iso_utc(self.published_at),
            "created_at": iso_utc(self.created_at),
            "updated_at": iso_utc(self.updated_at),
        }
        if include_content:
            d["content_md"] = self.content_md
            d["content_html"] = self.content_html
        return d


class ServerState(db.Model):
    """Single-row heartbeat state (id=1): when the API last booted and was last seen alive.

    Comparing last_seen_at at boot against boot time reveals downtime that
    happened while the process was not running to record it.
    """
    __tablename__ = "server_state"
    id = db.Column(db.Integer, primary_key=True)
    boot_at = db.Column(db.DateTime, nullable=True)
    last_seen_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)


class Downtime(db.Model):
    """A window where the API was unreachable, detected at the next boot."""
    __tablename__ = "downtimes"
    id = db.Column(db.Integer, primary_key=True)
    started_at = db.Column(db.DateTime, nullable=False, index=True)
    ended_at = db.Column(db.DateTime, nullable=False, index=True)


class BootEvent(db.Model):
    """One row per API boot (workers booting together are deduped in monitor.on_boot)."""
    __tablename__ = "boot_events"
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow, index=True)


class RevokedToken(db.Model):
    """One row per logged-out JWT, so logout actually invalidates the token.

    Shared through the database (not per-process memory), so it works with
    multiple gunicorn workers.
    """

    __tablename__ = "revoked_tokens"
    jti = db.Column(db.String(64), primary_key=True)
    expires_at = db.Column(db.DateTime, nullable=False, index=True)


class LoginAttempt(db.Model):
    """Failed login timestamps, used by the database-backed throttling in throttle.py."""

    __tablename__ = "login_attempts"
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(160), nullable=False, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow, index=True)


class MetricSample(db.Model):
    """Periodic host/container vitals snapshot for 1h/24h btop history charts."""

    __tablename__ = "metric_samples"
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow, index=True)
    cpu_pct = db.Column(db.Float, nullable=True)
    mem_pct = db.Column(db.Float, nullable=True)
    load_1m = db.Column(db.Float, nullable=True)
    rx_bps = db.Column(db.Float, nullable=True)
    tx_bps = db.Column(db.Float, nullable=True)

    def to_dict(self):
        return {
            "t": iso_utc(self.created_at),
            "cpu_pct": self.cpu_pct,
            "mem_pct": self.mem_pct,
            "load_1m": self.load_1m,
            "rx_bps": self.rx_bps,
            "tx_bps": self.tx_bps,
        }
