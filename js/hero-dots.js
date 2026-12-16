(() => {
  const hero = document.querySelector(".hero");
  const canvas = hero && hero.querySelector(".hero__dots");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  /* ---------- settings you can tweak ---------- */
  const CFG = {
    gap: 26,                     // px between dots in the grid
    dotRadius: 1,                // resting dot size
    baseColor: [150, 150, 150],  // resting dot color (r, g, b)
    baseAlpha: 0.3,              // resting dot opacity
    orbitColor: [0, 255, 85],    // color of orbiting dots
    reach: 0.13,                 // hover radius as a fraction of hero width (clamped 110–170px)
    speed: [0.7, 2.3],           // orbit speed range, radians per second
    focal: 420,                  // perspective strength (smaller = stronger 3D)
  };

  const TAU = Math.PI * 2;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let dots = [], w = 0, h = 0, R = 150;
  let raf = 0, last = 0, t = 0, visible = true;
  const pointer = { x: 0, y: 0, cx: 0, cy: 0, inside: false }; // cx, cy = smoothed orbit center

  /* ---------- tiny vector helpers ---------- */
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const norm = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };

  /* ---------- build the grid ---------- */
  function makeDot(x, y) {
    // random orbit plane: a random unit normal n, plus two perpendicular axes u, v in that plane
    const z = Math.random() * 2 - 1;
    const a = Math.random() * TAU;
    const s = Math.sqrt(1 - z * z);
    const n = [s * Math.cos(a), s * Math.sin(a), z];
    const helper = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = norm(cross(helper, n));
    const v = cross(n, u);

    const [lo, hi] = CFG.speed;
    return {
      hx: x, hy: y,                              // home position
      u, v,                                      // orbit plane axes
      k: 0.25 + Math.random() * 0.75,            // orbit radius as a fraction of R
      w: (lo + Math.random() * (hi - lo)) * (Math.random() < 0.5 ? -1 : 1), // angular speed + direction
      phase: Math.random() * TAU,
      rate: 3 + Math.random() * 5,               // how fast it breaks away (staggers the dots)
      e: 0,                                      // 0 = on the grid, 1 = fully orbiting
    };
  }

  function build() {
    const rect = hero.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    R = Math.max(110, Math.min(170, w * CFG.reach));
    dots = [];
    for (let y = CFG.gap / 2; y < h; y += CFG.gap) {
      for (let x = CFG.gap / 2; x < w; x += CFG.gap) dots.push(makeDot(x, y));
    }
    start();
  }

  /* ---------- animation ---------- */
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;

    if (pointer.inside) {                         // orbit center eases toward the cursor
      const k = 1 - Math.exp(-dt * 12);
      pointer.cx += (pointer.x - pointer.cx) * k;
      pointer.cy += (pointer.y - pointer.cy) * k;
    }

    ctx.clearRect(0, 0, w, h);

    const base = CFG.baseColor, orb = CFG.orbitColor;
    const r0 = CFG.dotRadius;
    ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${CFG.baseAlpha})`;

    const moving = [];
    for (const d of dots) {
      const dx = d.hx - pointer.cx, dy = d.hy - pointer.cy;
      const target = pointer.inside && dx * dx + dy * dy < R * R ? 1 : 0;
      d.e += (target - d.e) * (1 - Math.exp(-dt * d.rate * (target ? 1 : 0.5)));

      if (d.e < 0.003) {                          // resting dot: cheap square
        d.e = 0;
        ctx.fillRect(d.hx - r0, d.hy - r0, r0 * 2, r0 * 2);
      } else {
        moving.push(d);
      }
    }

    for (const d of moving) {
      const e = d.e * d.e * (3 - 2 * d.e);        // smoothstep easing
      const r = R * d.k;
      const th = d.phase + d.w * t;
      const c = Math.cos(th) * r, s = Math.sin(th) * r;

      // point on the tilted circle, in 3D
      const px = c * d.u[0] + s * d.v[0];
      const py = c * d.u[1] + s * d.v[1];
      const pz = c * d.u[2] + s * d.v[2];

      // perspective: dots toward the viewer (pz > 0) get bigger
      const sc = CFG.focal / (CFG.focal - pz);
      const x = d.hx + (pointer.cx + px * sc - d.hx) * e;
      const y = d.hy + (pointer.cy + py * sc - d.hy) * e;

      const depth = (pz / r + 1) / 2;             // 0 = far side, 1 = near side
      const rad = r0 * (1 + e * (sc * 1.6 - 0.6));
      const alpha = CFG.baseAlpha + (0.3 + 0.7 * depth - CFG.baseAlpha) * e;
      const cr = base[0] + (orb[0] - base[0]) * e;
      const cg = base[1] + (orb[1] - base[1]) * e;
      const cb = base[2] + (orb[2] - base[2]) * e;

      ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, TAU);
      ctx.fill();
    }

    // keep animating only while something is moving
    raf = pointer.inside || moving.length ? requestAnimationFrame(frame) : 0;
  }

  function start() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  /* ---------- input ---------- */
  function setPointer(e) {
    if (reduceMotion || !visible) return;
    const rect = hero.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    if (!pointer.inside) {
      pointer.cx = pointer.x;
      pointer.cy = pointer.y;
      pointer.inside = true;
    }
    start();
  }

  function release() {
    pointer.inside = false;
    start();
  }

  hero.addEventListener("pointermove", setPointer);
  hero.addEventListener("pointerdown", setPointer);
  hero.addEventListener("pointerleave", release);
  hero.addEventListener("pointercancel", release);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) release();
  }).observe(hero);

  new ResizeObserver(build).observe(hero);        // also runs once on load
})();