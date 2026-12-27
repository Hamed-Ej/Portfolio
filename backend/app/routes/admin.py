import hmac
import os
import platform
import shutil
import socket
import time
from flask import Blueprint, request, jsonify, current_app, g
from datetime import datetime, timedelta, timezone
from slugify import slugify
from sqlalchemy import func
import secrets
from pathlib import Path
from werkzeug.utils import secure_filename
from ..extensions import db
from ..models import BootEvent, Downtime, MetricSample, Post, ServerState, iso_utc
from ..monitor import touch
from ..auth import (
    require_admin,
    create_token,
    verify_password,
    set_auth_cookies,
    clear_auth_cookies,
    revoke_token,
    token_from_request,
    DUMMY_HASH,
)
from ..throttle import client_ip, retry_after, record_failure, clear_failures
from .blog import md_to_html, excerpt_from_md

admin_bp = Blueprint("admin_bp", __name__)

# Raster images only. SVG is deliberately excluded: it is an active document
# (scripts, external loads) and uploads are served from the site's own origin.
ALLOWED_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif"}

MAX_PASSWORD_LEN = 512


def _jwt_secret():
    return current_app.config.get("JWT_SECRET") or current_app.config["SECRET_KEY"]


def _json_obj():
    """JSON body as a dict; lists/scalars/invalid JSON become {} instead of 500."""
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


@admin_bp.route("/login", methods=["POST"])
def login():
    data = _json_obj()
    raw_username = data.get("username")
    raw_password = data.get("password")
    # Non-string fields must not crash the handler: JSON allows any type.
    username = raw_username.strip()[:64] if isinstance(raw_username, str) else ""
    password = raw_password if isinstance(raw_password, str) else ""
    cfg_user = current_app.config.get("ADMIN_USERNAME") or ""
    cfg_hash = current_app.config.get("ADMIN_PASSWORD_HASH")

    ip = client_ip()
    wait = retry_after(ip, username)
    if wait:
        resp = jsonify({"error": "too many attempts", "retry_after": wait})
        resp.status_code = 429
        resp.headers["Retry-After"] = str(wait)
        return resp

    if not cfg_hash:
        return jsonify({"error": "admin not configured"}), 500

    if len(password) > MAX_PASSWORD_LEN:
        record_failure(ip, username)
        return jsonify({"error": "invalid credentials"}), 401

    # Always spend an argon2 verification, even for a wrong username, so the
    # response time does not reveal whether ADMIN_USERNAME matches.
    username_ok = hmac.compare_digest(username.encode(), str(cfg_user).encode())
    password_ok = verify_password(cfg_hash if username_ok else DUMMY_HASH, password)

    if not (username_ok and password_ok):
        record_failure(ip, username)
        return jsonify({"error": "invalid credentials"}), 401

    clear_failures(ip, username)
    token = create_token(username, _jwt_secret())
    resp = jsonify({"ok": True, "user": username})
    set_auth_cookies(resp, token)
    return resp


@admin_bp.route("/logout", methods=["POST"])
def logout():
    token = token_from_request()
    if token:
        # Allow the browser to drop the cookie even after the token expired,
        # but add a revocation row so a stolen token cannot be replayed.
        revoke_token(token, _jwt_secret())
    resp = jsonify({"ok": True})
    clear_auth_cookies(resp)
    return resp


@admin_bp.route("/me", methods=["GET"])
@require_admin
def me():
    return jsonify({"user": g.current_user})


# --- dashboard stats (admin only) ---
_PROCESS_START = time.time()


def _host_memory():
    """Memory breakdown from /proc/meminfo (Linux); None elsewhere."""
    try:
        info = {}
        wanted = ("MemTotal", "MemAvailable", "MemFree", "Buffers", "Cached", "SwapTotal", "SwapFree")
        with open("/proc/meminfo", encoding="utf-8") as fh:
            for line in fh:
                key, _, rest = line.partition(":")
                if key in wanted:
                    info[key] = int(rest.split()[0]) * 1024
        return {
            "total_bytes": info.get("MemTotal"),
            "available_bytes": info.get("MemAvailable"),
            "free_bytes": info.get("MemFree"),
            "buffers_bytes": info.get("Buffers"),
            "cached_bytes": info.get("Cached"),
            "swap_total_bytes": info.get("SwapTotal"),
            "swap_free_bytes": info.get("SwapFree"),
        }
    except Exception:
        return None


