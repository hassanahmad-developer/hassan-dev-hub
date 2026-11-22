import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, FolderGit2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PROJECTS = [
  {
    id: 'puffer',
    name: 'Puffer',
    tagline: 'Infinite Canvas Workspace',
    category: 'Desktop & AI',
    year: '2026',
    description:
      'Local-first infinite canvas desktop app with editable text blocks, drag-and-drop file grids and peer-to-peer LAN video calling.',
    stack: ['Electron.js', 'React', 'Tailwind CSS', 'WebRTC'],
    liveUrl: '#',
    repoUrl: '#',
  },
  {
    id: 'devkit',
    name: 'DevKit',
    tagline: 'Local-First Utility Suite',
    category: 'Frontend',
    year: '2026',
    description:
      'All-in-one offline developer toolkit with JSON formatter, regex tester, JWT decoder and color converter.',
    stack: ['React', 'Vite', 'Tailwind CSS', 'Shadcn UI'],
    liveUrl: '#',
    repoUrl: '#',
  },
  {
    id: 'dev-vault',
    name: 'Dev Vault',
    tagline: 'Code Snippet Manager',
    category: 'Full-Stack',
    year: '2026',
    description:
      'Full-stack snippet organizer with syntax highlighting, tag-based search and cloud sync for fast developer workflows.',
    stack: ['MongoDB', 'Express', 'React', 'Node.js'],
    liveUrl: '#',
    repoUrl: '#',
  },
  {
    id: 'zero-ai',
    name: 'ZERO',
    tagline: 'Desktop AI Voice Assistant',
    category: 'Desktop & AI',
    year: '2026',
    description:
      'Personal desktop assistant with local speech synthesis, system automation triggers and n8n webhook integrations.',
    stack: ['Node.js', 'n8n', 'Local TTS', 'REST API'],
    liveUrl: '#',
    repoUrl: '#',
  },
];

const AUTOPLAY_SECONDS = 6;

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Particles: dots that form the active project's name                 */
/* ------------------------------------------------------------------ */
const PARTICLE = {
  size: 1, // dot size in px
  density: 55, // lower = more particles (px² per particle)
  min: 1500, // min particles
  max: 4500, // max particles
  spring: 0.07, // pull toward target
  damp: 0.6, // velocity damping (no bounce)
  repel: 0.2, // mouse push strength
  stagger: 380, // ms for left-to-right reveal
};

