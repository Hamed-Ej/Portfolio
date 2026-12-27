"""Server uptime/downtime tracking.

A process cannot record its own death, so downtime is detected retroactively:
every boot and every heartbeat (throttled) stamps ServerState.last_seen_at.
If the next boot (or heartbeat, after a freeze) finds last_seen_at far in the
past, the gap is recorded as a Downtime window. Timestamps here are naive UTC
to match how SQLite returns the other models' DateTime columns.

The heartbeat must run on its own timer, not only when HTTP requests arrive:
last_seen_at used to advance only when someone polled the admin dashboard, so
simply closing the admin tab made the next deploy's restart record hours of
"downtime" for a server that never stopped serving. start_heartbeat() keeps
the stamp fresh while the API process is alive, independent of visitors.
"""
import threading
from datetime import datetime, timedelta, timezone
import os

from .extensions import db
from .models import BootEvent, Downtime, MetricSample, ServerState

# Gaps shorter than this are ordinary restarts (deploys, worker respawns),
# not downtime worth reporting.
DOWNTIME_THRESHOLD = timedelta(seconds=180)
TOUCH_THROTTLE = timedelta(seconds=15)
SAMPLE_INTERVAL = timedelta(seconds=30)
SAMPLE_RETENTION = timedelta(hours=24)
HEARTBEAT_INTERVAL_SECONDS = 30.0

_prev_raw = None


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _state():
    state = db.session.get(ServerState, 1)
    if state is None:
        state = ServerState(id=1, boot_at=_now(), last_seen_at=_now())
        db.session.add(state)
        db.session.commit()
    return state


def read_network_bytes():
    """Cumulative rx/tx bytes across non-loopback interfaces; None outside Linux."""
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
        return rx, tx
    except Exception:
        return None


def _read_raw_counters():
    """Read cumulative CPU jiffies, memory %, load 1m, and net rx/tx bytes."""
    cpu_total = cpu_idle = None
    try:
        with open("/proc/stat", encoding="utf-8") as fh:
            first = fh.readline().split()
        if first and first[0] == "cpu":
            vals = [int(x) for x in first[1:9]]
            cpu_total = sum(vals)
            cpu_idle = vals[3] + (vals[4] if len(vals) > 4 else 0)
    except Exception:
        pass

    mem_pct = None
    try:
        info = {}
        with open("/proc/meminfo", encoding="utf-8") as fh:
            for line in fh:
                key, _, rest = line.partition(":")
                if key in ("MemTotal", "MemFree", "Buffers", "Cached", "MemAvailable"):
                    info[key] = int(rest.split()[0]) * 1024
        total = info.get("MemTotal")
        if total and total > 0:
            if all(k in info for k in ("MemFree", "Buffers", "Cached")):
                used = max(0, total - info["MemFree"] - info["Buffers"] - info["Cached"])
            elif "MemAvailable" in info:
                used = max(0, total - info["MemAvailable"])
            else:
                used = None
            if used is not None:
                mem_pct = round(min(100.0, max(0.0, used / total * 100.0)), 1)
    except Exception:
        pass

    try:
        load_1m = round(os.getloadavg()[0], 2)
    except (AttributeError, OSError):
        load_1m = None

    net = read_network_bytes()
    rx, tx = net if net is not None else (None, None)

    return cpu_total, cpu_idle, mem_pct, load_1m, rx, tx


def _record_metric_sample(now):
    """Persist a MetricSample at most once per SAMPLE_INTERVAL across workers."""
    global _prev_raw
    latest = MetricSample.query.order_by(MetricSample.created_at.desc()).first()
    if latest is not None and now - _naive(latest.created_at) < SAMPLE_INTERVAL:
        # Still refresh per-worker baseline so the next sample gets a fresh delta.
        if _prev_raw is None:
            ct, ci, _, _, rx, tx = _read_raw_counters()
            _prev_raw = (now, ct, ci, rx, tx)
        return

    ct, ci, mem_pct, load_1m, rx, tx = _read_raw_counters()
    # Serialize the final eligibility check with the insert. A no-op UPDATE
    # takes a writer lock on SQLite and a row lock on PostgreSQL.
    db.session.execute(
        db.update(ServerState).where(ServerState.id == 1).values(id=ServerState.id)
    )
    if MetricSample.query.filter(MetricSample.created_at > now - SAMPLE_INTERVAL).first():
        db.session.rollback()
        return
    cpu_pct = rx_bps = tx_bps = None
    if _prev_raw is not None:
        prev_ts, p_ct, p_ci, p_rx, p_tx = _prev_raw
        dt = (now - prev_ts).total_seconds()
        if dt > 0:
            if ct is not None and p_ct is not None and ct > p_ct:
                d_total = ct - p_ct
                d_idle = max(0, (ci or 0) - (p_ci or 0))
                cpu_pct = round(min(100.0, max(0.0, (1.0 - d_idle / d_total) * 100.0)), 1)
            if rx is not None and p_rx is not None and rx >= p_rx:
                rx_bps = round((rx - p_rx) / dt, 1)
            if tx is not None and p_tx is not None and tx >= p_tx:
                tx_bps = round((tx - p_tx) / dt, 1)
    _prev_raw = (now, ct, ci, rx, tx)

    db.session.add(
        MetricSample(
            created_at=now,
            cpu_pct=cpu_pct,
            mem_pct=mem_pct,
            load_1m=load_1m,
            rx_bps=rx_bps,
            tx_bps=tx_bps,
        )
    )
    db.session.query(MetricSample).filter(
        MetricSample.created_at < now - SAMPLE_RETENTION
    ).delete(synchronize_session=False)
    db.session.commit()


