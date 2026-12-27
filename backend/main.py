import os

try:
    from app import create_app  # when run as `python main.py` inside backend/ or via gunicorn (WORKDIR /app)
except ModuleNotFoundError as exc:
    if exc.name != "app":
        raise
    from backend.app import create_app  # when run as `python -m flask --app backend.main` from repo root

app = create_app()

if __name__ == '__main__':
    # Debug is opt-in: FLASK_DEBUG=1 python backend/main.py
    # The Werkzeug debugger executes arbitrary code, so never enable it in prod.
    debug = os.getenv("FLASK_DEBUG", "0").strip().lower() in ("1", "true", "yes", "on")
    app.run(debug=debug, port=int(os.getenv("PORT", "5000")))
