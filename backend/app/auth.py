import functools
import hmac
import secrets as _secrets
from datetime import datetime, timedelta, timezone

from flask import request, jsonify, current_app, g
import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

ph = PasswordHasher()

# argon2 hash of a throwaway value. Verifying against it when the username is
# wrong makes both failure paths cost the same, so response timing cannot tell
# an attacker whether the admin username is correct.
DUMMY_HASH = (
    "$argon2id$v=19$m=65536,t=3,p=4$zHNJdi5c2JTYIsk6YWqxaw"
    "$hM4npnvzdlQyAUF9GZS4JtMwZgdeL2nX/1ET+2jQMPM"
)

_MUTATING = ("POST", "PUT", "DELETE", "PATCH")


def hash_password(plain: str) -> str:
    return ph.hash(plain)


def verify_password(hash_: str, plain: str) -> bool:
    try:
        ph.verify(hash_, plain)
        return True
    except VerifyMismatchError:
        return False
    except Exception:
        return False


def create_token(username: str, secret: str, expires_hours=None):
    if expires_hours is None:
        expires_hours = int(current_app.config.get("JWT_EXPIRES_HOURS", 168))
    now = datetime.now(timezone.utc)
    payload = {
        "sub": username,
        "iat": now,
        "exp": now + timedelta(hours=expires_hours),
        # jti makes the token individually revocable (see revoke_token)
        "jti": _secrets.token_hex(16),
    }
    return jwt.encode(payload, secret, algorithm="HS256")


def verify_token(token: str, secret: str):
    """Return the claims dict, or None when the token is invalid/expired."""
    try:
        return jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            options={"require": ["exp", "iat", "sub"]},
        )
    except Exception:
        return None


def token_from_request():
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    return token


def _jwt_secret() -> str:
    return current_app.config.get("JWT_SECRET") or current_app.config["SECRET_KEY"]


def is_revoked(jti: str) -> bool:
    from .extensions import db
    from .models import RevokedToken

    if not jti:
        return False
    return db.session.get(RevokedToken, jti) is not None


def revoke_token(token: str, secret: str) -> None:
    from .extensions import db
    from .models import RevokedToken
    from .models import utcnow

    claims = verify_token(token, secret)
    jti = (claims or {}).get("jti")
    if not claims or not jti:
        return
    now = utcnow()
    db.session.query(RevokedToken).filter(RevokedToken.expires_at < now).delete(
        synchronize_session=False
    )
    if db.session.get(RevokedToken, jti) is None:
        expires_at = datetime.fromtimestamp(claims["exp"], tz=timezone.utc)
        db.session.add(RevokedToken(jti=jti, expires_at=expires_at))
    db.session.commit()


def ensure_admin_hash(app):
    cfg = app.config
    if not cfg.get("ADMIN_PASSWORD_HASH") and cfg.get("ADMIN_PASSWORD"):
        cfg["ADMIN_PASSWORD_HASH"] = hash_password(cfg["ADMIN_PASSWORD"])
        # Deliberately not logging the hash: it is a credential.
        app.logger.info(
            "Hashed ADMIN_PASSWORD for this process. Set ADMIN_PASSWORD_HASH in "
            "the environment to skip hashing at startup."
        )
    if not cfg.get("ADMIN_PASSWORD_HASH"):
        app.logger.error(
            "ADMIN LOGIN DISABLED: neither ADMIN_PASSWORD_HASH nor ADMIN_PASSWORD is set. "
            "Set one in .env and restart the backend."
        )
    elif not cfg["ADMIN_PASSWORD_HASH"].startswith("$argon2"):
        app.logger.error(
            "ADMIN_PASSWORD_HASH looks mangled (docker compose expands $VAR - escape each $ as $$ "
            "in .env, or use plain ADMIN_PASSWORD instead). Admin login will fail until fixed."
        )
    from pathlib import Path

    Path(app.config["UPLOAD_FOLDER"]).mkdir(parents=True, exist_ok=True)


def require_admin(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = token_from_request()
        if not token:
            return jsonify({"error": "unauthorized"}), 401
        claims = verify_token(token, _jwt_secret())
        if not claims or is_revoked(claims.get("jti")):
            return jsonify({"error": "unauthorized"}), 401
        g.current_user = claims["sub"]
        g.token_claims = claims

        # Fail closed: a mutation must present BOTH the cookie and a matching
        # header. Checking only "when the cookie exists" would let anyone that
        # drops the cookie skip CSRF entirely.
        if request.method in _MUTATING:
            csrf_cookie = request.cookies.get("csrf_token") or ""
            csrf_header = (
                request.headers.get("X-CSRF-Token")
                or request.headers.get("X-CSRF-TOKEN")
                or ""
            )
            if not csrf_cookie or not csrf_header or not hmac.compare_digest(
                csrf_cookie, csrf_header
            ):
                return jsonify({"error": "csrf mismatch"}), 403
        return fn(*args, **kwargs)

    return wrapper


def _cookie_kwargs():
    return {
        "secure": bool(current_app.config.get("COOKIE_SECURE", True)),
        "samesite": "Lax",
        "path": "/",
    }


def set_auth_cookies(resp, token: str):
    csrf = _secrets.token_hex(16)
    kwargs = _cookie_kwargs()
    max_age = int(current_app.config.get("JWT_EXPIRES_HOURS", 168)) * 3600
    resp.set_cookie(
        "access_token", token, httponly=True, max_age=max_age, **kwargs
    )
    resp.set_cookie(
        "csrf_token", csrf, httponly=False, max_age=max_age, **kwargs
    )
    return resp


def clear_auth_cookies(resp):
    kwargs = _cookie_kwargs()
    resp.set_cookie("access_token", "", max_age=0, httponly=True, **kwargs)
    resp.set_cookie("csrf_token", "", max_age=0, httponly=False, **kwargs)
    return resp
