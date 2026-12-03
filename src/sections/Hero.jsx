import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';

const EMAIL = 'hassanahmad.develop@gmail.com';

const INTRO =
  'Welcome to **Hassan Dev Hub — Hassan Ahmad’s MERN & MEAN Stack portfolio focused on clean architecture, responsive interfaces, and reliable full-stack applications.';

const TECH = [
  'MongoDB',
  'Express',
  'React',
  'Node.js',
  'Angular',
  'Firebase',
  'Supabase',
  'Socket.io',
  'REST APIs',
  'Payment Integration',
  'AI Integration',
  'Python',
  'PHP',
];

// Particles ye words banate hain, har shape ke neeche chhota note aata hai
const SHAPES = [
  { lines: ['FULL', 'STACK'], note: 'End-to-end web applications' },
  { lines: ['MERN', 'MEAN'], note: 'MongoDB · Express · React / Angular · Node' },
  { lines: ['REST', 'APIs'], note: 'Clean, secure & documented endpoints' },
  { lines: ['REAL', 'TIME'], note: 'Socket.io chat, live updates & tracking' },
  { lines: ['PAY', 'MENTS'], note: 'Third-party payment gateway integration' },
  { lines: ['AI', 'READY'], note: 'AI features integrated into your product' },
];

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PARTICLE = {
  size: 1.5,
  density: 42,
  min: 1400,
  max: 5200,
  spring: 0.07,
  damp: 0.6,
  repel: 0.2,
  sand: 700,
  interval: 5000,
};

