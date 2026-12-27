"""Database-backed login throttling.

Failed attempts are stored in SQLite so every gunicorn worker shares the same
counters (an in-process Limiter would give each worker its own quota).
"""

from datetime import timedelta, timezone
from math import ceil

from flask import current_app, request

from .extensions import db
from .models import LoginAttempt, utcnow


def client_ip() -> str:
    # Deliberately the socket peer, never X-Forwarded-For: the Next.js proxy
    # forwards that header untouched, so trusting it let a client choose its own
    # bucket. Behind the proxy every request is loopback, which turns the per-IP
    # counter into a global cap; the per-username counter is what actually
    # blocks brute force.
    return (request.remote_addr or "unknown")[:64]


def _keys(ip: str, username: str):
    return [f"ip:{ip}", f"user:{(username or '-').strip().lower()[:80]}"]


def _window():
    return timedelta(minutes=current_app.config["LOGIN_WINDOW_MINUTES"])


def retry_after(ip: str, username: str) -> int:
    """Seconds the caller must wait, or 0 when it may try to log in."""
    cfg = current_app.config
    now = utcnow()
    since = now - _window()
    ip_key, user_key = _keys(ip, username)
    wait = 0
    for key, limit in ((ip_key, cfg["LOGIN_MAX_PER_IP"]), (user_key, cfg["LOGIN_MAX_PER_USER"])):
        if limit <= 0:
            return int(_window().total_seconds())
        # The bucket opens when the Nth most recent failure expires.
        row = (
            db.session.query(LoginAttempt.created_at)
            .filter(LoginAttempt.key == key, LoginAttempt.created_at > since)
            .order_by(LoginAttempt.created_at.desc())
            .offset(limit - 1).first()
        )
        if row:
            blocked_at = row.created_at.replace(tzinfo=timezone.utc)
            wait = max(wait, ceil((blocked_at - since).total_seconds()))
    return wait


def record_failure(ip: str, username: str) -> None:
    now = utcnow()
    for key in _keys(ip, username):
        db.session.add(LoginAttempt(key=key, created_at=now))
    db.session.query(LoginAttempt).filter(
        LoginAttempt.created_at <= now - _window()
    ).delete(synchronize_session=False)
    db.session.commit()


def clear_failures(ip: str, username: str) -> None:
    db.session.query(LoginAttempt).filter(
        LoginAttempt.key.in_(_keys(ip, username))
    ).delete(synchronize_session=False)
    db.session.commit()
