/*
  Hover and keyboard focus play a chapter inside the shape tile.
  The shape stays within a few pixels of center, inside the 32px tile.
  Leaving the row eases it home from wherever it is. Reduced motion
  never starts a frame.
*/

export const navMotions = [
  "expo",
  "ease-out",
  "ease-in-out",
  "lerp",
  "spring",
  "inertia",
] as const;

export type NavMotion = (typeof navMotions)[number];

const TRAVEL = 6;
const SPRING_TO = 5;
const LIMIT = 7;
const LERP = 0.12;
const INERTIA = 5.5;
const STIFFNESS = 220;
const DAMPING = 10;

const curves = {
  expo: { points: [0.16, 1, 0.3, 1], move: 0.52, pause: 0.34, back: 0.32 },
  "ease-out": { points: [0.25, 0.46, 0.45, 0.94], move: 0.9, pause: 0.3, back: 0.44 },
  "ease-in-out": { points: [0.65, 0, 0.35, 1], move: 0.8, pause: 0, back: 0.42 },
} as const;

type BezierName = keyof typeof curves;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const error = sampleX(t) - x;
      const slope = slopeX(t);
      if (Math.abs(error) < 1e-5) break;
      if (Math.abs(slope) < 1e-5) break;
      t -= error / slope;
    }
    return sampleY(clamp(t, 0, 1));
  };
}

function isBezier(motion: NavMotion): motion is BezierName {
  return motion === "expo" || motion === "ease-out" || motion === "ease-in-out";
}

