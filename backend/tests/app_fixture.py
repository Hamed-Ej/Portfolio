import tempfile
from pathlib import Path

from app import create_app
from app.auth import hash_password
from app.extensions import db

_TEST_HASH = hash_password("test-password")


def make_test_app(case):
    """Give each test a new database without changing process-wide configuration."""
    root = Path(case.enterContext(tempfile.TemporaryDirectory()))
    database = root / "test.db"
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "test-secret-that-is-definitely-long-enough-123456",
        "JWT_SECRET": "test-jwt-secret-that-is-also-long-enough-123456",
        "SQLALCHEMY_DATABASE_URI": f"sqlite:///{database.as_posix()}",
        "SQLALCHEMY_ENGINE_OPTIONS": {},
        "UPLOAD_FOLDER": root / "uploads",
        "MONITOR_HEARTBEAT_SECONDS": 0,
        "ADMIN_USERNAME": "admin",
        "ADMIN_PASSWORD_HASH": _TEST_HASH,
        "COOKIE_SECURE": False,
    })
    with app.app_context():
        case.addCleanup(db.engine.dispose)
        case.assertEqual(Path(db.engine.url.database).resolve(), database.resolve())
    return app