def _cpu_times():
    """Cumulative per-core CPU jiffies from /proc/stat (Linux); {} elsewhere.

    Utilization % is derived by the frontend from consecutive samples.
    """
    fields = ("user", "nice", "system", "idle", "iowait", "irq", "softirq", "steal")
    result = {}
    try:
        with open("/proc/stat", encoding="utf-8") as fh:
            for line in fh:
                parts = line.split()
                if parts and parts[0].startswith("cpu"):
                    result[parts[0]] = {
                        name: int(parts[i + 1]) for i, name in enumerate(fields) if i + 1 < len(parts)
                    }
    except Exception:
        return {}
    return result


def _net_counters():
    """Cumulative rx/tx bytes across non-loopback interfaces; None elsewhere."""
    try:
        rx = tx = 0
        with open("/proc/net/dev", encoding="utf-8") as fh:
            for line in fh.readlines()[2:]:
                iface, _, rest = line.partition(":")
                if iface.strip() == "lo":
                    continue
                cols = rest.split()
                rx += int(cols[0])
                tx += int(cols[8])
        return {"rx_bytes": rx, "tx_bytes": tx}
    except Exception:
        return None


def _system_uptime_seconds():
    try:
        with open("/proc/uptime", encoding="utf-8") as fh:
            return int(float(fh.read().split()[0]))
    except Exception:
        return None


def _process_counts():
    """Running/total processes from /proc/loadavg (5th field, 'running/total')."""
    try:
        with open("/proc/loadavg", encoding="utf-8") as fh:
            running, _, total = fh.read().split()[3].partition("/")
        return {"running": int(running), "total": int(total)}
    except Exception:
        return None


def _container_processes(limit=20):
    """Visible container processes from /proc/<pid> (Linux); [] elsewhere."""
    try:
        clk = os.sysconf("SC_CLK_TCK") or 100
    except (AttributeError, ValueError, OSError):
        clk = 100
    rows = []
    try:
        pids = [p for p in os.listdir("/proc") if p.isdigit()]
    except OSError:
        return []
    for pid_str in pids:
        try:
            with open(f"/proc/{pid_str}/stat", encoding="utf-8") as fh:
                stat_line = fh.read()
            rparen = stat_line.rfind(")")
            lparen = stat_line.find("(")
            if rparen == -1 or lparen == -1:
                continue
            name = stat_line[lparen + 1 : rparen]
            rest = stat_line[rparen + 2 :].split()
            state = rest[0]
            utime = int(rest[11])
            stime = int(rest[12])
            threads = int(rest[17])
            cpu_seconds = round((utime + stime) / clk, 1)

            rss_bytes = None
            try:
                with open(f"/proc/{pid_str}/status", encoding="utf-8") as sfh:
                    for line in sfh:
                        if line.startswith("VmRSS:"):
                            rss_bytes = int(line.split()[1]) * 1024
                            break
            except OSError:
                pass

            cmd = name
            try:
                with open(f"/proc/{pid_str}/cmdline", "rb") as cfh:
                    raw = cfh.read().replace(b"\x00", b" ").decode("utf-8", "replace").strip()
                if raw:
                    cmd = raw[:120]
            except OSError:
                pass

            rows.append({
                "pid": int(pid_str),
                "name": name,
                "cmd": cmd,
                "state": state,
                "threads": threads,
                "cpu_seconds": cpu_seconds,
                "rss_bytes": rss_bytes,
            })
        except (OSError, IndexError, ValueError):
            continue
    rows.sort(key=lambda r: (r["rss_bytes"] or 0, r["cpu_seconds"]), reverse=True)
    return rows[:limit]