const ParticleShape = ({ className = '', onChange }) => {
  const canvasRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const P = PARTICLE;
    const still = reduced();
    let dead = false;
    let resizeRaf = 0;
    let timer = 0;

    const off = document.createElement('canvas');
    const octx = off.getContext('2d', { willReadFrequently: true });
    const family = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    const s = {
      w: 0,
      h: 0,
      n: 0,
      px: new Float32Array(0),
      py: new Float32Array(0),
      vx: new Float32Array(0),
      vy: new Float32Array(0),
      tx: new Float32Array(0),
      ty: new Float32Array(0),
      dl: new Float32Array(0),
      mx: -9999,
      my: -9999,
      R: 60,
      color: '#5C990A',
      shapes: [],
      shape: 0,
      visible: false,
      running: false,
      raf: 0,
      last: 0,
      start: 0,
      maxDelay: 0,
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
      if (!s.visible || s.w < 2) {
        s.running = false;
        return;
      }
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
          (Math.abs(vx[i]) > 0.02 ||
            Math.abs(vy[i]) > 0.02 ||
            Math.abs(tx[i] - px[i]) > 0.1 ||
            Math.abs(ty[i] - py[i]) > 0.1)
        ) {
          moving = true;
        }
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
      s.px = grow(s.px);
      s.py = grow(s.py);
      s.vx = grow(s.vx);
      s.vy = grow(s.vy);
      s.tx = grow(s.tx);
      s.ty = grow(s.ty);
      s.dl = grow(s.dl);
      for (let i = oldN; i < n; i++) {
        s.px[i] = s.w / 2 + (Math.random() - 0.5) * s.w * 0.6;
        s.py[i] = s.h / 2 + (Math.random() - 0.5) * s.h * 0.4;
      }
      s.n = n;
    };

    const sampleShape = ({ lines }) => {
      off.width = s.w;
      off.height = s.h;
      octx.clearRect(0, 0, s.w, s.h);

      octx.font = `800 100px ${family}`;
      const maxTw = Math.max(...lines.map((l) => octx.measureText(l).width || 1));
      const lh = 1.05;
      const size = Math.min(
        (s.w * 0.86 * 100) / maxTw,
        (s.h * 0.62) / (lines.length * lh)
      );

      octx.font = `800 ${size}px ${family}`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#000';

      const total = lines.length * size * lh;
      const startY = s.h * 0.46 - total / 2 + (size * lh) / 2;
      lines.forEach((l, i) => octx.fillText(l, s.w / 2, startY + i * size * lh));

      const data = octx.getImageData(0, 0, s.w, s.h).data;
      const xs = [];
      const ys = [];
      for (let y = 0; y < s.h; y += 2) {
        for (let x = 0; x < s.w; x += 2) {
          if (data[(y * s.w + x) * 4 + 3] > 128) {
            xs.push(x);
            ys.push(y);
          }
        }
      }
      return { xs: Int32Array.from(xs), ys: Int32Array.from(ys) };
    };

    const assign = (index, immediate = false) => {
      const sh = s.shapes[index];
      if (dead || !sh || !sh.xs.length || !s.n) return;
      const { xs, ys } = sh;
      const total = xs.length;
      const n = s.n;

      const pick = new Uint32Array(n);
      if (total >= n) {
        const idx = new Uint32Array(total);
        for (let i = 0; i < total; i++) idx[i] = i;
        for (let i = 0; i < n; i++) {
          const j = i + Math.floor(Math.random() * (total - i));
          const t = idx[i];
          idx[i] = idx[j];
          idx[j] = t;
          pick[i] = idx[i];
        }
      } else {
        for (let i = 0; i < n; i++) {
          pick[i] = i < total ? i : Math.floor(Math.random() * total);
        }
      }
      pick.sort((a, b) => xs[a] - xs[b] || ys[a] - ys[b]);

      const order = Array.from({ length: n }, (_, i) => i);
      order.sort((a, b) => s.px[a] - s.px[b] || s.py[a] - s.py[b]);

      for (let k = 0; k < n; k++) {
        const p = order[k];
        const t = pick[k];
        s.tx[p] = xs[t] + (Math.random() - 0.5) * 1.6;
        s.ty[p] = ys[t] + (Math.random() - 0.5) * 1.6;
        s.dl[p] = immediate ? 0 : Math.random() * P.sand;
        if (still) {
          s.px[p] = s.tx[p];
          s.py[p] = s.ty[p];
          s.vx[p] = 0;
          s.vy[p] = 0;
        }
      }

      s.color = getComputedStyle(canvas).color || s.color;
      s.start = performance.now();
      s.maxDelay = immediate ? 0 : P.sand + 50;

      if (still) draw();
      else wake();
    };

    const resize = () => {
      if (dead) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w < 2 || h < 2) {
        s.w = w;
        s.h = h;
        return;
      }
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
      s.R = Math.min(90, Math.max(40, Math.min(w, h) * 0.14));

      if (!first && ow > 1 && oh > 1) {
        for (let i = 0; i < s.n; i++) {
          s.px[i] *= w / ow;
          s.py[i] *= h / oh;
        }
      }

      const cap = w < 400 ? 3000 : P.max;
      const n = Math.min(cap, Math.max(Math.min(P.min, cap), Math.round((w * h) / P.density)));
      ensurePool(n);
      s.shapes = SHAPES.map(sampleShape);
      assign(s.shape, !first);
    };

    const scheduleResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (inside) {
        s.mx = e.clientX - r.left;
        s.my = e.clientY - r.top;
        wake();
      } else if (s.mx > -999) {
        s.mx = -9999;
        s.my = -9999;
        wake();
      }
    };
    const onLeave = () => {
      s.mx = -9999;
      s.my = -9999;
      wake();
    };

    const ro = new ResizeObserver(scheduleResize);
    ro.observe(parent);

    const io = new IntersectionObserver(
      ([entry]) => {
        s.visible = entry.isIntersecting;
        if (s.visible) {
          scheduleResize();
          wake();
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const mo = new MutationObserver(() => {
      s.color = getComputedStyle(canvas).color || s.color;
      if (still) draw();
      else wake();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      canvas.addEventListener('pointerleave', onLeave);

      timer = window.setInterval(() => {
        s.shape = (s.shape + 1) % SHAPES.length;
        assign(s.shape, false);
        onChangeRef.current && onChangeRef.current(s.shape);
      }, P.interval);
    }

    resize();

    return () => {
      dead = true;
      cancelAnimationFrame(s.raf);
      cancelAnimationFrame(resizeRaf);
      clearInterval(timer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className={className}>
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full text-primary" />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Hero                                                              */
/* ------------------------------------------------------------------ */
const Hero = () => {
  const heroRef = useRef(null);
  const marqueeRef = useRef(null);
  const noteRef = useRef(null);
  const [shapeIdx, setShapeIdx] = useState(0);

  useEffect(() => {
    if (!noteRef.current || reduced()) return;
    gsap.fromTo(
      noteRef.current,
      { opacity: 0, y: 6, filter: 'blur(6px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'power3.out', clearProps: 'filter' }
    );
  }, [shapeIdx]);

  useLayoutEffect(() => {
    const noMotion = reduced();

    const ctx = gsap.context(() => {
      if (noMotion) return;

      const tl = gsap.timeline({
        delay: 0.5,
        defaults: { ease: 'expo.out' },
      });

      tl.fromTo(
        '.hero-badge',
        { opacity: 0, y: 20, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, clearProps: 'filter' },
        0
      )
        .fromTo(
          '.hero-line',
          { yPercent: 110, opacity: 0, filter: 'blur(14px)' },
          {
            yPercent: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.2,
            stagger: 0.14,
            clearProps: 'filter',
          },
          0.15
        )
        .fromTo(
          '.hero-mark',
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.9
        )
        .fromTo(
          '.hero-word',
          { opacity: 0, y: 10, filter: 'blur(8px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.8,
            stagger: 0.03,
            clearProps: 'filter',
          },
          0.7
        )
        .fromTo(
          '.hero-fade',
          { opacity: 0, y: 20, filter: 'blur(10px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1,
            stagger: 0.12,
            clearProps: 'filter',
          },
          0.95
        )
        .fromTo(
          '.hero-canvas',
          { opacity: 0, filter: 'blur(12px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 1.6, ease: 'power2.out', clearProps: 'filter' },
          0.4
        )
        .fromTo(
          '.hero-marquee',
          { opacity: 0 },
          { opacity: 1, duration: 1.2, ease: 'power2.out' },
          1.2
        );

      gsap.to('.status-ping', {
        scale: 2.4,
        opacity: 0,
        duration: 1.6,
        repeat: -1,
        ease: 'power2.out',
      });

      gsap.to(marqueeRef.current, {
        xPercent: -50,
        duration: 35,
        ease: 'none',
        repeat: -1,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      aria-label={`Hero — ${EMAIL}`}
      ref={heroRef}
      style={{ height: '100svh', maxHeight: '100svh' }}
      className="relative w-full flex flex-col bg-background border-b border-border overflow-hidden"
    >
      <style>{`
        .hx-text { gap: clamp(0.6rem, 2vh, 1.25rem); }
        .hx-h1 { font-size: clamp(1.6rem, min(7vw, 6.4vh), 3rem); }
        .hx-intro { font-size: clamp(0.8rem, 1.8vh, 1rem); }
        @media (min-width: 1024px) {
          .hx-h1 { font-size: clamp(1.9rem, min(4.2vw, 7.4vh), 3.75rem); }
        }
        @media (max-height: 560px) { .hx-intro, .hx-badge { display: none !important; } }
      `}</style>

      <div className="flex-1 min-h-0 px-5 sm:px-8 lg:px-12 pt-24 pb-3">
        <div className="h-full w-full max-w-6xl mx-auto flex flex-col lg:grid lg:grid-cols-2 lg:items-center gap-3 lg:gap-12">
          <div className="order-1 lg:order-2 flex-1 min-h-[90px] lg:h-full lg:flex-none lg:min-h-[320px] lg:max-h-[560px] relative">
            <ParticleShape className="hero-canvas absolute inset-0" onChange={setShapeIdx} />
            <p
              ref={noteRef}
              key={shapeIdx}
              className="absolute bottom-0 inset-x-0 text-center font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground"
            >
              {SHAPES[shapeIdx].note}
            </p>
          </div>

          <div className="hx-text order-2 lg:order-1 shrink-0 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="hero-badge hx-badge inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground">
              <span className="relative flex w-2 h-2">
                <span className="status-ping absolute inline-flex w-full h-full rounded-full bg-primary" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-primary" />
              </span>
              Hassan Dev Hub · Available for work
            </div>

            <h1 className="hx-h1 font-extrabold tracking-tight text-foreground leading-[1.1] text-balance">
              <span className="block overflow-hidden py-[0.1em]">
                <span className="hero-line block">Building fast, scalable</span>
              </span>
              <span className="block overflow-hidden py-[0.1em]">
                <span className="hero-line block">
                  <span className="relative inline-block px-[0.25em]">
                    <span className="hero-mark absolute inset-0 rounded-[0.2em] bg-primary" />
                    <span className="relative text-primary-foreground">web experiences</span>
                  </span>{' '}
                  with precision.
                </span>
              </span>
            </h1>

            <p className="hx-intro text-muted-foreground max-w-md leading-relaxed">
              {INTRO.split(' ').map((w, i) =>
                w.startsWith('**') ? (
                  <strong
                    key={i}
                    className="hero-word inline-block mr-[0.28em] font-semibold text-foreground"
                  >
                    {w.replaceAll('**', '')}
                  </strong>
                ) : (
                  <span key={i} className="hero-word inline-block mr-[0.28em]">
                    {w}
                  </span>
                )
              )}
            </p>

            <div className="hero-fade hx-buttons flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href="#projects"
                className="group/btn inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-primary hover:bg-[#85D11B] text-primary-foreground font-semibold text-sm transition-colors duration-300"
              >
                View My Work
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center justify-center h-11 px-6 rounded-xl border border-border bg-transparent hover:bg-secondary text-foreground font-semibold text-sm transition-colors duration-300"
              >
                Get in Touch
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        className="hero-marquee relative shrink-0 h-12 flex items-center border-t border-border overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)',
        }}
      >
        <div ref={marqueeRef} className="flex w-max">
          {[0, 1].map((g) => (
            <div key={g} aria-hidden={g === 1} className="flex shrink-0 items-center gap-10 pr-10">
              {TECH.map((t) => (
                <span
                  key={`${g}-${t}`}
                  className="inline-flex items-center gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground"
                >
                  {t}
                  <span className="w-1 h-1 rounded-full bg-primary" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;