"""Database-backed login throttling.

Failed attempts are stored in SQLite so every gunicorn worker shares the same
counters (an in-process Limiter would give each worker its own quota).
"""

from datetime import timedelta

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


def _count(key: str, since) -> int:
    return (
        db.session.query(LoginAttempt)
        .filter(LoginAttempt.key == key, LoginAttempt.created_at >= since)
        .count()
    )


def retry_after(ip: str, username: str) -> int:
    """Seconds the caller must wait, or 0 when it may try to log in."""
    cfg = current_app.config
    window = timedelta(minutes=cfg.get("LOGIN_WINDOW_MINUTES", 15))
    since = utcnow() - window
    ip_key, user_key = _keys(ip, username)
    if _count(ip_key, since) >= cfg.get("LOGIN_MAX_PER_IP", 10):
        return int(window.total_seconds())
    if _count(user_key, since) >= cfg.get("LOGIN_MAX_PER_USER", 30):
        return int(window.total_seconds())
    return 0


def record_failure(ip: str, username: str) -> None:
    now = utcnow()
    for key in _keys(ip, username):
        db.session.add(LoginAttempt(key=key, created_at=now))
    # keep the table tiny: anything older than the largest window is irrelevant
    db.session.query(LoginAttempt).filter(
        LoginAttempt.created_at < now - timedelta(hours=2)
    ).delete(synchronize_session=False)
    db.session.commit()


def clear_failures(ip: str, username: str) -> None:
    db.session.query(LoginAttempt).filter(
        LoginAttempt.key.in_(_keys(ip, username))
    ).delete(synchronize_session=False)
    db.session.commit()
