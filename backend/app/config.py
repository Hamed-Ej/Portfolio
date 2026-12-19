import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent


def _bool(name: str, default: str) -> bool:
    return os.getenv(name, default).strip().lower() in ("1", "true", "yes", "on")


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
    JWT_SECRET = os.getenv("JWT_SECRET", SECRET_KEY)
    JWT_EXPIRES_HOURS = int(os.getenv("JWT_EXPIRES_HOURS", "168"))
    ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
    ADMIN_PASSWORD_HASH = os.getenv("ADMIN_PASSWORD_HASH", "")
    # Set plain password via ADMIN_PASSWORD env to auto-hash on start if hash not provided
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
    # Browsers only send the session cookies over HTTPS when this is on.
    # Set COOKIE_SECURE=0 for plain http://localhost development.
    COOKIE_SECURE = _bool("COOKIE_SECURE", "1")
    _default_db = f"sqlite:///{(BASE_DIR / 'instance' / 'blog.db').as_posix()}"
    DATABASE_URL = os.getenv("DATABASE_URL", _default_db)
    # Resolve relative sqlite path to absolute based on BASE_DIR
    if DATABASE_URL.startswith("sqlite:///") and not DATABASE_URL.startswith("sqlite:////"):
        rel = DATABASE_URL.replace("sqlite:///", "", 1)
        # if not absolute (contains : or starts with /), make absolute
        if not (":" in rel or rel.startswith("/")):
            abs_path = (BASE_DIR / rel).resolve().as_posix()
            DATABASE_URL = f"sqlite:///{abs_path}"
    # Normalize postgres url for sqlalchemy if needed
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
    SQLALCHEMY_DATABASE_URI = DATABASE_URL
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"connect_args": {"check_same_thread": False}} if SQLALCHEMY_DATABASE_URI.startswith("sqlite") else {}
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "https://ejbari.me,https://www.ejbari.me,http://localhost:3000").split(",") if o.strip()]
    # Absolute on purpose: Flask resolves relative paths passed to
    # send_from_directory() against app.root_path while uploads are written
    # relative to the process CWD, so a relative value would 404 when served.
    _upload = Path(os.getenv("UPLOAD_FOLDER", str(BASE_DIR / "instance" / "uploads")))
    UPLOAD_FOLDER = _upload if _upload.is_absolute() else (BASE_DIR / _upload).resolve()
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_UPLOAD_MB", "10")) * 1024 * 1024
    # Server-monitor heartbeat (seconds): an in-process thread stamps
    # last_seen_at on this cadence so uptime tracking does not depend on someone
    # having the admin dashboard open. Set to 0 to disable.
    MONITOR_HEARTBEAT_SECONDS = float(os.getenv("MONITOR_HEARTBEAT_SECONDS", "30"))
    # Login throttling (shared through the database, so both gunicorn workers agree).
    # Per-IP counts are a coarse global cap: Flask only ever sees the Next.js
    # proxy as the peer, so a client cannot dodge the per-username budget.
    LOGIN_WINDOW_MINUTES = int(os.getenv("LOGIN_WINDOW_MINUTES", "15"))
    LOGIN_MAX_PER_IP = int(os.getenv("LOGIN_MAX_PER_IP", "50"))
    LOGIN_MAX_PER_USER = int(os.getenv("LOGIN_MAX_PER_USER", "10"))


_INSECURE_SECRETS = {"", "dev-secret-change-me", "changeme", "change-me", "secret"}


def validate_config(app):
    """Refuse to boot with fallback or short secrets unless explicitly allowed.

    Local development and CI set ALLOW_INSECURE_SECRETS=1; production does not,
    so a missing/placeholder secret fails loudly instead of signing forgeable
    cookies.
    """
    if os.getenv("ALLOW_INSECURE_SECRETS", "0").strip().lower() in ("1", "true", "yes", "on"):
        return
    problems = []
    for name in ("SECRET_KEY", "JWT_SECRET"):
        value = app.config.get(name) or ""
        if value in _INSECURE_SECRETS or len(value) < 32:
            problems.append(f"{name} must be a random value of at least 32 characters")
    if problems:
        raise RuntimeError(
            "insecure configuration: "
            + "; ".join(problems)
            + ". Generate one with: python -c \"import secrets;print(secrets.token_urlsafe(48))\""
            + " (or set ALLOW_INSECURE_SECRETS=1 for local development only)"
        )
