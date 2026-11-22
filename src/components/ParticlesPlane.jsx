import React, { useEffect, useRef } from 'react';

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const P = { size: 1.5, density: 55, min: 1200, max: 3200, spring: 0.07, damp: 0.6, repel: 2.2, launchMs: 1000 };

// paper plane, drawn in a -0.5..0.5 box
const drawPlane = (c) => {
  c.beginPath();
  c.moveTo(-0.5, -0.12); c.lineTo(0.5, -0.46); c.lineTo(-0.12, 0.06); c.closePath();
  c.moveTo(-0.12, 0.06); c.lineTo(-0.02, 0.46); c.lineTo(0.5, -0.46);
  c.moveTo(-0.12, 0.06); c.lineTo(0.12, -0.08);
  c.stroke();
};

const ParticlePlane = ({ progress = 0, launchKey = 0, className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const progRef = useRef(progress);
  const api = useRef({});
  const firstLaunch = useRef(true);
  progRef.current = progress;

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
      dx: new Float32Array(0), dy: new Float32Array(0),
      rk: new Float32Array(0), ph: new Float32Array(0),
      mx: -9999, my: -9999, R: 70,
      prog: 0, color: '#84cc16',
      launching: false, lstart: 0,
      visible: false, running: false, raf: 0, last: 0,
    };

    const draw = () => {
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      for (let i = 0; i < s.n; i++) ctx.rect(s.px[i], s.py[i], P.size, P.size);
      ctx.fill();
    };

    const settleStill = () => {
      for (let i = 0; i < s.n; i++) {
        const on = s.rk[i] < progRef.current;
        s.px[i] = on ? s.tx[i] : s.dx[i];
        s.py[i] = on ? s.ty[i] : s.dy[i];
      }
      draw();
    };

    const frame = () => {
      s.raf = 0;
      if (dead) return;
      if (!s.visible || s.w < 2) { s.running = false; return; }
      const now = performance.now();
      const dt = Math.min((now - s.last) / 16.667, 2.5);
      s.last = now;

      s.prog += (progRef.current - s.prog) * Math.min(1, 0.06 * dt);

      let ox = 0;
      let oy = 0;
      let k = P.spring * dt;
      if (s.launching) {
        const e = (now - s.lstart) / P.launchMs;
        if (e >= 1) {
          s.launching = false;
          for (let i = 0; i < s.n; i++) {
            s.px[i] = s.dx[i]; s.py[i] = s.dy[i]; s.vx[i] = 0; s.vy[i] = 0;
          }
        } else {
          ox = s.w * 1.3 * e * e;
          oy = -s.h * e * e;
          k *= 1.8;
        }
      }

      const damp = Math.pow(P.damp, dt);
      const { px, py, vx, vy, tx, ty, dx, dy, rk, ph, n, R } = s;
      const R2 = R * R;
      const mouseOn = s.mx > -999;

      for (let i = 0; i < n; i++) {
        let gx;
        let gy;
        if (rk[i] < s.prog) {
          gx = tx[i] + ox;
          gy = ty[i] + oy;
        } else {
          gx = dx[i] + Math.sin(now * 0.0006 + ph[i]) * 14;
          gy = dy[i] + Math.cos(now * 0.0005 + ph[i] * 1.3) * 14;
        }
        vx[i] += (gx - px[i]) * k;
        vy[i] += (gy - py[i]) * k;

        if (mouseOn) {
          const mx = px[i] - s.mx;
          const my = py[i] - s.my;
          const d2 = mx * mx + my * my;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = 1 - d / R;
            const force = f * f * P.repel * dt;
            vx[i] += (mx / d) * force;
            vy[i] += (my / d) * force;
          }
        }
        vx[i] *= damp;
        vy[i] *= damp;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
      }

      draw();
      s.raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (dead || s.running || !s.visible || s.w < 2 || still) return;
      s.running = true;
      s.last = performance.now();
      s.raf = requestAnimationFrame(frame);
    };

    const alloc = (n) => {
      s.n = n;
      s.px = new Float32Array(n); s.py = new Float32Array(n);
      s.vx = new Float32Array(n); s.vy = new Float32Array(n);
      s.tx = new Float32Array(n); s.ty = new Float32Array(n);
      s.dx = new Float32Array(n); s.dy = new Float32Array(n);
      s.rk = new Float32Array(n); s.ph = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        s.rk[i] = Math.random();
        s.ph[i] = Math.random() * 6.283;
        s.dx[i] = Math.random() * s.w;
        s.dy[i] = Math.random() * s.h;
        s.px[i] = s.dx[i];
        s.py[i] = s.dy[i];
      }
    };

    const makeTargets = () => {
      if (dead || s.w < 2 || s.h < 2 || !s.n) return;
      off.width = s.w;
      off.height = s.h;
      const S = Math.min(s.w, s.h) * 0.62;
      octx.clearRect(0, 0, s.w, s.h);
      octx.save();
      octx.translate(s.w / 2, s.h / 2);
      octx.scale(S, S);
      octx.strokeStyle = '#fff';
      octx.lineWidth = 0.045;
      octx.lineCap = 'round';
      octx.lineJoin = 'round';
      drawPlane(octx);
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
      if (total >= n) {
        const idx = new Uint32Array(total);
        for (let i = 0; i < total; i++) idx[i] = i;
        for (let i = 0; i < n; i++) {
          const j = i + Math.floor(Math.random() * (total - i));
          const t = idx[i]; idx[i] = idx[j]; idx[j] = t;
          s.tx[i] = xs[idx[i]] + (Math.random() - 0.5) * 1.6;
          s.ty[i] = ys[idx[i]] + (Math.random() - 0.5) * 1.6;
        }
      } else {
        for (let i = 0; i < n; i++) {
          const t = i < total ? i : Math.floor(Math.random() * total);
          s.tx[i] = xs[t] + (Math.random() - 0.5) * 1.6;
          s.ty[i] = ys[t] + (Math.random() - 0.5) * 1.6;
        }
      }
      if (still) settleStill();
    };

    const resize = () => {
      if (dead) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w < 2 || h < 2) { s.w = w; s.h = h; return; }
      if (w === s.w && h === s.h) return;

      const ow = s.w;
      const oh = s.h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.w = w;
      s.h = h;
      s.R = Math.min(100, Math.max(45, Math.min(w, h) * 0.2));
      s.color = getComputedStyle(wrap).color;

      const cap = w < 400 ? 1800 : P.max;
      const n = Math.min(cap, Math.max(Math.min(P.min, cap), Math.round((w * h) / P.density)));
      if (n !== s.n) {
        alloc(n);
      } else if (ow > 1 && oh > 1) {
        for (let i = 0; i < s.n; i++) {
          s.px[i] *= w / ow; s.py[i] *= h / oh;
          s.dx[i] *= w / ow; s.dy[i] *= h / oh;
        }
      }
      makeTargets();
      wake();
    };
    const scheduleResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };

    api.current.launch = () => {
      if (still) return;
      s.launching = true;
      s.lstart = performance.now();
      wake();
    };
    api.current.progress = () => { if (still) settleStill(); else wake(); };

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s.mx = e.clientX - r.left;
      s.my = e.clientY - r.top;
    };
    const onLeave = () => { s.mx = -9999; s.my = -9999; };

    const ro = new ResizeObserver(scheduleResize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      if (s.visible) { scheduleResize(); wake(); }
    });
    io.observe(wrap);
    const mo = new MutationObserver(() => {
      s.color = getComputedStyle(wrap).color;
      if (still) draw();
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

  useEffect(() => { api.current.progress?.(); }, [progress]);

  useEffect(() => {
    if (firstLaunch.current) { firstLaunch.current = false; return; }
    api.current.launch?.();
  }, [launchKey]);

  return (
    <div ref={wrapRef} className={`text-primary ${className}`} style={{ touchAction: 'pan-y' }}>
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" aria-hidden="true" />
    </div>
  );
};

export default ParticlePlane;