export function attachTileMotion(
  shape: SVGElement,
  row: HTMLElement,
  motion: NavMotion,
) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ease = isBezier(motion)
    ? cubicBezier(
        curves[motion].points[0],
        curves[motion].points[1],
        curves[motion].points[2],
        curves[motion].points[3],
      )
    : null;
  const spec = isBezier(motion) ? curves[motion] : null;

  let raf = 0;
  let last = 0;
  let hovering = false;
  let focused = false;
  let x = 0;
  let y = 0;
  let vx = 0;
  let target = 0;
  let tx = 0;
  let ty = 0;
  let from = 0;
  let to = 0;
  let elapsed = 0;
  let pause = 0;
  let returning = false;
  let playing = false;
  let engaged = false;

  function active() {
    return hovering || focused;
  }

  function write() {
    shape.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  }

  function clear() {
    x = 0;
    y = 0;
    vx = 0;
    target = 0;
    tx = 0;
    ty = 0;
    from = 0;
    to = 0;
    elapsed = 0;
    pause = 0;
    returning = false;
    playing = false;
    engaged = false;
    shape.style.transform = "";
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  function pointInRow(clientX: number, clientY: number) {
    const rect = row.getBoundingClientRect();
    const nx = rect.width > 0 ? (clientX - rect.left) / rect.width - 0.5 : 0;
    const ny = rect.height > 0 ? (clientY - rect.top) / rect.height - 0.5 : 0;
    tx = clamp(nx * 2 * TRAVEL, -TRAVEL, TRAVEL);
    ty = clamp(ny * 2 * TRAVEL, -TRAVEL, TRAVEL);
  }

  function kickInertia(next: number) {
    if (next === target && playing) return;
    target = next;
    vx = (target - x) * INERTIA;
  }

  function beginLeg() {
    returning = false;
    from = x;
    to = TRAVEL;
    elapsed = 0;
    pause = 0;
    playing = true;
  }

  function beginReturn() {
    returning = true;
    from = x;
    to = 0;
    elapsed = 0;
    pause = 0;
    playing = true;
  }

  function engage() {
    if (media.matches) {
      stop();
      clear();
      return;
    }

    const on = active();
    if (motion === "lerp") {
      if (!hovering) {
        tx = focused ? SPRING_TO : 0;
        ty = 0;
      }
      start();
      return;
    }

    if (motion === "spring") {
      target = on ? SPRING_TO : 0;
      start();
      return;
    }

    if (motion === "inertia") {
      kickInertia(on ? TRAVEL : 0);
      start();
      return;
    }

    if (on && !engaged) beginLeg();
    else if (!on && engaged) beginReturn();
    engaged = on;
    start();
  }

  function stepBezier(dt: number) {
    if (!playing || !spec || !ease) return;
    if (pause > 0) {
      pause -= dt;
      if (pause > 0) return;
      pause = 0;
    }
    elapsed += dt;
    const dur = returning ? spec.back : spec.move;
    const t = dur <= 0 ? 1 : Math.min(1, elapsed / dur);
    x = from + (to - from) * ease(t);
    if (t < 1) return;
    x = to;
    elapsed = 0;
    if (returning) {
      playing = false;
      x = 0;
      return;
    }
    from = to;
    to = to > 0 ? -TRAVEL : TRAVEL;
    pause = spec.pause;
  }

  function step(dt: number) {
    if (motion === "lerp") {
      x += (tx - x) * LERP;
      y += (ty - y) * LERP;
      return;
    }
    if (motion === "spring") {
      const a = -STIFFNESS * (x - target) - DAMPING * vx;
      vx += a * dt;
      x += vx * dt;
      if (x > LIMIT) {
        x = LIMIT;
        if (vx > 0) vx = 0;
      } else if (x < -LIMIT) {
        x = -LIMIT;
        if (vx < 0) vx = 0;
      }
      return;
    }
    if (motion === "inertia") {
      const decay = Math.exp(-INERTIA * dt);
      x += (vx / INERTIA) * (1 - decay);
      vx *= decay;
      x = clamp(x, -LIMIT, LIMIT);
      return;
    }
    stepBezier(dt);
  }

  function finished() {
    if (motion === "lerp") {
      if (Math.hypot(x - tx, y - ty) > 0.12) return "run" as const;
      return active() ? ("hold" as const) : ("clear" as const);
    }
    if (motion === "spring") {
      const near = Math.abs(x - target) < 0.08 && Math.abs(vx) < 0.1;
      if (!near) return "run" as const;
      return active() ? ("hold" as const) : ("clear" as const);
    }
    if (motion === "inertia") {
      const near = Math.abs(x - target) < 0.15 && Math.abs(vx) < 0.4;
      if (!near) return "run" as const;
      return active() ? ("hold" as const) : ("clear" as const);
    }
    return playing ? ("run" as const) : ("clear" as const);
  }

  function tick(now: number) {
    if (media.matches) {
      stop();
      clear();
      return;
    }
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
    last = now;
    step(dt);
    const state = finished();
    if (state === "clear") {
      clear();
      raf = 0;
      return;
    }
    write();
    if (state === "hold") {
      raf = 0;
      last = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (raf || media.matches) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  }

  function onEnter(event: PointerEvent) {
    hovering = true;
    if (motion === "lerp") pointInRow(event.clientX, event.clientY);
    engage();
  }

  function onMove(event: PointerEvent) {
    if (motion !== "lerp") return;
    hovering = true;
    pointInRow(event.clientX, event.clientY);
    if (media.matches) return;
    start();
  }

  function onLeave() {
    hovering = false;
    engage();
  }

  function onFocus() {
    requestAnimationFrame(() => {
      focused = row.matches(":focus-visible");
      engage();
    });
  }

  function onBlur() {
    focused = false;
    engage();
  }

  function onMedia() {
    if (!media.matches) return;
    stop();
    clear();
  }

  row.addEventListener("pointerenter", onEnter);
  row.addEventListener("pointermove", onMove);
  row.addEventListener("pointerleave", onLeave);
  row.addEventListener("focus", onFocus);
  row.addEventListener("blur", onBlur);
  media.addEventListener("change", onMedia);

  return () => {
    stop();
    clear();
    row.removeEventListener("pointerenter", onEnter);
    row.removeEventListener("pointermove", onMove);
    row.removeEventListener("pointerleave", onLeave);
    row.removeEventListener("focus", onFocus);
    row.removeEventListener("blur", onBlur);
    media.removeEventListener("change", onMedia);
  };
}