def _disk_usage(path):
    try:
        total, used, free = shutil.disk_usage(path)
        return {"total_bytes": total, "used_bytes": used, "free_bytes": free}
    except Exception:
        return None


def _db_info():
    """Engine + on-disk size for sqlite; engine only for anything else."""
    uri = current_app.config.get("SQLALCHEMY_DATABASE_URI") or ""
    engine = uri.split(":", 1)[0] if ":" in uri else uri
    if not uri.startswith("sqlite:///"):
        return {"engine": engine, "file": None, "size_bytes": None}
    rel = uri[len("sqlite:///"):]
    db_path = Path(rel if uri.startswith("sqlite:////") else "/" + rel) if rel.startswith("/") else Path(rel)
    size = 0
    found = False
    for candidate in (db_path, Path(str(db_path) + "-wal"), Path(str(db_path) + "-shm")):
        try:
            if candidate.is_file():
                found = True
                size += candidate.stat().st_size
        except OSError:
            pass
    return {"engine": "sqlite", "file": db_path.name, "size_bytes": size if found else None}


@admin_bp.route("/dashboard", methods=["GET"])
@require_admin
def dashboard():
    by_status = {s: c for s, c in db.session.query(Post.status, func.count(Post.id)).group_by(Post.status)}
    raw_lang = {l: c for l, c in db.session.query(Post.lang, func.count(Post.id)).group_by(Post.lang)}
    by_lang = {"en": raw_lang.get("en", 0), "fa": raw_lang.get("fa", 0)}
    total = sum(by_status.values())
    content_chars = db.session.query(func.coalesce(func.sum(func.length(Post.content_md)), 0)).scalar() or 0
    with_cover = Post.query.filter(Post.cover_image.isnot(None), Post.cover_image != "").count()
    recent = Post.query.order_by(Post.updated_at.desc()).limit(5).all()
    latest = (
        Post.query.filter_by(status="published")
        .order_by(Post.published_at.desc())
        .first()
    )

    # Publishing activity: posts created per month, last 12 months (naive UTC
    # to match how SQLite stores the timestamps).
    now = datetime.now(timezone.utc)
    buckets = []
    y, m = now.year, now.month
    for _ in range(12):
        buckets.append((y, m))
        m -= 1
        if m == 0:
            m, y = 12, y - 1
    buckets.reverse()
    month_counts = {b: 0 for b in buckets}
    start = datetime(buckets[0][0], buckets[0][1], 1)
    for (created,) in db.session.query(Post.created_at).filter(Post.created_at >= start).all():
        if created and (created.year, created.month) in month_counts:
            month_counts[(created.year, created.month)] += 1
    posts_by_month = [
        {"month": f"{yy:04d}-{mm:02d}", "count": month_counts[(yy, mm)]} for yy, mm in buckets
    ]

    upload_dir = Path(current_app.config["UPLOAD_FOLDER"])
    uploads_count, uploads_bytes = 0, 0
    try:
        for f in upload_dir.iterdir():
            if f.is_file():
                uploads_count += 1
                uploads_bytes += f.stat().st_size
    except OSError:
        uploads_count = uploads_bytes = None

    try:
        load_average = [round(v, 2) for v in os.getloadavg()]
    except (AttributeError, OSError):
        load_average = None

    touch()
    memory_info = _host_memory()
    disk_info = _disk_usage(upload_dir if upload_dir.exists() else current_app.instance_path)

    # --- uptime / downtime (recorded by monitor.py) ---
    now_naive = datetime.now(timezone.utc).replace(tzinfo=None)
    state_row = db.session.get(ServerState, 1)
    tracked_since = state_row.created_at if state_row else now_naive
    all_downtimes = Downtime.query.order_by(Downtime.started_at.desc()).all()

    def _downtime_seconds(window_start):
        total_down = 0.0
        for d in all_downtimes:
            s = max(d.started_at, window_start)
            e = min(d.ended_at, now_naive)
            if e > s:
                total_down += (e - s).total_seconds()
        return total_down

    def _uptime_percent(days):
        start = max(now_naive - timedelta(days=days), tracked_since)
        total_secs = (now_naive - start).total_seconds()
        if total_secs <= 0:
            return 100.0
        return round(max(0.0, min(100.0, (1 - _downtime_seconds(start) / total_secs) * 100)), 2)

    boots_24h = BootEvent.query.filter(BootEvent.created_at >= now_naive - timedelta(days=1)).count()
    boots_7d = BootEvent.query.filter(BootEvent.created_at >= now_naive - timedelta(days=7)).count()
    uptime_info = {
        "tracked_since": iso_utc(tracked_since),
        "last_seen_at": iso_utc(state_row.last_seen_at) if state_row else None,
        "last_boot_at": iso_utc(state_row.boot_at) if state_row else None,
        "uptime_24h_percent": _uptime_percent(1),
        "uptime_7d_percent": _uptime_percent(7),
        "boots_24h": boots_24h,
        "boots_7d": boots_7d,
        "downtimes": [
            {
                "started_at": iso_utc(d.started_at),
                "ended_at": iso_utc(d.ended_at),
                "duration_seconds": int((d.ended_at - d.started_at).total_seconds()),
            }
            for d in all_downtimes[:10]
        ],
    }

    # --- health problems worth surfacing ---
    issues = []

    def _issue(level, code, title, detail):
        issues.append({"level": level, "code": code, "title": title, "detail": detail})

    cpu_count = os.cpu_count()
    if load_average and cpu_count:
        ratio = load_average[0] / cpu_count
        if ratio > 2:
            _issue("critical", "high_load", "Server overloaded", f"Load {load_average[0]:.2f} on {cpu_count} cores — more than 2x capacity.")
        elif ratio > 1:
            _issue("warning", "high_load", "Load above capacity", f"Load {load_average[0]:.2f} on {cpu_count} cores.")
    mem_total = memory_info.get("total_bytes") if memory_info else None
    mem_avail = memory_info.get("available_bytes") if memory_info else None
    if mem_total and mem_avail is not None and mem_total > 0:
        avail_pct = mem_avail / mem_total * 100
        if avail_pct < 5:
            _issue("critical", "low_memory", "Memory nearly exhausted", f"Only {avail_pct:.1f}% of memory is free.")
        elif avail_pct < 10:
            _issue("warning", "low_memory", "Memory running low", f"Only {avail_pct:.1f}% of memory is free.")
    if disk_info and disk_info["total_bytes"] > 0:
        used_pct = disk_info["used_bytes"] / disk_info["total_bytes"] * 100
        if used_pct > 95:
            _issue("critical", "disk_full", "Disk almost full", f"{used_pct:.1f}% of disk used ({disk_info['free_bytes'] / 1e9:.1f} GB free).")
        elif used_pct > 85:
            _issue("warning", "disk_pressure", "Disk usage high", f"{used_pct:.1f}% of disk used ({disk_info['free_bytes'] / 1e9:.1f} GB free).")
    down_7d = _downtime_seconds(now_naive - timedelta(days=7))
    if down_7d > 3600:
        _issue("warning", "extended_downtime", "Extended downtime this week", f"{down_7d / 3600:.1f} hours down in the last 7 days.")
    if boots_7d >= 3:
        _issue("warning", "frequent_restarts", "Frequent restarts", f"The API restarted {boots_7d} times in the last 7 days.")
    if all_downtimes:
        last_d = max(all_downtimes, key=lambda d: d.ended_at)
        last_dur = (last_d.ended_at - last_d.started_at).total_seconds()
        if last_dur > 3600:
            _issue("warning", "long_outage", "Long outage recently", f"Last outage lasted {last_dur / 3600:.1f} hours ({last_d.started_at.date()} → {last_d.ended_at.date()}).")
    if total == 0:
        _issue("info", "no_content", "No content yet", "The site has no posts. Publish something from the editor.")
    elif by_status.get("draft", 0) > by_status.get("published", 0) and by_status.get("draft", 0) - by_status.get("published", 0) >= 2:
        _issue("info", "draft_backlog", "Draft backlog", "More drafts than published posts — some work is waiting.")
    health_status = (
        "critical" if any(i["level"] == "critical" for i in issues)
        else "warning" if any(i["level"] == "warning" for i in issues)
        else "ok"
    )
    health_info = {"status": health_status, "issues": issues}

    return jsonify({
        "user": g.current_user,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "server": {
            "hostname": socket.gethostname(),
            "platform": f"{platform.system()} {platform.release()} ({platform.machine()})".strip(),
            "python_version": platform.python_version(),
            "process_uptime_seconds": int(time.time() - _PROCESS_START),
            "cpu_count": os.cpu_count(),
            "cpu_times": _cpu_times(),
            "network": _net_counters(),
            "system_uptime_seconds": _system_uptime_seconds(),
            "processes": _process_counts(),
            "process_list": _container_processes(),
            "load_average": load_average,
            "memory": memory_info,
            "disk": disk_info,
            "database": _db_info(),
        },
        "site": {
            "posts_total": total,
            "posts_published": by_status.get("published", 0),
            "posts_draft": by_status.get("draft", 0),
            "posts_by_lang": by_lang,
            "posts_with_cover": with_cover,
            "content_chars": int(content_chars),
            "uploads_count": uploads_count,
            "uploads_bytes": uploads_bytes,
            "latest_published_at": iso_utc(latest.published_at) if latest else None,
            "posts_by_month": posts_by_month,
            "recent_posts": [p.to_dict(include_content=False) for p in recent],
        },
        "uptime": uptime_info,
        "health": health_info,
    })


