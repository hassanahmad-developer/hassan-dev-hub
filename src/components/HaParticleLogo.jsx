import React, { useEffect, useRef } from 'react';

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const HaParticleLogo = ({
  size = 180,
  className = '',
  interactive = true,
}) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    const still = reduced();
    let dead = false;
    let rafId = 0;

    // Offscreen canvas to sample the HA + upward arrow geometry
    const off = document.createElement('canvas');
    const octx = off.getContext('2d', { willReadFrequently: true });

    const state = {
      w: 0,
      h: 0,
      dpr: 1,
      particles: [],
      mx: -9999,
      my: -9999,
      radius: 46,
      start: performance.now(),
    };

    const buildTargets = (w, h) => {
      const logical = Math.min(w, h);
      const scale = logical / 160;
      off.width = Math.max(2, Math.round(w));
      off.height = Math.max(2, Math.round(h));
      octx.clearRect(0, 0, off.width, off.height);

      // Draw tilted H and A without center crossbar so the upward arrow replaces it
      octx.save();
      octx.translate(w * 0.5, h * 0.52);
      // Slight top-right tilt (-9 deg in canvas coordinates tilts top toward +X)
      octx.rotate((-9 * Math.PI) / 180);

      octx.lineCap = 'round';
      octx.lineJoin = 'round';

      const strokeW = Math.max(7, 11 * scale);
      const topY = -44 * scale;
      const botY = 44 * scale;

      // --- Left Letter: H (left & right verticals, no middle bar) ---
      const hLeftX = -52 * scale;
      const hRightX = -14 * scale;

      octx.strokeStyle = '#111812';
      octx.lineWidth = strokeW;

      octx.beginPath();
      octx.moveTo(hLeftX, topY);
      octx.lineTo(hLeftX, botY);
      octx.moveTo(hRightX, topY);
      octx.lineTo(hRightX, botY);
      octx.stroke();

      // --- Right Letter: A (two angled legs, no middle bar) ---
      const aPeakX = 34 * scale;
      const aLeftFootX = 12 * scale;
      const aRightFootX = 56 * scale;

      octx.beginPath();
      octx.moveTo(aLeftFootX, botY);
      octx.lineTo(aPeakX, topY);
      octx.lineTo(aRightFootX, botY);
      octx.stroke();

      // --- Center Success Arrow (replaces H & A center lines, ~85% formed) ---
      const arrowX = 10 * scale;
      const tailBotY = 38 * scale;
      const tipY = -46 * scale;
      const headSize = 13 * scale;
      const arrowSpan = tailBotY - tipY;
      // 85% of the shaft is already formed
      const formedEndY = tailBotY - arrowSpan * 0.85;

      // 85% settled arrow shaft
      octx.strokeStyle = '#5C990A';
      octx.lineWidth = Math.max(5.5, 8.5 * scale);
      octx.beginPath();
      octx.moveTo(arrowX, tailBotY);
      octx.lineTo(arrowX, formedEndY);
      octx.stroke();

      // Arrowhead (high-contrast dark + lime tip)
      octx.strokeStyle = '#111812';
      octx.lineWidth = Math.max(5.5, 8.5 * scale);
      octx.beginPath();
      octx.moveTo(arrowX - headSize, tipY + headSize);
      octx.lineTo(arrowX, tipY);
      octx.lineTo(arrowX + headSize, tipY + headSize);
      octx.stroke();

      octx.restore();

      // Sample points from offscreen alpha
      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(2, Math.floor(2.2 * scale));
      const pts = [];

      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const idx = (y * off.width + x) * 4;
          if (img[idx + 3] > 120) {
            const isArrowRegion = x > w * 0.43 && x < w * 0.62;
            pts.push({
              tx: x,
              ty: y,
              isArrowRegion,
            });
          }
        }
      }

      // 85% of arrow points start right on target (already formed); remaining 15% + joining particles drift in
      const list = pts.map((pt, i) => {
        const isFormedArrow = pt.isArrowRegion && (i % 20) < 17; // ~85% formed
        const angle = (i * 2.39996) % (Math.PI * 2);
        const scatterDist = (14 + (i % 9) * 4.5) * scale;

        const startX = isFormedArrow
          ? pt.tx
          : pt.tx + Math.cos(angle) * scatterDist;
        const startY = isFormedArrow
          ? pt.ty
          : pt.ty + Math.sin(angle) * scatterDist;

        const color = pt.isArrowRegion
          ? i % 3 === 0
            ? '#9AE62E'
            : '#111812'
          : i % 6 === 0
            ? '#5C990A'
            : '#111812';

        return {
          x: still ? pt.tx : startX,
          y: still ? pt.ty : startY,
          vx: 0,
          vy: 0,
          tx: pt.tx,
          ty: pt.ty,
          isFormedArrow,
          isArrowRegion: pt.isArrowRegion,
          size: (pt.isArrowRegion ? 2.4 : 2.1) * Math.max(0.85, scale),
          color,
          phase: (i % 17) * 0.37,
          delay: isFormedArrow ? 0 : (i % 12) * 0.045,
        };
      });

      state.particles = list;
    };

    const resize = () => {
      if (dead) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(2, Math.round(rect.width));
      const h = Math.max(2, Math.round(rect.height));
      state.w = w;
      state.h = h;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.radius = Math.max(28, Math.min(w, h) * 0.28);

      canvas.width = Math.round(w * state.dpr);
      canvas.height = Math.round(h * state.dpr);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

      buildTargets(w, h);
    };

    const render = (now) => {
      if (dead) return;
      const elapsed = (now - state.start) / 1000;

      ctx.clearRect(0, 0, state.w, state.h);

      // Subtle lime glow behind the upward arrow
      const glow = ctx.createRadialGradient(
        state.w * 0.52,
        state.h * 0.44,
        2,
        state.w * 0.52,
        state.h * 0.44,
        Math.min(state.w, state.h) * 0.34
      );
      glow.addColorStop(0, 'rgba(154, 230, 46, 0.22)');
      glow.addColorStop(1, 'rgba(154, 230, 46, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, state.w, state.h);

      // Gentle upward lift pulse for the arrow / forming particles
      const liftOffset = still ? 0 : Math.sin(elapsed * 2.2) * 2.6;

      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];

        if (!still) {
          const activeT = Math.max(0, elapsed - p.delay);
          const pull = p.isFormedArrow ? 0.14 : 0.055;
          const targetY = p.ty + liftOffset;

          p.vx += (p.tx - p.x) * pull;
          p.vy += (targetY - p.y) * pull;

          // Subtle joining weave for unformed/joining particles
          if (!p.isFormedArrow) {
            const settle = Math.min(1, activeT / 1.8);
            const weave = (1 - settle * 0.75) * 0.35;
            p.vx += Math.cos(elapsed * 2.6 + p.phase) * weave;
            p.vy += Math.sin(elapsed * 2.6 + p.phase) * weave;
          }

          // Pointer interaction
          if (interactive && state.mx > -900) {
            const dx = p.x - state.mx;
            const dy = p.y - state.my;
            const d2 = dx * dx + dy * dy;
            const r = state.radius;
            if (d2 < r * r && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const force = ((r - d) / r) * 0.65;
              p.vx += (dx / d) * force;
              p.vy += (dy / d) * force;
            }
          }

          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!still) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onMove = (e) => {
      if (!interactive) return;
      const r = wrap.getBoundingClientRect();
      state.mx = e.clientX - r.left;
      state.my = e.clientY - r.top;
    };

    const onLeave = () => {
      state.mx = -9999;
      state.my = -9999;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    rafId = requestAnimationFrame(render);

    if (interactive) {
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerleave', onLeave);
    }

    return () => {
      dead = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (interactive) {
        wrap.removeEventListener('pointermove', onMove);
        wrap.removeEventListener('pointerleave', onLeave);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={wrapRef}
      style={{ width: size, height: size }}
      className={`relative select-none rounded-2xl bg-[#FFFFFF] border border-[#DCE6DC] overflow-hidden ${className}`}
      aria-label="HA monogram logo with upward arrow"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default HaParticleLogo;