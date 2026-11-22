import React, { useEffect, useRef } from 'react';

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const P = { size: 1.5, density: 40, min: 1400, max: 4200, spring: 0.07, damp: 0.6, repel: 2.2, stagger: 420 };

// Drawings live in a -0.5..0.5 box (centered). Strokes only, so particles trace outlines.
const DRAWERS = {
  compass: (c) => {
    c.beginPath(); c.arc(0, 0, 0.5, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, 0.3, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    [[0, -0.5, 0, -0.38], [0, 0.5, 0, 0.38], [-0.5, 0, -0.38, 0], [0.5, 0, 0.38, 0]].forEach(([a, b, d, e]) => {
      c.moveTo(a, b); c.lineTo(d, e);
    });
    c.stroke();
    c.beginPath(); c.moveTo(-0.17, 0.17); c.lineTo(0.2, -0.2); c.stroke();
    c.beginPath(); c.arc(0.2, -0.2, 0.045, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, 0, 0.04, 0, Math.PI * 2); c.fill();
  },
  wireframe: (c) => {
    c.beginPath(); c.roundRect(-0.5, -0.42, 1, 0.84, 0.05); c.stroke();
    c.beginPath(); c.moveTo(-0.5, -0.26); c.lineTo(0.5, -0.26); c.stroke();
    c.beginPath(); c.moveTo(-0.2, -0.26); c.lineTo(-0.2, 0.42); c.stroke();
    c.beginPath(); c.arc(-0.42, -0.34, 0.025, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(-0.34, -0.34, 0.025, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.roundRect(-0.12, -0.17, 0.5, 0.26, 0.03); c.fill();
    c.beginPath(); c.roundRect(-0.12, 0.17, 0.22, 0.17, 0.03); c.stroke();
    c.beginPath(); c.roundRect(0.16, 0.17, 0.22, 0.17, 0.03); c.stroke();
    c.beginPath();
    [-0.12, -0.02, 0.08].forEach((y) => { c.moveTo(-0.42, y); c.lineTo(-0.28, y); });
    c.stroke();
  },
  code: (c) => {
    c.beginPath(); c.moveTo(-0.16, -0.3); c.lineTo(-0.46, 0); c.lineTo(-0.16, 0.3); c.stroke();
    c.beginPath(); c.moveTo(0.16, -0.3); c.lineTo(0.46, 0); c.lineTo(0.16, 0.3); c.stroke();
    c.beginPath(); c.moveTo(0.08, -0.42); c.lineTo(-0.08, 0.42); c.stroke();
  },
  rocket: (c) => {
    c.beginPath();
    c.moveTo(0, -0.5);
    c.bezierCurveTo(0.22, -0.3, 0.22, 0.15, 0.15, 0.3);
    c.lineTo(-0.15, 0.3);
    c.bezierCurveTo(-0.22, 0.15, -0.22, -0.3, 0, -0.5);
    c.closePath(); c.stroke();
    c.beginPath(); c.arc(0, -0.13, 0.075, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-0.19, 0.1); c.lineTo(-0.34, 0.36); c.lineTo(-0.15, 0.28); c.stroke();
    c.beginPath(); c.moveTo(0.19, 0.1); c.lineTo(0.34, 0.36); c.lineTo(0.15, 0.28); c.stroke();
    c.beginPath(); c.moveTo(-0.08, 0.38); c.lineTo(0, 0.52); c.lineTo(0.08, 0.38); c.stroke();
  },
    coffee: (c) => {
    c.beginPath();
    c.moveTo(-0.3, -0.05); c.lineTo(-0.26, 0.35);
    c.quadraticCurveTo(-0.25, 0.42, -0.18, 0.42);
    c.lineTo(0.18, 0.42);
    c.quadraticCurveTo(0.25, 0.42, 0.26, 0.35);
    c.lineTo(0.3, -0.05); c.closePath(); c.stroke();
    c.beginPath(); c.arc(0.31, 0.14, 0.11, -Math.PI / 2, Math.PI / 2); c.stroke();
    [-0.12, 0, 0.12].forEach((x) => {
      c.beginPath();
      c.moveTo(x, -0.15);
      c.bezierCurveTo(x - 0.07, -0.25, x + 0.07, -0.32, x, -0.42);
      c.stroke();
    });
    c.beginPath(); c.moveTo(-0.42, 0.49); c.lineTo(0.42, 0.49); c.stroke();
  },
  smile: (c) => {
    c.beginPath(); c.arc(0, 0, 0.5, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(-0.17, -0.1, 0.05, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0.17, -0.1, 0.05, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, 0.02, 0.26, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
  },
};

const ParticleShape = ({ shape, className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const shapeRef = useRef(shape);
  const api = useRef({});
  shapeRef.current = shape;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    const still = reduced();
    let dead = false;
    let resizeRaf = 0;

    const off = document.createElement('canvas');
    const octx = off.getContext('2d', { willReadFrequently: true });

    const s = {
      w: 0, h: 0, n: 0,
      px: new Float32Array(0), py: new Float32Array(0),
      vx: new Float32Array(0), vy: new Float32Array(0),
      tx: new Float32Array(0), ty: new Float32Array(0),
      dl: new Float32Array(0),
      mx: -9999, my: -9999, R: 70,
      color: '#84cc16', current: null,
      visible: false, running: false,
      raf: 0, last: 0, start: 0, maxDelay: 0,
    };

    const draw = () => {
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      for (let i = 0; i < s.n; i++) ctx.rect(s.px[i], s.py[i], P.size, P.size);
      ctx.fill();
    };

    const frame = () => {
      s.raf = 0;
      if (dead) return;
      if (!s.visible || s.w < 2) { s.running = false; return; }
      const now = performance.now();
      const dt = Math.min((now - s.last) / 16.667, 2.5);
      s.last = now;
      const elapsed = now - s.start;
      const damp = Math.pow(P.damp, dt);
      const k = P.spring * dt;
      const { px, py, vx, vy, tx, ty, dl, n, R } = s;
      const R2 = R * R;
      const mouseOn = s.mx > -999;
      let moving = elapsed < s.maxDelay;

      for (let i = 0; i < n; i++) {
        if (elapsed >= dl[i]) {
          vx[i] += (tx[i] - px[i]) * k;
          vy[i] += (ty[i] - py[i]) * k;
        }
        if (mouseOn) {
          const dx = px[i] - s.mx;
          const dy = py[i] - s.my;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = 1 - d / R;
            const force = f * f * P.repel * dt;
            vx[i] += (dx / d) * force;
            vy[i] += (dy / d) * force;
          }
        }
        vx[i] *= damp;
        vy[i] *= damp;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        if (
          !moving &&
          (Math.abs(vx[i]) > 0.02 || Math.abs(vy[i]) > 0.02 ||
            Math.abs(tx[i] - px[i]) > 0.1 || Math.abs(ty[i] - py[i]) > 0.1)
        ) moving = true;
      }

      draw();
      if (moving || mouseOn) s.raf = requestAnimationFrame(frame);
      else s.running = false;
    };

    const wake = () => {
      if (dead || s.running || !s.visible || s.w < 2) return;
      s.running = true;
      s.last = performance.now();
      s.raf = requestAnimationFrame(frame);
    };

    const ensurePool = (n) => {
      if (s.n === n) return;
      const grow = (old) => {
        const a = new Float32Array(n);
        a.set(old.subarray(0, Math.min(old.length, n)));
        return a;
      };
      const oldN = s.n;
      s.px = grow(s.px); s.py = grow(s.py);
      s.vx = grow(s.vx); s.vy = grow(s.vy);
      s.tx = grow(s.tx); s.ty = grow(s.ty);
      s.dl = grow(s.dl);
      for (let i = oldN; i < n; i++) {
        s.px[i] = Math.random() * s.w;
        s.py[i] = Math.random() * s.h;
      }
      s.n = n;
    };

    const makeTargets = (name, immediate = false) => {
      const drawer = DRAWERS[name];
      if (dead || !drawer || s.w < 2 || s.h < 2 || !s.n) return;
      s.current = name;

      off.width = s.w;
      off.height = s.h;
      const S = Math.min(s.w, s.h) * 0.7;
      octx.clearRect(0, 0, s.w, s.h);
      octx.save();
      octx.translate(s.w / 2, s.h / 2);
      octx.scale(S, S);
      octx.fillStyle = '#fff';
      octx.strokeStyle = '#fff';
      octx.lineWidth = 0.05;
      octx.lineCap = 'round';
      octx.lineJoin = 'round';
      drawer(octx);
      octx.restore();

      const data = octx.getImageData(0, 0, s.w, s.h).data;
      const xs = [];
      const ys = [];
      for (let y = 0; y < s.h; y += 2) {
        for (let x = 0; x < s.w; x += 2) {
          if (data[(y * s.w + x) * 4 + 3] > 128) { xs.push(x); ys.push(y); }
        }
      }
      const total = xs.length;
      if (!total) return;

      const n = s.n;
      const pick = new Array(n);
      if (total >= n) {
        const idx = Array.from({ length: total }, (_, i) => i);
        for (let i = 0; i < n; i++) {
          const j = i + Math.floor(Math.random() * (total - i));
          const t = idx[i]; idx[i] = idx[j]; idx[j] = t;
          pick[i] = idx[i];
        }
      } else {
        for (let i = 0; i < n; i++) pick[i] = i < total ? i : Math.floor(Math.random() * total);
      }
      pick.sort((a, b) => xs[a] - xs[b] || ys[a] - ys[b]);

      const order = Array.from({ length: n }, (_, i) => i);
      order.sort((a, b) => s.px[a] - s.px[b] || s.py[a] - s.py[b]);

      const cx = s.w / 2;
      const cy = s.h / 2;
      const reach = S * 0.6;

      for (let k = 0; k < n; k++) {
        const p = order[k];
        const t = pick[k];
        s.tx[p] = xs[t] + (Math.random() - 0.5) * 1.6;
        s.ty[p] = ys[t] + (Math.random() - 0.5) * 1.6;
        // radial reveal: center first, edges last
        const dist = Math.min(1, Math.hypot(xs[t] - cx, ys[t] - cy) / reach);
        s.dl[p] = immediate ? 0 : dist * P.stagger + Math.random() * 60;
        if (still) { s.px[p] = s.tx[p]; s.py[p] = s.ty[p]; s.vx[p] = 0; s.vy[p] = 0; }
      }

      s.color = getComputedStyle(wrap).color;
      s.start = performance.now();
      s.maxDelay = immediate ? 0 : P.stagger + 100;
      if (still) draw(); else wake();
    };
    api.current.set = (name) => { if (name !== s.current) makeTargets(name, false); };

    const resize = () => {
      if (dead) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w < 2 || h < 2) { s.w = w; s.h = h; return; }
      if (w === s.w && h === s.h) return;

      const first = s.n === 0;
      const ow = s.w;
      const oh = s.h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.w = w;
      s.h = h;
      s.R = Math.min(100, Math.max(45, Math.min(w, h) * 0.2));

      if (!first && ow > 1 && oh > 1) {
        for (let i = 0; i < s.n; i++) { s.px[i] *= w / ow; s.py[i] *= h / oh; }
      }
      const cap = w < 400 ? 2200 : P.max;
      ensurePool(Math.min(cap, Math.max(Math.min(P.min, cap), Math.round((w * h) / P.density))));
      makeTargets(shapeRef.current, !first);
    };
    const scheduleResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s.mx = e.clientX - r.left;
      s.my = e.clientY - r.top;
      wake();
    };
    const onLeave = () => { s.mx = -9999; s.my = -9999; wake(); };

    const ro = new ResizeObserver(scheduleResize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      if (s.visible) { scheduleResize(); wake(); }
    });
    io.observe(wrap);
    const mo = new MutationObserver(() => {
      s.color = getComputedStyle(wrap).color;
      if (still) draw(); else wake();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointercancel', onLeave);

    resize();

    return () => {
      dead = true;
      cancelAnimationFrame(s.raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointercancel', onLeave);
    };
  }, []);

  useEffect(() => { api.current.set?.(shape); }, [shape]);

  return (
    <div ref={wrapRef} className={`text-primary ${className}`} style={{ touchAction: 'pan-y' }}>
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" aria-hidden="true" />
    </div>
  );
};

export default ParticleShape;