def _downsample(samples, max_points=120):
    if len(samples) <= max_points:
        return [s.to_dict() for s in samples]
    step = len(samples) / max_points
    out = []
    for i in range(max_points):
        chunk = samples[int(i * step) : int((i + 1) * step)] or [samples[min(int(i * step), len(samples) - 1)]]
        def _avg(attr):
            vals = [getattr(x, attr) for x in chunk if getattr(x, attr) is not None]
            return round(sum(vals) / len(vals), 2) if vals else None
        out.append({
            "t": iso_utc(chunk[-1].created_at),
            "cpu_pct": _avg("cpu_pct"),
            "mem_pct": _avg("mem_pct"),
            "load_1m": _avg("load_1m"),
            "rx_bps": _avg("rx_bps"),
            "tx_bps": _avg("tx_bps"),
        })
    return out


@admin_bp.route("/metrics", methods=["GET"])
@require_admin
def metrics_history():
    range_arg = (request.args.get("range") or "1h").strip().lower()
    hours = 24 if range_arg == "24h" else 1
    since = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(hours=hours)
    rows = (
        MetricSample.query.filter(MetricSample.created_at >= since)
        .order_by(MetricSample.created_at.asc())
        .all()
    )
    return jsonify({
        "range": "24h" if hours == 24 else "1h",
        "samples": _downsample(rows, 120),
    })