def touch():
    """Stamp last_seen_at (throttled) and persist periodic vitals samples.

    A gap since the previous stamp beyond DOWNTIME_THRESHOLD means the whole
    process was not running for a while (frozen VM, stalled worker), so record
    it even without a boot.
    """
    try:
        state = _state()
        now = _now()
        last_seen = _naive(state.last_seen_at)
        if last_seen is None or now - last_seen >= TOUCH_THROTTLE:
            added = _record_downtime(last_seen, now)
            state.last_seen_at = now
            db.session.commit()
            if added:
                try:
                    _coalesce_downtimes()
                except Exception:
                    db.session.rollback()
        _record_metric_sample(now)
    except Exception:
        db.session.rollback()


def _naive(dt):
    """Timestamps are naive UTC; normalize defensively if a tz-aware value appears."""
    return dt.replace(tzinfo=None) if dt is not None and dt.tzinfo is not None else dt


def _coalesce_boots():
    """Drop duplicate boot rows workers may insert within the same boot burst."""
    rows = BootEvent.query.order_by(BootEvent.created_at.asc(), BootEvent.id.asc()).all()
    last = None
    for row in rows:
        ts = _naive(row.created_at)
        if last is not None and ts - last <= timedelta(seconds=60):
            db.session.delete(row)
        else:
            last = ts
    db.session.commit()


def _coalesce_downtimes():
    """Merge overlapping/adjacent downtime windows created by a worker race."""
    rows = Downtime.query.order_by(Downtime.started_at.asc(), Downtime.id.asc()).all()
    merged = []
    for row in rows:
        started, ended = _naive(row.started_at), _naive(row.ended_at)
        if merged and started <= merged[-1].ended_at + timedelta(seconds=30):
            if ended > merged[-1].ended_at:
                merged[-1].ended_at = ended
            db.session.delete(row)
        else:
            merged.append(row)
    db.session.commit()


def _record_downtime(previous, now):
    """Add a Downtime window for a stale last_seen_at; True if one was added."""
    if previous is None or now - previous <= DOWNTIME_THRESHOLD:
        return False
    # Gunicorn workers boot together — only the first one records the gap.
    recent = (
        Downtime.query.filter(Downtime.ended_at > now - timedelta(seconds=180)).first()
    )
    if recent is not None:
        return False
    db.session.add(Downtime(started_at=previous, ended_at=now))
    return True


def on_boot():
    """Record a boot; if the previous seen-alive stamp is old, log downtime."""
    state = _state()
    now = _now()
    previous = _naive(state.last_seen_at)
    state.boot_at = now
    state.last_seen_at = now
    _record_downtime(previous, now)
    last_boot = BootEvent.query.order_by(BootEvent.created_at.desc()).first()
    if last_boot is None or now - _naive(last_boot.created_at) > timedelta(seconds=60):
        db.session.add(BootEvent())
    db.session.commit()
    # Workers can pass the checks above concurrently (all read before any
    # commit); coalesce afterwards so counters and uptime never double-count.
    try:
        _coalesce_boots()
        _coalesce_downtimes()
    except Exception:
        db.session.rollback()


def start_heartbeat(app, interval=None):
    """Start a daemon thread that calls touch() every interval seconds.

    Runs regardless of HTTP traffic so last_seen_at tracks whether the API
    process is actually alive. Returns (thread, stop_event), or (None, None)
    when the heartbeat is disabled (interval <= 0).
    """
    if interval is None:
        interval = float(
            app.config.get("MONITOR_HEARTBEAT_SECONDS", HEARTBEAT_INTERVAL_SECONDS)
        )
    if interval <= 0:
        return None, None

    stop = threading.Event()

    def _beat():
        while not stop.wait(interval):
            with app.app_context():
                touch()

    thread = threading.Thread(target=_beat, name="monitor-heartbeat", daemon=True)
    thread.start()
    return thread, stop
