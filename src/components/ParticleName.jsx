import React, { useEffect, useRef } from 'react';

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const P = {
  size: 1.5,
  density: 30, // lower = more particles
  min: 2000,
  max: 6500,
  spring: 0.065,
  damp: 0.62,
  repel: 2.4,
  rain: 900, // ms: random start delay of the first fall
  burst: 22, // click explosion strength
};

const ParticleName = ({ text = 'HASSAN AHMAD', className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    const still = reduced();
    let dead = false;
    let resizeRaf = 0;
    let rained = false;

    const off = document.createElement('canvas');
    const octx = off.getContext('2d', { willReadFrequently: true });

    const s = {
      w: 0, h: 0, n: 0,
      px: new Float32Array(0), py: new Float32Array(0),
      vx: new Float32Array(0), vy: new Float32Array(0),
      tx: new Float32Array(0), ty: new Float32Array(0),
      dl: new Float32Array(0),
      mx: -9999, my: -9999, R: 80,
      color: '#84cc16',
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
        // start above the canvas, ready to rain down
        s.px[i] = Math.random() * s.w;
        s.py[i] = -Math.random() * s.h * 1.3 - 10;
      }
      s.n = n;
    };

    const makeTargets = (immediate) => {
      if (dead || s.w < 2 || s.h < 2 || !s.n) return;

      off.width = s.w;
      off.height = s.h;
      const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
      const lines = s.w < 640 ? text.split(' ') : [text];
      const lh = 1.0;

      let fs = 100;
      octx.font = `800 ${fs}px ${family}`;
      const widest = Math.max(...lines.map((l) => octx.measureText(l).width || 1));
      fs = Math.min((s.w * 0.96 * fs) / widest, (s.h * 0.82) / (lines.length * lh));
      octx.font = `800 ${fs}px ${family}`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#fff';
      octx.clearRect(0, 0, s.w, s.h);
      const total = lines.length * fs * lh;
      const startY = s.h / 2 - total / 2 + (fs * lh) / 2;
      lines.forEach((l, i) => octx.fillText(l, s.w / 2, startY + i * fs * lh));

      const data = octx.getImageData(0, 0, s.w, s.h).data;
      const xs = [];
      const ys = [];
      for (let y = 0; y < s.h; y += 2) {
        for (let x = 0; x < s.w; x += 2) {
          if (data[(y * s.w + x) * 4 + 3] > 128) { xs.push(x); ys.push(y); }
        }
      }
      const count = xs.length;
      if (!count) return;

      const n = s.n;
      const pick = new Array(n);
      if (count >= n) {
        const idx = Array.from({ length: count }, (_, i) => i);
        for (let i = 0; i < n; i++) {
          const j = i + Math.floor(Math.random() * (count - i));
          const t = idx[i]; idx[i] = idx[j]; idx[j] = t;
          pick[i] = idx[i];
        }
      } else {
        for (let i = 0; i < n; i++) pick[i] = i < count ? i : Math.floor(Math.random() * count);
      }
      pick.sort((a, b) => xs[a] - xs[b] || ys[a] - ys[b]);

      const order = Array.from({ length: n }, (_, i) => i);
      order.sort((a, b) => s.px[a] - s.px[b] || s.py[a] - s.py[b]);

      for (let k = 0; k < n; k++) {
        const p = order[k];
        const t = pick[k];
        s.tx[p] = xs[t] + (Math.random() - 0.5) * 1.6;
        s.ty[p] = ys[t] + (Math.random() - 0.5) * 1.6;
        s.dl[p] = immediate ? 0 : Math.random() * P.rain;
        if (still) { s.px[p] = s.tx[p]; s.py[p] = s.ty[p]; s.vx[p] = 0; s.vy[p] = 0; }
      }

      s.color = getComputedStyle(wrap).color;
      s.maxDelay = immediate ? 0 : P.rain + 100;
      if (still) draw();
    };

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
      s.R = Math.min(120, Math.max(55, h * 0.4));

      if (!first && ow > 1 && oh > 1) {
        for (let i = 0; i < s.n; i++) { s.px[i] *= w / ow; s.py[i] *= h / oh; }
      }
      const cap = w < 500 ? 3500 : P.max;
      ensurePool(Math.min(cap, Math.max(Math.min(P.min, cap), Math.round((w * h) / P.density))));
      makeTargets(rained || !first);
      if (still) draw();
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

    // click = small explosion, particles then glide back
    const onDown = (e) => {
      if (still) return;
      const r = wrap.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      const BR = Math.max(s.R * 2.2, 140);
      for (let i = 0; i < s.n; i++) {
        const dx = s.px[i] - cx;
        const dy = s.py[i] - cy;
        const d = Math.hypot(dx, dy);
        if (d < BR && d > 0.01) {
          const f = (1 - d / BR) * P.burst * (0.6 + Math.random() * 0.8);
          s.vx[i] += (dx / d) * f;
          s.vy[i] += (dy / d) * f;
        }
      }
      wake();
    };

    const ro = new ResizeObserver(scheduleResize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      if (s.visible) {
        if (!rained) {
          rained = true;
          s.start = performance.now(); // rain begins when the footer appears
        }
        scheduleResize();
        wake();
      }
    }, { threshold: 0.15 });
    io.observe(wrap);
    const mo = new MutationObserver(() => {
      s.color = getComputedStyle(wrap).color;
      if (still) draw(); else wake();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointercancel', onLeave);
    wrap.addEventListener('pointerdown', onDown);
    document.fonts?.ready.then(() => { if (!dead && s.n) makeTargets(true); });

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
      wrap.removeEventListener('pointerdown', onDown);
    };
  }, [text]);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={text}
      className={`relative text-primary ${className}`}
      style={{ touchAction: 'pan-y' }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" aria-hidden="true" />
    </div>
  );
};

export default ParticleName;