# --- posts admin ---
@admin_bp.route("/posts", methods=["GET"])
@require_admin
def admin_list():
    posts = Post.query.order_by(Post.created_at.desc()).all()
    return jsonify([p.to_dict(include_content=False) for p in posts])


@admin_bp.route("/posts/<int:post_id>", methods=["GET"])
@require_admin
def admin_get(post_id):
    post = Post.query.get_or_404(post_id)
    return jsonify(post.to_dict(include_content=True))


def _detect_lang(text: str) -> str:
    # naive Persian detection: if contains Arabic block chars
    import re
    if re.search(r'[\u0600-\u06FF]', text or ""):
        return "fa"
    return "en"


def _clean_cover(value) -> str | None:
    """Only same-origin paths and http(s) URLs; drops javascript:/data: etc."""
    if not isinstance(value, str):
        return None
    cover = value.strip()
    if not cover:
        return None
    if cover.startswith("/") and not cover.startswith("//"):
        return cover[:500]
    if cover.startswith("http://") or cover.startswith("https://"):
        return cover[:500]
    return None


def _str_field(data, key, *, default=None):
    """Return (value, error). Missing/None -> default; any non-string -> error."""
    value = data.get(key)
    if value is None:
        return default, None
    if not isinstance(value, str):
        return None, f"{key} must be a string"
    return value, None


