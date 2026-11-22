import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check } from 'lucide-react';
import ParticleText from '../components/ParticlesText';

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    id: 'fullstack',
    title: 'Full-Stack Web Applications',
    tag: 'MERN & MEAN',
    word: 'MERN',
    description:
      'Complete web apps with authentication, REST APIs, database design and a clean, maintainable codebase.',
    deliverables: ['React or Angular frontend', 'Node.js & Express API', 'MongoDB data modeling'],
    timeline: '3 to 6 weeks',
    bestFor: 'Startups & SaaS MVPs',
  },
  {
    id: 'desktop',
    title: 'Desktop & Local-First Apps',
    tag: 'Electron.js',
    word: 'ELECTRON',
    description:
      'Cross-platform desktop tools that work offline, handle files natively and sync when a connection is available.',
    deliverables: ['Windows, macOS & Linux builds', 'Offline storage & file access', 'Auto-update setup'],
    timeline: '4 to 8 weeks',
    bestFor: 'Internal tools & utilities',
  },
  {
    id: 'ui-motion',
    title: 'Responsive UI & Motion',
    tag: 'Tailwind & GSAP',
    word: 'MOTION',
    description:
      'Fast, accessible interfaces with purposeful animation that fit every screen size without clutter.',
    deliverables: ['Mobile-first layouts', 'GSAP scroll animations', 'Reusable component system'],
    timeline: '1 to 3 weeks',
    bestFor: 'Portfolios & landing pages',
  },
  {
    id: 'automation',
    title: 'API Integrations & Automation',
    tag: 'n8n & Webhooks',
    word: 'n8n',
    description:
      'Connect your tools with payments, AI and webhooks, so repetitive manual work runs on its own.',
    deliverables: ['Payment & AI integration', 'n8n workflow pipelines', 'Webhook & REST connectors'],
    timeline: '1 to 2 weeks',
    bestFor: 'Teams saving manual effort',
  },
];

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Services = () => {
  const sectionRef = useRef(null);
  const idxRef = useRef(0);
  const pending = useRef(null);
  const switching = useRef(false);
  const mounted = useRef(false);

  const [idx, setIdx] = useState(0);
  const active = SERVICES[idx];

  // ---------- Swap: blur-out -> change state -> blur-in ----------
  const go = (next) => {
    if (next === idxRef.current && !switching.current) return;
    if (switching.current) {
      pending.current = next;
      return;
    }
    if (reduced()) {
      idxRef.current = next;
      setIdx(next);
      return;
    }
    switching.current = true;
    gsap.to(gsap.utils.toArray('.dt-anim', sectionRef.current), {
      opacity: 0,
      y: -8,
      filter: 'blur(8px)',
      duration: 0.28,
      stagger: 0.025,
      ease: 'power2.in',
      onComplete: () => {
        idxRef.current = next;
        setIdx(next);
      },
    });
  };

  const onRowEnter = (e, i) => {
    if (e.pointerType === 'mouse') go(i);
  };

  // ---------- 1) Scroll entrance ----------
  useLayoutEffect(() => {
    if (reduced()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 60%', once: true },
      });

      tl.fromTo(
        '.sv-label',
        { opacity: 0, y: 16, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, clearProps: 'filter' },
        0
      )
        .fromTo(
          '.sv-title',
          { opacity: 0, y: 24, filter: 'blur(12px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, clearProps: 'filter' },
          0.1
        )
        .fromTo(
          '.sv-mark',
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.65
        )
        .fromTo(
          '.sv-row',
          { opacity: 0, x: -20, filter: 'blur(10px)' },
          { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1, stagger: 0.08, clearProps: 'filter,transform' },
          0.3
        )
        .fromTo(
          '.sv-detail',
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 1.1, clearProps: 'transform' },
          0.4
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // ---------- 2) Blur-in after every swap ----------
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const finish = () => {
      switching.current = false;
      const next = pending.current;
      pending.current = null;
      if (next !== null && next !== idxRef.current) go(next);
    };

    if (reduced()) {
      finish();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dt-anim',
        { opacity: 0, y: 14, filter: 'blur(10px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.8,
          stagger: 0.06,
          ease: 'expo.out',
          clearProps: 'filter,transform',
          onComplete: finish,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [idx]);

  return (
    <section
      id="services"
      ref={sectionRef}
      style={{ height: '100svh', maxHeight: '100svh' }}
      className="sv-section relative w-full flex flex-col px-4 sm:px-6 lg:px-12 bg-background border-b border-border overflow-hidden"
    >
      <style>{`
        .sv-section { padding-top: clamp(4.5rem, 10vh, 6rem); padding-bottom: clamp(1rem, 3vh, 2rem); }
        .sv-gap { gap: clamp(1rem, 3vh, 2rem); }
        .sv-title-text { font-size: clamp(1.4rem, min(4.4vw, 5.2vh), 2.6rem); }
        .sv-name { font-size: clamp(1.25rem, 3.6vh, 2rem); }
        .sv-pad { padding: clamp(1rem, 3vh, 2rem) clamp(1.1rem, 3vw, 2.5rem); gap: clamp(0.6rem, 1.8vh, 1.2rem); }
        @media (max-height: 760px) { .sv-meta { display: none !important; } }
        @media (max-height: 700px) { .sv-deliv { display: none !important; } }
        @media (max-height: 640px) { .sv-label { display: none !important; } }
        @media (max-height: 580px) { .sv-desc { display: none !important; } }
      `}</style>

      <div className="sv-gap relative z-10 max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col">
        {/* ---------- Header ---------- */}
        <div className="shrink-0 flex flex-col gap-3">
          <div className="sv-label inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Services
          </div>
          <h2 className="sv-title sv-title-text font-extrabold tracking-tight text-foreground leading-[1.15]">
            What I build for{' '}
            <span className="relative inline-block px-[0.25em]">
              <span className="sv-mark absolute inset-0 rounded-[0.25em] bg-primary" />
              <span className="relative text-primary-foreground">clients &amp; teams</span>
            </span>
          </h2>
        </div>

        {/* ---------- Main: list + detail ---------- */}
        <div className="flex-1 min-h-0 grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,4.5fr)_minmax(0,7.5fr)] lg:grid-rows-[minmax(0,1fr)] rounded-3xl border border-border overflow-hidden">
          {/* List */}
          <div
            role="tablist"
            aria-label="Services"
            className="flex lg:flex-col gap-2 lg:gap-0 p-2 lg:p-0 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b lg:border-b-0 lg:border-r border-border min-h-0"
          >
            {SERVICES.map((s, i) => {
              const isActive = i === idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => go(i)}
                  onFocus={() => go(i)}
                  onPointerEnter={(e) => onRowEnter(e, i)}
                  className={`sv-row group relative shrink-0 lg:shrink lg:flex-1 lg:min-h-0 flex items-center gap-3 lg:gap-5 text-left cursor-pointer px-4 lg:px-7 py-2 lg:py-0 rounded-full lg:rounded-none border lg:border-0 lg:border-b border-border lg:last:border-b-0 transition-colors duration-500 ${
                    isActive ? 'border-foreground/30' : 'hover:border-foreground/20'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-0.5 bg-primary transition-all duration-500 ${
                      isActive ? 'h-1/2 opacity-100' : 'h-0 opacity-0'
                    }`}
                  />
                  <span
                    className={`font-mono text-[11px] transition-colors duration-500 ${
                      isActive ? 'text-primary' : 'text-muted-foreground'
                    }`}
                  >
                    0{i + 1}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={`hidden lg:block truncate font-bold tracking-tight text-base xl:text-lg transition-colors duration-500 ${
                        isActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
                      }`}
                    >
                      {s.title}
                    </span>
                    <span
                      className={`block truncate font-mono text-[11px] lg:mt-0.5 whitespace-nowrap transition-colors duration-500 ${
                        isActive ? 'text-foreground lg:text-muted-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {s.tag}
                    </span>
                  </span>

                  <ArrowUpRight
                    className={`hidden lg:block w-4 h-4 shrink-0 transition-all duration-500 ${
                      isActive
                        ? 'opacity-100 text-primary'
                        : 'opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Detail: particles on top, info below */}
          <div className="sv-detail min-h-0 flex flex-col" role="tabpanel">
            <div className="relative flex-1 min-h-[70px] border-b border-border">
              <ParticleText text={active.word} className="absolute inset-0" />
              <span className="pointer-events-none absolute top-4 left-5 font-mono text-[11px] text-muted-foreground">
                0{idx + 1} / 0{SERVICES.length}
              </span>
            </div>

            <div className="sv-pad shrink-0 flex flex-col">
              <div className="dt-anim">
                <h3 className="sv-name font-extrabold tracking-tight text-foreground leading-[1.1] text-balance">
                  {active.title}
                </h3>
              </div>

              <p className="sv-desc dt-anim text-sm text-muted-foreground leading-relaxed max-w-lg">
                {active.description}
              </p>

              <ul className="sv-deliv dt-anim flex flex-col gap-1.5">
                {active.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-foreground">
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="sv-meta dt-anim grid grid-cols-2 gap-4 pt-4 border-t border-border font-mono text-[11px]">
                <div>
                  <span className="block text-muted-foreground">Timeline</span>
                  <span className="text-foreground">{active.timeline}</span>
                </div>
                <div>
                  <span className="block text-muted-foreground">Best for</span>
                  <span className="text-foreground">{active.bestFor}</span>
                </div>
              </div>

              <div className="dt-anim">
                <a
                  href="#contact"
                  className="group/cta inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-primary hover:bg-[#85D11B] text-primary-foreground font-semibold text-sm transition-colors duration-300"
                >
                  Start a project
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;