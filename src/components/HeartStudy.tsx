"use client";

import Image from "next/image";
import { ChevronsLeftRight, Box, Pause, Play, RotateCcw, ScanLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Sample the engraving once. Moving the divider only changes the two clip paths.
function renderCode(image: HTMLImageElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const compact = canvas.clientWidth < 360;
  const columns = compact ? 54 : 76, rows = compact ? 40 : 56;
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, columns, rows);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, columns, rows);
  const pixels = ctx.getImageData(0, 0, columns, rows).data;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const dx = canvas.width / columns, dy = canvas.height / rows;
  const glyphs = ".:;/=+{}01#%@";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f54b18";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const ink = 1 - pixels[(y * columns + x) * 4] / 255;
      if (ink < 0.045) continue;
      const tone = Math.min(1, ink * 1.25);
      const symbol = glyphs[Math.round(tone * (glyphs.length - 1))];
      ctx.font = (tone > 0.52 ? "bold " : "") + dy + "px monospace";
      ctx.globalAlpha = Math.min(1, 0.35 + tone * 1.6);
      ctx.fillText(symbol, (x + 0.5) * dx, (y + 0.5) * dy);
    }
  }
  return true;
}

export function HeartStudy() {
  const layer = useRef<HTMLCanvasElement>(null);
  const model = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [split, setSplit] = useState(50);
  const [loaded, setLoaded] = useState(false);
  const [compare, setCompare] = useState(false);
  const [playing, setPlaying] = useState(false);
  const live = loaded && (!ready || !compare);
  const pose = useRef({ yaw: 0, pitch: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const redraw = useRef(() => {});
  const moving = useRef(false);

  useEffect(() => {
    const canvas = model.current;
    if (!canvas || !window.WebGL2RenderingContext ||
        !canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    let disposed = false, visible = false, frame = 0, elapsed = 0, last = 0;
    const controller = new AbortController();
    let heart: Awaited<ReturnType<typeof import("./heart-model").createHeart>> | undefined;
    function render() {
      if (!heart || disposed) return;
      heart.draw(pose.current.yaw, pose.current.pitch, elapsed);
    }
    function tick(now: number) {
      frame = 0;
      if (!moving.current || !visible || disposed || !heart) return;
      if (now - last >= 30) {
        elapsed += Math.min(50, now - last) / 1000;
        last = now;
        render();
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      render();
      if (!frame && visible && moving.current) frame = requestAnimationFrame(tick);
    }
    redraw.current = update;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
    });
    const size = new ResizeObserver(() => { heart?.resize(); render(); });
    function lost() {
      moving.current = false;
      setLoaded(false);
    }
    canvas.addEventListener("webglcontextlost", lost);
    import("./heart-model").then(async ({createHeart}) => {
      if (disposed) return;
      heart = await createHeart(canvas, controller.signal);
      if (disposed) { heart.dispose(); return; }
      observer.observe(canvas);
      size.observe(canvas);
      update();
      setLoaded(true);
    }).catch(() => { if (!disposed) setLoaded(false); });
    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      preference.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      heart?.dispose();
    };
  }, []);

  useEffect(() => {
    moving.current = live && playing;
    redraw.current();
  }, [live, playing]);

  function rotate(x: number, y: number) {
    pose.current.yaw += x;
    pose.current.pitch = Math.max(-.85, Math.min(.85, pose.current.pitch + y));
    redraw.current();
  }

  function reset() {
    pose.current = { yaw: 0, pitch: 0 };
    redraw.current();
  }

  return (
    <figure className="heart-study">
      <div className="heart-frame">
        <Image src="/heart.png" width={1254} height={1254} loading="eager"
          sizes="(max-width: 767px) 84vw, 500px"
          alt="An anatomical engraving of a heart that resolves into code"
          hidden={live}
          style={{ clipPath: ready ? `inset(0 ${100-split}% 0 0)` : undefined }}
          onLoad={e => {
            if (!layer.current) return;
            try {
              setReady(renderCode(e.currentTarget, layer.current));
            } catch {
              setReady(false);
            }
          }}
          onError={() => setReady(false)} />
        <canvas ref={layer} width={1520} height={1520} aria-hidden hidden={live}
          style={{ visibility: ready ? "visible" : "hidden", clipPath: `inset(0 0 0 ${split}%)` }} />
        <canvas ref={model} className="heart-model" tabIndex={live ? 0 : -1}
          aria-label="3D heart. Drag or use the arrow keys to rotate. Home resets the view."
          role="img" aria-hidden={!live} style={{ visibility: live ? "visible" : "hidden" }}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onPointerMove={e => {
            if (!drag.current) return;
            const factor = 5 / e.currentTarget.clientWidth;
            rotate((e.clientX-drag.current.x)*factor, (e.clientY-drag.current.y)*factor);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onKeyDown={e => {
            switch (e.key) {
              case "ArrowLeft": rotate(-.16,0); break;
              case "ArrowRight": rotate(.16,0); break;
              case "ArrowUp": rotate(0,-.1); break;
              case "ArrowDown": rotate(0,.1); break;
              case "Home": reset(); break;
              default: return;
            }
            e.preventDefault();
          }} />
        {!live && ready && <>
          <input type="range" min="0" max="100" value={split}
            aria-label="Compare anatomy and code"
            aria-valuetext={`${split}% anatomy, ${100-split}% code`}
            onPointerDown={() => setCompare(true)}
            onChange={e => { setCompare(true); setSplit(e.currentTarget.valueAsNumber); }} />
          <span className="heart-divider" style={{ left: split + "%" }} aria-hidden>
            <ChevronsLeftRight size={21} />
          </span>
        </>}
      </div>
      <figcaption onClickCapture={() => { if (ready && !loaded) setCompare(true); }}>
        {live ? <>
          <button aria-label={playing ? "Pause heartbeat" : "Play heartbeat"} onClick={() => setPlaying(v => !v)}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <span>Drag to rotate</span>
          <button aria-label="Reset rotation" onClick={reset}><RotateCcw size={16} /></button>
        </> : ready && <>
          <button onClick={() => setSplit(100)} aria-pressed={split === 100}>Anatomy</button>
          <button aria-label="Reset comparison" onClick={() => setSplit(50)}>{split === 50 ? "Drag to compare" : "Reset split"}</button>
          <button onClick={() => setSplit(0)} aria-pressed={split === 0}>Code</button>
        </>}
      </figcaption>
      {loaded && ready && <button className="heart-switch" onClick={() => setCompare(v => !v)}>
        {live ? <><ScanLine size={16} /> Anatomy &amp; code</> : <><Box size={16} /> 3D heart</>}
      </button>}
    </figure>
  );
}