def _validate_payload(data):
    title, err = _str_field(data, "title", default="")
    if err:
        return None, err
    title = title.strip()
    if len(title) < 3 or len(title) > 120:
        return None, "title must be 3-120 chars"
    raw_slug, err = _str_field(data, "slug", default="")
    if err:
        return None, err
    raw_slug = raw_slug.strip()
    slug = slugify(raw_slug) if raw_slug else slugify(title)
    if not slug or len(slug) < 3:
        return None, "invalid slug"
    content_md, err = _str_field(data, "content_md")
    if err:
        return None, err
    if content_md is None:
        content_md, err = _str_field(data, "content")
        if err:
            return None, err
    content_md = content_md or ""
    if len(content_md) > 100000:
        return None, "content too large"
    raw_excerpt, err = _str_field(data, "excerpt", default="")
    if err:
        return None, err
    excerpt = raw_excerpt.strip() or excerpt_from_md(content_md)
    raw_cover, err = _str_field(data, "cover_image", default=None)
    if err:
        return None, err
    cover = _clean_cover(raw_cover)
    raw_status, err = _str_field(data, "status", default="draft")
    if err:
        return None, err
    status = raw_status or "draft"
    if status not in ("draft", "published"):
        status = "draft"
    raw_lang, err = _str_field(data, "lang", default="")
    if err:
        return None, err
    lang = raw_lang.strip().lower()
    if lang not in ("en", "fa"):
        # auto-detect from title+content if not provided
        lang = _detect_lang(title + " " + content_md) if (title or content_md) else "en"
        if lang not in ("en", "fa"):
            lang = "en"
    return {"title": title, "slug": slug, "excerpt": excerpt[:300], "content_md": content_md, "cover_image": cover, "status": status, "lang": lang}, None


@admin_bp.route("/posts", methods=["POST"])
@require_admin
def admin_create():
    data = _json_obj()
    validated, err = _validate_payload(data)
    if err:
        return jsonify({"error": err}), 400
    # unique slug
    if Post.query.filter_by(slug=validated["slug"]).first():
        return jsonify({"error": "slug already exists"}), 409
    html = md_to_html(validated["content_md"])
    now = datetime.now(timezone.utc)
    post = Post(
        slug=validated["slug"],
        title=validated["title"],
        excerpt=validated["excerpt"],
        content_md=validated["content_md"],
        content_html=html,
        cover_image=validated["cover_image"],
        lang=validated["lang"],
        status=validated["status"],
        published_at=now if validated["status"] == "published" else None,
    )
    db.session.add(post)
    db.session.commit()
    return jsonify(post.to_dict(include_content=True)), 201


@admin_bp.route("/posts/<int:post_id>", methods=["PUT"])
@require_admin
def admin_update(post_id):
    post = Post.query.get_or_404(post_id)
    data = _json_obj()
    validated, err = _validate_payload(data)
    if err:
        return jsonify({"error": err}), 400
    # check slug unique (excluding self)
    existing = Post.query.filter_by(slug=validated["slug"]).first()
    if existing and existing.id != post.id:
        return jsonify({"error": "slug already exists"}), 409
    html = md_to_html(validated["content_md"])
    post.slug = validated["slug"]
    post.title = validated["title"]
    post.excerpt = validated["excerpt"]
    post.content_md = validated["content_md"]
    post.content_html = html
    post.cover_image = validated["cover_image"]
    post.lang = validated["lang"]
    was_draft = post.status == "draft"
    post.status = validated["status"]
    if validated["status"] == "published" and was_draft and not post.published_at:
        post.published_at = datetime.now(timezone.utc)
    if validated["status"] == "draft":
        # keep published_at but allow republish later; don't clear
        pass
    db.session.commit()
    return jsonify(post.to_dict(include_content=True))


@admin_bp.route("/posts/<int:post_id>", methods=["DELETE"])
@require_admin
def admin_delete(post_id):
    post = Post.query.get_or_404(post_id)
    db.session.delete(post)
    db.session.commit()
    return jsonify({"ok": True})


