import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import ParticleShape from '../components/ParticlesShape';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    id: 'discovery',
    step: '01',
    title: 'Scope & Discovery',
    timeline: 'Day 1 to 2',
    shape: 'compass',
    summary:
      'We align on goals, core features and timeline, so there are no surprises mid-build.',
    points: ['Feature list & priorities', 'Tech stack decision', 'Milestones & delivery dates'],
    needs: 'Your goals, references and any existing designs',
    deliverable: 'Clear scope and a milestone roadmap',
  },
  {
    id: 'design',
    step: '02',
    title: 'UI Structure & Flow',
    timeline: 'Week 1',
    shape: 'wireframe',
    summary:
      'Clean layouts, responsive breakpoints and simple design tokens, planned before any heavy code.',
    points: ['Page and component layout', 'Mobile-first breakpoints', 'Motion plan'],
    needs: 'Feedback on the layout within 1 to 2 days',
    deliverable: 'Approved UI structure and component plan',
  },
  {
    id: 'build',
    step: '03',
    title: 'Iterative Development',
    timeline: 'Weeks 2 to 5',
    shape: 'code',
    summary:
      'Frontend, APIs and database built in small testable pieces, with regular progress updates.',
    points: ['Frontend & backend APIs', 'Database integration', 'Weekly demo builds'],
    needs: 'Quick replies on questions and demo feedback',
    deliverable: 'Working staging builds with clean Git history',
  },
  {
    id: 'launch',
    step: '04',
    title: 'Testing & Launch',
    timeline: 'Final week',
    shape: 'rocket',
    summary:
      'Performance checks, bug fixes and a smooth deployment to production.',
    points: ['Cross-device testing', 'Performance & bug fixes', 'Deployment & handover'],
    needs: 'Final approval and hosting access',
    deliverable: 'Live build, source code and post-launch support',
  },
];

