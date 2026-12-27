from pathlib import Path

from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS

from .config import Config, validate_config
from .extensions import db, migrate


def create_app(config=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if config is not None:
        app.config.update(config)
    validate_config(app)

    # No ProxyFix on purpose. The Next.js proxy forwards the request headers
    # verbatim, so a client-supplied X-Forwarded-For would otherwise pick the
    # throttle bucket (verified: spoofing it bypassed the login limit). Flask
    # binds to loopback and the proxy is its only peer, so the socket address
    # is the only trustworthy value; per-username throttling does the real
    # brute-force work (see throttle.py).

    # instance folder for sqlite
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)

    origins = app.config.get("CORS_ORIGINS", [])
    CORS(app, origins=origins, supports_credentials=True)

    db.init_app(app)
    migrate.init_app(app, db)

    # ensure upload folder, admin hash, and fail loudly on a broken config
    from .auth import ensure_admin_hash

    ensure_admin_hash(app)

    @app.route("/")
    def index():
        return jsonify({"status": "online", "message": "Hamed Ejbari Portfolio Backend API"})

    @app.route("/healthz")
    def healthz():
        from .monitor import touch

        touch()
        return jsonify({"status": "ok"})

    @app.get("/readyz")
    def readyz():
        from sqlalchemy.exc import SQLAlchemyError
        from .models import Post

        try:
            # Exercise the mapped columns, including migrations, even on an empty site.
            db.session.execute(db.select(Post).limit(1)).first()
        except SQLAlchemyError:
            db.session.rollback()
            app.logger.exception("Database readiness check failed")
            return jsonify({"status": "unavailable"}), 503
        return jsonify({"status": "ready"})

    @app.route("/uploads/<path:filename>")
    def uploads(filename):
        # Even though the upload allowlist is images-only, never let a stored
        # file be interpreted as an active document on this origin.
        resp = send_from_directory(str(app.config["UPLOAD_FOLDER"]), filename)
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["Content-Security-Policy"] = "default-src 'none'; sandbox"
        resp.headers["Cache-Control"] = "public, max-age=604800"
        return resp

    from .routes.data import data_bp
    app.register_blueprint(data_bp, url_prefix="/api")

    from .routes.blog import blog_bp
    app.register_blueprint(blog_bp, url_prefix="/api")

    from .routes.admin import admin_bp
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    @app.errorhandler(413)
    def too_large(e):
        return jsonify({"error": "file too large"}), 413

    @app.errorhandler(404)
    def not_found(e):
        if request.path.startswith("/api/"):
            return jsonify({"error": "not found"}), 404
        return e

    @app.errorhandler(500)
    def server_error(e):
        app.logger.exception("unhandled error")
        if request.path.startswith("/api/"):
            return jsonify({"error": "internal error"}), 500
        return e

    # create tables if not exists (for sqlite simple; migrations preferred for prod)
    with app.app_context():
        try:
            db.create_all()
            # add lang column if missing (for existing DBs)
            if app.config["SQLALCHEMY_DATABASE_URI"].startswith("sqlite"):
                from sqlalchemy import text, inspect
                try:
                    cols = [c["name"] for c in inspect(db.engine).get_columns("posts")]
                    if "lang" not in cols:
                        db.session.execute(text("ALTER TABLE posts ADD COLUMN lang VARCHAR(5) DEFAULT 'en'"))
                        db.session.execute(text("UPDATE posts SET lang='en' WHERE lang IS NULL"))
                        db.session.commit()
                except Exception as ie:
                    app.logger.warning(f"lang column migration: {ie}")
            # enable WAL for sqlite
            if app.config["SQLALCHEMY_DATABASE_URI"].startswith("sqlite"):
                from sqlalchemy import text
                db.session.execute(text("PRAGMA journal_mode=WAL;"))
                db.session.execute(text("PRAGMA synchronous=NORMAL;"))
                db.session.commit()
        except Exception as e:
            app.logger.warning(f"DB init warning: {e}")

    # Record this boot (and any downtime gap before it) for the admin dashboard.
    with app.app_context():
        try:
            from .monitor import on_boot

            on_boot()
        except Exception as e:
            app.logger.warning(f"server monitor boot: {e}")

    # Keep the liveness stamp fresh even when nobody has the admin dashboard
    # open; otherwise the next boot mistakes an idle evening for an outage.
    try:
        from .monitor import start_heartbeat

        start_heartbeat(app)
    except Exception as e:
        app.logger.warning(f"server monitor heartbeat: {e}")

    return app