@admin_bp.route("/posts/<int:post_id>/status", methods=["PATCH"])
@require_admin
def admin_set_status(post_id):
    post = Post.query.get_or_404(post_id)
    data = _json_obj()
    status, err = _str_field(data, "status", default="")
    if err or status not in ("draft", "published"):
        return jsonify({"error": "status must be 'draft' or 'published'"}), 400
    was_draft = post.status == "draft"
    post.status = status
    if status == "published" and was_draft and not post.published_at:
        post.published_at = datetime.now(timezone.utc)
    db.session.commit()
    return jsonify(post.to_dict(include_content=False))


def _valid_image_header(stream, ext: str) -> bool:
    """Verify magic bytes match the claimed raster image extension."""
    pos = stream.tell()
    head = stream.read(16)
    stream.seek(pos)
    if ext == ".png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in (".jpg", ".jpeg"):
        return head.startswith(b"\xff\xd8\xff")
    if ext == ".gif":
        return head.startswith((b"GIF87a", b"GIF89a"))
    if ext == ".webp":
        return len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    return False


@admin_bp.route("/upload", methods=["POST"])
@require_admin
def upload():
    if "file" not in request.files:
        return jsonify({"error": "no file"}), 400
    f = request.files["file"]
    if not f.filename:
        return jsonify({"error": "no filename"}), 400
    ext = Path(f.filename).suffix.lower()
    if ext not in ALLOWED_EXT:
        return jsonify({"error": f"extension {ext or '(none)'} not allowed"}), 400
    if not _valid_image_header(f.stream, ext):
        return jsonify({"error": "file content does not match image format"}), 400
    # size check done by MAX_CONTENT_LENGTH, but also manual
    filename = secure_filename(Path(f.filename).stem)[:40]
    new_name = f"{secrets.token_hex(8)}_{filename}{ext}"
    dest = Path(current_app.config["UPLOAD_FOLDER"]) / new_name
    dest.parent.mkdir(parents=True, exist_ok=True)
    f.save(dest)
    # return url; nginx serves /uploads/ -> instance/uploads, flask fallback also serves
    url = f"/uploads/{new_name}"
    return jsonify({"url": url})


@admin_bp.route("/uploads", methods=["GET"])
@require_admin
def list_uploads():
    upload_dir = Path(current_app.config["UPLOAD_FOLDER"])
    posts = Post.query.with_entities(Post.id, Post.title, Post.cover_image, Post.content_md).all()
    items = []
    try:
        entries = [f for f in upload_dir.iterdir() if f.is_file() and not f.name.startswith(".")]
    except OSError:
        current_app.logger.exception("Cannot list uploads")
        return jsonify({"error": "Upload library unavailable"}), 503
    for f in entries:
        try:
            st = f.stat()
        except OSError:
            continue
        url = f"/uploads/{f.name}"
        used_in = [
            {"id": pid, "title": title}
            for pid, title, cover, md in posts
            if (cover and url in cover) or (md and url in md)
        ]
        items.append({
            "name": f.name,
            "url": url,
            "size_bytes": st.st_size,
            "modified_at": datetime.fromtimestamp(st.st_mtime, tz=timezone.utc).isoformat(),
            "used_in": used_in,
        })
    items.sort(key=lambda x: x["modified_at"], reverse=True)
    return jsonify(items)


@admin_bp.route("/uploads/<filename>", methods=["DELETE"])
@require_admin
def delete_upload(filename):
    if not filename or filename in (".", "..") or "/" in filename or "\\" in filename:
        return jsonify({"error": "invalid filename"}), 400
    upload_dir = Path(current_app.config["UPLOAD_FOLDER"]).resolve()
    target = upload_dir / filename
    if target.is_symlink() or target.resolve().parent != upload_dir or not target.is_file():
        return jsonify({"error": "not found"}), 404
    try:
        target.unlink()
    except OSError:
        return jsonify({"error": "delete failed"}), 500
    return jsonify({"ok": True})