const ParticleText = ({ text, className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const textRef = useRef(text);
  const api = useRef({});

  textRef.current = text;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    const P = PARTICLE;
    const still = reduced();
    let dead = false;
    let resizeRaf = 0;

    const off = document.createElement('canvas');
    const octx = off.getContext('2d', { willReadFrequently: true });

    const s = {
      w: 0,
      h: 0,
      dpr: 1,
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
      R: 80,
      color: '#84cc16',
      label: null,
      visible: false,
      running: false,
      raf: 0,
      last: 0,
      start: 0,
      maxDelay: 0,
    };

    // ---------- draw ----------
    const draw = () => {
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      for (let i = 0; i < s.n; i++) ctx.rect(s.px[i], s.py[i], P.size, P.size);
      ctx.fill();
    };

    // ---------- loop (sleeps when everything is settled) ----------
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

      if (moving || mouseOn) {
        s.raf = requestAnimationFrame(frame);
      } else {
        s.running = false;
      }
    };

    const wake = () => {
      if (dead || s.running || !s.visible || s.w < 2) return;
      s.running = true;
      s.last = performance.now();
      s.raf = requestAnimationFrame(frame);
    };

    // ---------- particle pool ----------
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
        s.px[i] = Math.random() * s.w;
        s.py[i] = Math.random() * s.h;
      }
      s.n = n;
    };

    // ---------- targets from text ----------
    const makeTargets = (label, immediate = false) => {
      if (dead || s.w < 2 || s.h < 2 || !s.n) return;
      s.label = label;

      off.width = s.w;
      off.height = s.h;
      const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
      let fs = s.h * 0.25;
      octx.font = `800 ${fs}px ${family}`;
      const measured = octx.measureText(label).width;
      const maxW = s.w * 0.58;
      if (measured > maxW) fs *= maxW / measured;
      octx.font = `800 ${fs}px ${family}`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#fff';
      octx.clearRect(0, 0, s.w, s.h);
      octx.fillText(label, s.w / 2, s.h / 2);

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
      const total = xs.length;
      if (!total) return;

      // pick exactly n targets (random subset, or reuse points if too few)
      const n = s.n;
      const pick = new Array(n);
      if (total >= n) {
        const idx = Array.from({ length: total }, (_, i) => i);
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

      // match particles to targets by position (short, non-crossing paths)
      const order = Array.from({ length: n }, (_, i) => i);
      order.sort((a, b) => s.px[a] - s.px[b] || s.py[a] - s.py[b]);

      const minX = xs[pick[0]];
      const spanX = Math.max(1, xs[pick[n - 1]] - minX);

      for (let k = 0; k < n; k++) {
        const p = order[k];
        const t = pick[k];
        s.tx[p] = xs[t] + (Math.random() - 0.5) * 1.8;
        s.ty[p] = ys[t] + (Math.random() - 0.5) * 1.8;
        s.dl[p] = immediate
          ? 0
          : ((xs[t] - minX) / spanX) * P.stagger + Math.random() * 60;
        if (still) {
          s.px[p] = s.tx[p];
          s.py[p] = s.ty[p];
          s.vx[p] = 0;
          s.vy[p] = 0;
        }
      }

      s.color = getComputedStyle(wrap).color;
      s.start = performance.now();
      s.maxDelay = immediate ? 0 : P.stagger + 80;

      if (still) draw();
      else wake();
    };
    api.current.makeTargets = (label) => {
      if (label !== s.label) makeTargets(label, false);
    };

    // ---------- resize (debounced, no animation restart) ----------
    const resize = () => {
      if (dead) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w < 2 || h < 2) {
        s.w = w;
        s.h = h;
        return;
      }
      if (w === s.w && h === s.h) return;

      const first = s.n === 0;
      const ow = s.w;
      const oh = s.h;

      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * s.dpr);
      canvas.height = Math.round(h * s.dpr);
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      s.w = w;
      s.h = h;
      s.R = Math.min(110, Math.max(50, Math.min(w, h) * 0.18));

      // keep particles in place relative to the new size
      if (!first && ow > 1 && oh > 1) {
        for (let i = 0; i < s.n; i++) {
          s.px[i] *= w / ow;
          s.py[i] *= h / oh;
        }
      }

      const n = Math.min(P.max, Math.max(P.min, Math.round((w * h) / P.density)));
      ensurePool(n);
      makeTargets(textRef.current, !first);
    };

    const scheduleResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };

    // ---------- pointer ----------
    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s.mx = (e.clientX - r.left) * (wrap.clientWidth / r.width);
      s.my = (e.clientY - r.top) * (wrap.clientHeight / r.height);
      wake();
    };
    const onLeave = () => {
      s.mx = -9999;
      s.my = -9999;
      wake();
    };

    // ---------- observers ----------
    const ro = new ResizeObserver(scheduleResize);
    ro.observe(wrap);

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
    io.observe(wrap);

    // theme change -> repaint with new color
    const mo = new MutationObserver(() => {
      s.color = getComputedStyle(wrap).color;
      if (still) draw();
      else wake();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointercancel', onLeave);

    // re-sample once the real font is loaded
    document.fonts?.ready.then(() => {
      if (!dead && s.n) makeTargets(textRef.current, true);
    });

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

  // morph when the project changes
  useEffect(() => {
    api.current.makeTargets?.(text);
  }, [text]);

  return (
    <div ref={wrapRef} className={`text-primary ${className}`} style={{ touchAction: 'pan-y' }}>
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" aria-hidden="true" />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Projects section                                                    */
/* ------------------------------------------------------------------ */
const Projects = () => {
  const sectionRef = useRef(null);
  const barRefs = useRef([]);
  const progressTween = useRef(null);
  const idxRef = useRef(0);
  const switching = useRef(false);
  const started = useRef(false);
  const mounted = useRef(false);

  const [idx, setIdx] = useState(0);
  const active = PROJECTS[idx];

  // ---------- Auto-advance progress bar ----------
  const startProgress = (i) => {
    if (reduced()) return;
    progressTween.current?.kill();
    gsap.set(barRefs.current, { scaleX: 0 });
    progressTween.current = gsap.to(barRefs.current[i], {
      scaleX: 1,
      duration: AUTOPLAY_SECONDS,
      ease: 'none',
      onComplete: () => go((idxRef.current + 1) % PROJECTS.length),
    });
  };

  // ---------- Smooth swap: blur-out -> change state -> blur-in ----------
  const go = (next) => {
    if (switching.current || next === idxRef.current) return;
    if (reduced()) {
      idxRef.current = next;
      setIdx(next);
      return;
    }
    switching.current = true;
    progressTween.current?.kill();
    gsap.to(gsap.utils.toArray('.hl-anim', sectionRef.current), {
      opacity: 0,
      y: -10,
      filter: 'blur(8px)',
      duration: 0.35,
      stagger: 0.03,
      ease: 'power2.in',
      onComplete: () => {
        idxRef.current = next;
        setIdx(next);
      },
    });
  };

  // ---------- 1) Scroll entrance ----------
  useLayoutEffect(() => {
    if (reduced()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 60%', once: true },
        onStart: () => {
          started.current = true;
          startProgress(idxRef.current);
        },
      });

      tl.fromTo(
        '.pj-label',
        { opacity: 0, y: 16, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, clearProps: 'filter' },
        0
      )
        .fromTo(
          '.pj-title',
          { opacity: 0, y: 24, filter: 'blur(12px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, clearProps: 'filter' },
          0.1
        )
        .fromTo(
          '.pj-mark',
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.65
        )
        .fromTo(
          '.hl-card',
          { opacity: 0, y: 30, filter: 'blur(12px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.2, clearProps: 'filter,transform' },
          0.25
        )
        .fromTo(
          '.tile-anim',
          { opacity: 0, y: 20, filter: 'blur(10px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1,
            stagger: 0.08,
            clearProps: 'filter,transform',
          },
          0.5
        );
    }, sectionRef);

    return () => {
      ctx.revert();
      progressTween.current?.kill();
    };
  }, []);

  // ---------- 2) Blur-in after every swap ----------
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (reduced()) {
      switching.current = false;
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hl-anim',
        { opacity: 0, y: 16, filter: 'blur(10px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.9,
          stagger: 0.07,
          ease: 'expo.out',
          clearProps: 'filter,transform',
          onComplete: () => {
            switching.current = false;
          },
        }
      );
    }, sectionRef);

    if (started.current) startProgress(idx);

    return () => ctx.revert();
  }, [idx]);

  // ---------- Pause on hover ----------
  const pause = () => progressTween.current?.pause();
  const resume = () => progressTween.current?.resume();

  return (
    <section
      id="projects"
      ref={sectionRef}
      onMouseEnter={pause}
      onMouseLeave={resume}
      style={{ height: '100svh', maxHeight: '100svh' }}
      className="pj-section relative w-full flex flex-col px-4 sm:px-6 lg:px-12 bg-background border-b border-border overflow-hidden"
    >
      <style>{`
        .pj-section { padding-top: clamp(4.5rem, 10vh, 6rem); padding-bottom: clamp(1rem, 3vh, 2rem); }
        .pj-gap { gap: clamp(1rem, 3vh, 2rem); }
        .pj-title-text { font-size: clamp(1.4rem, min(4.4vw, 5.2vh), 2.6rem); }
        .pj-name { font-size: clamp(1.75rem, 5.5vh, 3.25rem); }
        .pj-info { padding: clamp(1.25rem, 4vh, 2.75rem) clamp(1.25rem, 3.5vw, 3rem); gap: clamp(0.75rem, 2vh, 1.5rem); }
        .pj-tile { padding: clamp(0.7rem, 2vh, 1.1rem) clamp(0.85rem, 1.5vw, 1.25rem); }
        @media (max-height: 780px) { .pj-tile-tag { display: none !important; } }
        @media (max-height: 700px) { .pj-desc { display: none !important; } }
        @media (max-height: 620px) { .pj-label { display: none !important; } .pj-stack { display: none !important; } }
      `}</style>

      <div className="pj-gap relative z-10 max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col">
        {/* ---------- Header ---------- */}
        <div className="shrink-0 flex flex-col gap-3">
          <div className="pj-label inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Selected Work
          </div>
          <h2 className="pj-title pj-title-text font-extrabold tracking-tight text-foreground leading-[1.15]">
            Built for speed &amp;{' '}
            <span className="relative inline-block px-[0.25em]">
              <span className="pj-mark absolute inset-0 rounded-[0.25em] bg-primary" />
              <span className="relative text-primary-foreground">real-world scale</span>
            </span>
          </h2>
        </div>

        {/* ---------- Highlight: particles (left) + project (right) ---------- */}
        <article className="hl-card flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] rounded-3xl border border-border overflow-hidden">
          {/* LEFT: particles */}
          <div className="relative hidden lg:block min-h-0 border-r border-border">
            <ParticleText text={active.name} className="absolute inset-0" />
            <span className="pointer-events-none absolute top-5 left-6 font-mono text-[11px] text-muted-foreground">
              0{idx + 1} / 0{PROJECTS.length}
            </span>
            <span className="pointer-events-none absolute bottom-5 left-6 font-mono text-[11px] text-muted-foreground">
              Move your cursor over the dots
            </span>
          </div>

          {/* RIGHT: project info */}
          <div className="pj-info min-h-0 flex flex-col justify-center">
            <div className="hl-anim flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span className="text-primary lg:hidden">0{idx + 1}</span>
              <span className="text-border lg:hidden">/</span>
              <span>{active.category}</span>
              <span className="text-border">/</span>
              <span>{active.year}</span>
            </div>

            <div className="hl-anim">
              <h3 className="pj-name font-extrabold tracking-tight text-foreground leading-[1.05]">
                {active.name}
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground mt-1.5">
                {active.tagline}
              </p>
            </div>

            <p className="pj-desc hl-anim text-sm text-muted-foreground leading-relaxed max-w-md">
              {active.description}
            </p>

            <div className="pj-stack hl-anim flex flex-wrap gap-1.5 pt-4 border-t border-border">
              {active.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md border border-border font-mono text-[11px] text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="hl-anim flex items-center gap-3">
              <a
                href={active.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="group/live inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-primary hover:bg-[#85D11B] text-primary-foreground font-semibold text-sm transition-colors duration-300"
              >
                Live Demo
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
              </a>
              <a
                href={active.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl border border-border hover:bg-secondary text-foreground font-semibold text-sm transition-colors duration-300"
              >
                <FolderGit2 className="w-4 h-4 text-muted-foreground" />
                Source
              </a>
            </div>
          </div>
        </article>

        {/* ---------- Simple project tiles ---------- */}
        <div className="shrink-0 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PROJECTS.map((p, i) => {
            const isActive = i === idx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => go(i)}
                aria-current={isActive ? 'true' : undefined}
                className={`tile-anim pj-tile group relative overflow-hidden text-left rounded-2xl border cursor-pointer transition-colors duration-500 ${isActive
                    ? 'border-foreground/25'
                    : 'border-border hover:border-foreground/20'
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] transition-colors duration-500 ${isActive ? 'text-primary' : 'text-muted-foreground'
                      }`}
                  >
                    0{i + 1}
                  </span>
                  <ArrowUpRight
                    className={`w-3.5 h-3.5 shrink-0 transition-all duration-500 ${isActive
                        ? 'opacity-100 text-primary'
                        : 'opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'
                      }`}
                  />
                </div>
                <span
                  className={`block truncate mt-1 font-bold tracking-tight text-sm sm:text-base transition-colors duration-500 ${isActive
                      ? 'text-foreground'
                      : 'text-muted-foreground group-hover:text-foreground'
                    }`}
                >
                  {p.name}
                </span>
                <span className="pj-tile-tag block truncate font-mono text-[11px] text-muted-foreground">
                  {p.category}
                </span>

                <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-border/60">
                  <span
                    ref={(el) => (barRefs.current[i] = el)}
                    className="block h-full w-full origin-left bg-primary"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Projects;