const AUTOPLAY_SECONDS = 7;

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Process = () => {
  const sectionRef = useRef(null);
  const switching = useRef(false);
  const activeRef = useRef(0);
  const inView = useRef(false);
  const hovering = useRef(false);
  const timerTween = useRef(null);
  const firstRun = useRef(true);

  const [active, setActive] = useState(0);
  const current = STEPS[active];

  activeRef.current = active;

  // ---------- Smooth swap: blur-out -> change state -> blur-in ----------
  const go = (i) => {
    if (switching.current || i === activeRef.current) return;
    if (reduced()) {
      setActive(i);
      return;
    }
    switching.current = true;
    gsap.to(gsap.utils.toArray('.pc-anim', sectionRef.current), {
      opacity: 0,
      y: -10,
      filter: 'blur(8px)',
      duration: 0.3,
      stagger: 0.03,
      ease: 'power2.in',
      onComplete: () => setActive(i),
    });
  };

  const step = (dir) => go((activeRef.current + dir + STEPS.length) % STEPS.length);

  // ---------- 1) Scroll entrance + in-view tracking ----------
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 60%',
        end: 'bottom 20%',
        onToggle: (self) => {
          inView.current = self.isActive;
          timerTween.current?.paused(!self.isActive || hovering.current);
        },
      });

      if (reduced()) return;

      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 60%', once: true },
      });

      tl.fromTo(
        '.pc-label',
        { opacity: 0, y: 16, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, clearProps: 'filter' },
        0
      )
        .fromTo(
          '.pc-title',
          { opacity: 0, y: 24, filter: 'blur(12px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, clearProps: 'filter' },
          0.1
        )
        .fromTo(
          '.pc-mark',
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.65
        )
        .fromTo(
          '.pc-track',
          { scaleX: 0 },
          { scaleX: 1, duration: 1.4, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.3
        )
        .fromTo(
          '.pc-node',
          { opacity: 0, y: 20, filter: 'blur(10px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, stagger: 0.12, clearProps: 'filter,transform' },
          0.45
        )
        .fromTo(
          '.pc-panel',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.1, clearProps: 'transform' },
          0.7
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // ---------- 2) On step change: fill line, blur-in content, restart autoplay ----------
  useLayoutEffect(() => {
    const noMotion = reduced();
    const immediate = firstRun.current || noMotion;
    firstRun.current = false;
    const progress = active / (STEPS.length - 1);

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.set('.pc-fill', { scaleX: progress, transformOrigin: '0% 50%' });
        switching.current = false;
      } else {
        gsap.to('.pc-fill', {
          scaleX: progress,
          duration: 1,
          ease: 'expo.out',
          transformOrigin: '0% 50%',
          overwrite: 'auto',
        });
        gsap.fromTo(
          '.pc-anim',
          { opacity: 0, y: 16, filter: 'blur(10px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.9,
            stagger: 0.07,
            delay: 0.08,
            ease: 'expo.out',
            clearProps: 'filter,transform',
            onComplete: () => {
              switching.current = false;
            },
          }
        );
      }
    }, sectionRef);

    timerTween.current?.kill();
    if (!noMotion) {
      gsap.set('.pc-timer', { scaleX: 0, transformOrigin: '0% 50%' });
      timerTween.current = gsap.to('.pc-timer', {
        scaleX: 1,
        duration: AUTOPLAY_SECONDS,
        ease: 'none',
        paused: !inView.current || hovering.current,
        onComplete: () => step(1),
      });
    }

    return () => {
      ctx.revert();
      timerTween.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const pauseTimer = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    hovering.current = true;
    timerTween.current?.pause();
  };
  const resumeTimer = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    hovering.current = false;
    if (inView.current) timerTween.current?.resume();
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      onPointerEnter={pauseTimer}
      onPointerLeave={resumeTimer}
      style={{ height: '100svh', maxHeight: '100svh' }}
      className="pc-section relative w-full flex flex-col px-4 sm:px-6 lg:px-12 bg-background border-b border-border overflow-hidden"
    >
      <style>{`
        .pc-section {
          --pcn: clamp(0.65rem, 1.6vh, 0.85rem);
          padding-top: clamp(4.5rem, 10vh, 6rem);
          padding-bottom: clamp(1rem, 3vh, 2rem);
        }
        .pc-gap { gap: clamp(1rem, 3vh, 2rem); }
        .pc-title-text { font-size: clamp(1.4rem, min(4.4vw, 5.2vh), 2.6rem); }
        .pc-dot { width: var(--pcn); height: var(--pcn); }
        .pc-line { top: calc(var(--pcn) / 2 - 1px); }
        .pc-pad { padding: clamp(1.1rem, 3.4vh, 2.5rem) clamp(1.1rem, 3vw, 2.75rem); gap: clamp(0.6rem, 1.8vh, 1.25rem); }
        .pc-h3 { font-size: clamp(1.3rem, min(3.8vh, 3.4vw), 2.2rem); }
        @media (max-height: 800px) { .pc-needs { display: none !important; } }
        @media (max-height: 740px) { .pc-node-time { display: none !important; } }
        @media (max-height: 700px) { .pc-points { display: none !important; } }
        @media (max-height: 640px) { .pc-label { display: none !important; } }
        @media (max-height: 560px) { .pc-summary { display: none !important; } }
      `}</style>

      <div className="pc-gap relative z-10 max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col">
        {/* ---------- Header ---------- */}
        <div className="shrink-0 flex flex-col gap-3">
          <div className="pc-label inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Workflow
          </div>
          <h2 className="pc-title pc-title-text font-extrabold tracking-tight text-foreground leading-[1.15]">
            How we go from{' '}
            <span className="relative inline-block px-[0.25em]">
              <span className="pc-mark absolute inset-0 rounded-[0.25em] bg-primary" />
              <span className="relative text-primary-foreground">idea to live</span>
            </span>
          </h2>
        </div>

        {/* ---------- Timeline ---------- */}
        <div className="shrink-0 relative">
          <div aria-hidden="true" className="pc-line absolute left-[12.5%] right-[12.5%] h-0.5">
            <div className="pc-track absolute inset-0 rounded-full bg-border" />
            <div className="pc-fill absolute inset-0 rounded-full bg-primary origin-left scale-x-0" />
          </div>

          <ol className="relative grid grid-cols-4">
            {STEPS.map((s, i) => {
              const isCurrent = i === active;
              const isDone = i < active;
              return (
                <li key={s.id} className="pc-node flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Step ${s.step}: ${s.title}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className="group flex flex-col items-center gap-2.5 cursor-pointer"
                  >
                    <span
                      className={`pc-dot rounded-full border-2 bg-background transition-colors duration-500 ${
                        isCurrent
                          ? 'border-primary bg-primary'
                          : isDone
                            ? 'border-primary'
                            : 'border-border group-hover:border-foreground/40'
                      }`}
                    />
                    <span className="flex flex-col items-center gap-0.5 px-1">
                      <span
                        className={`font-mono text-[11px] transition-colors duration-500 ${
                          isCurrent ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      >
                        {s.step}
                      </span>
                      <span
                        className={`text-[11px] sm:text-sm font-bold tracking-tight leading-tight text-balance transition-colors duration-500 ${
                          isCurrent
                            ? 'text-foreground'
                            : 'text-muted-foreground group-hover:text-foreground'
                        }`}
                      >
                        {s.title}
                      </span>
                      <span className="pc-node-time hidden sm:block font-mono text-[11px] text-muted-foreground">
                        {s.timeline}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ---------- Detail panel ---------- */}
        <div className="pc-panel relative flex-1 min-h-0 grid grid-cols-1 grid-rows-[minmax(70px,0.7fr)_minmax(0,1.3fr)] lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] rounded-3xl border border-border overflow-hidden">
          {/* autoplay countdown */}
          <span
            aria-hidden="true"
            className="pc-timer absolute top-0 left-0 right-0 h-0.5 bg-primary origin-left scale-x-0 z-10"
          />

          {/* info */}
          <div className="pc-pad order-2 lg:order-1 min-h-0 flex flex-col justify-center">
            <div className="pc-anim flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
              <span className="text-primary">Step {current.step}</span>
              <span className="text-border">/</span>
              <span>{current.timeline}</span>
            </div>

            <h3 className="pc-anim pc-h3 font-extrabold tracking-tight text-foreground leading-tight text-balance">
              {current.title}
            </h3>

            <p className="pc-anim pc-summary text-sm sm:text-base text-muted-foreground leading-relaxed max-w-md">
              {current.summary}
            </p>

            <ul className="pc-anim pc-points flex flex-col gap-1.5">
              {current.points.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-sm text-foreground">
                  <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="pc-anim grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-4 border-t border-border font-mono text-[11px]">
              <div>
                <span className="block text-muted-foreground">You get</span>
                <span className="text-foreground">{current.deliverable}</span>
              </div>
              <div className="pc-needs">
                <span className="block text-muted-foreground">I need from you</span>
                <span className="text-foreground">{current.needs}</span>
              </div>
            </div>
          </div>

          {/* particles */}
          <div className="order-1 lg:order-2 relative min-h-0 border-b lg:border-b-0 lg:border-l border-border">
            <ParticleShape shape={current.shape} className="absolute inset-0" />
            <span className="pointer-events-none absolute top-4 left-5 font-mono text-[11px] text-muted-foreground">
              0{active + 1} / 0{STEPS.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Process;