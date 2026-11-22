import React, { useLayoutEffect, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, MapPin } from 'lucide-react';
import ParticleShape from '../components/ParticlesShape';

gsap.registerPlugin(ScrollTrigger);

// Sab text apne hisaab se badal lena
const MOODS = [
  { shape: 'coffee', caption: 'Powered by chai & coffee' },
  { shape: 'code', caption: 'Clean code, always' },
  { shape: 'smile', caption: 'Easy to work with' },
  { shape: 'rocket', caption: 'Ship it, then improve it' },
];

const FACTS = [
  { label: 'Based in', value: 'Faisalabad, Pakistan' },
  { label: 'Experience', value: '1+ year, MERN & MEAN' },
  { label: 'Working', value: 'Remote, worldwide' },
  { label: 'Building now', value: 'Puffer, a desktop canvas' },
];

const VALUES = [
  'I keep code simple and readable',
  'I reply fast and explain clearly',
  'I finish what I start',
];

const CYCLE_MS = 4200;

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const About = () => {
  const sectionRef = useRef(null);
  const capRef = useRef(null);
  const inView = useRef(false);
  const [mood, setMood] = useState(0);

  // auto-cycle (pauses off-screen, resets after a manual click)
  useEffect(() => {
    if (reduced()) return;
    const id = setInterval(() => {
      if (inView.current) setMood((m) => (m + 1) % MOODS.length);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [mood]);

  // caption soft swap
  useEffect(() => {
    if (!capRef.current || reduced()) return;
    gsap.fromTo(
      capRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', clearProps: 'transform' }
    );
  }, [mood]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 70%',
        end: 'bottom 20%',
        onToggle: (self) => (inView.current = self.isActive),
      });

      if (reduced()) return;

      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 60%', once: true },
      });

      tl.fromTo(
        '.ab-label',
        { opacity: 0, y: 16, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, clearProps: 'filter' },
        0
      )
        .fromTo(
          '.ab-title',
          { opacity: 0, y: 24, filter: 'blur(12px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, clearProps: 'filter' },
          0.1
        )
        .fromTo(
          '.ab-mark',
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.65
        )
        .fromTo(
          '.ab-card',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.1, clearProps: 'transform' },
          0.3
        )
        .fromTo(
          '.ab-item',
          { opacity: 0, y: 14, filter: 'blur(8px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.08, clearProps: 'filter,transform' },
          0.6
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      style={{ height: '100svh', maxHeight: '100svh' }}
      className="ab-section relative w-full flex flex-col px-4 sm:px-6 lg:px-12 bg-background border-b border-border overflow-hidden"
    >
      <style>{`
        .ab-section { padding-top: clamp(4.5rem, 10vh, 6rem); padding-bottom: clamp(1rem, 3vh, 2rem); }
        .ab-gap { gap: clamp(1rem, 3vh, 2rem); }
        .ab-title-text { font-size: clamp(1.4rem, min(4.4vw, 5.2vh), 2.6rem); }
        .ab-pad { padding: clamp(1.1rem, 3.6vh, 2.75rem) clamp(1.1rem, 3vw, 2.75rem); gap: clamp(0.7rem, 2vh, 1.4rem); }
        .ab-lead { font-size: clamp(1rem, 2.4vh, 1.35rem); }
        @media (max-height: 800px) { .ab-values { display: none !important; } }
        @media (max-height: 700px) { .ab-facts { display: none !important; } }
        @media (max-height: 640px) { .ab-label { display: none !important; } }
        @media (max-height: 580px) { .ab-body { display: none !important; } }
      `}</style>

      <div className="ab-gap relative z-10 max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col">
        {/* ---------- Header ---------- */}
        <div className="shrink-0 flex flex-col gap-3">
          <div className="ab-label inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            About
          </div>
          <h2 className="ab-title ab-title-text font-extrabold tracking-tight text-foreground leading-[1.15]">
            A developer who cares about{' '}
            <span className="relative inline-block px-[0.25em]">
              <span className="ab-mark absolute inset-0 rounded-[0.25em] bg-primary" />
              <span className="relative text-primary-foreground">the small things</span>
            </span>
          </h2>
        </div>

        {/* ---------- Card ---------- */}
        <div className="ab-card flex-1 min-h-0 grid grid-cols-1 grid-rows-[minmax(90px,0.55fr)_minmax(0,1.45fr)] lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] rounded-3xl border border-border overflow-hidden">
          {/* particles */}
          <div className="relative min-h-0 border-b lg:border-b-0 lg:border-r border-border">
            <ParticleShape shape={MOODS[mood].shape} className="absolute inset-0" />

            <span className="pointer-events-none absolute top-4 left-5 inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              Faisalabad
            </span>

            <div className="absolute left-5 right-5 bottom-4 flex items-center justify-between gap-3">
              <span ref={capRef} className="font-mono text-[11px] text-muted-foreground truncate">
                {MOODS[mood].caption}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {MOODS.map((m, i) => (
                  <button
                    key={m.shape}
                    type="button"
                    onClick={() => setMood(i)}
                    aria-label={m.caption}
                    aria-current={i === mood ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                      i === mood ? 'w-6 bg-primary' : 'w-1.5 bg-border hover:bg-foreground/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* story */}
          <div className="ab-pad min-h-0 flex flex-col justify-center">
            <p className="ab-item ab-lead font-bold tracking-tight text-foreground leading-snug text-balance">
              Hi, I&apos;m Hassan. I turn ideas into fast, tidy web and desktop apps that people
              enjoy using.
            </p>

            <p className="ab-item ab-body text-sm text-muted-foreground leading-relaxed max-w-lg">
              I work with the MERN and MEAN stacks, and I like pairing solid backends with
              interfaces that feel calm and smooth. When I&apos;m not shipping client work, I&apos;m
              building my own tools and learning something new.
            </p>

            <ul className="ab-item ab-values flex flex-col gap-1.5">
              {VALUES.map((v) => (
                <li key={v} className="flex items-center gap-2.5 text-sm text-foreground">
                  <span className="w-1 h-1 rounded-full bg-primary shrink-0" />
                  {v}
                </li>
              ))}
            </ul>

            <dl className="ab-item ab-facts grid grid-cols-2 gap-x-6 gap-y-3 pt-4 border-t border-border font-mono text-[11px]">
              {FACTS.map((f) => (
                <div key={f.label} className="min-w-0">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="text-foreground truncate">{f.value}</dd>
                </div>
              ))}
            </dl>

            <div className="ab-item flex flex-wrap items-center gap-3">
              <a
                href="#contact"
                className="group/cta inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-primary hover:bg-[#85D11B] text-primary-foreground font-semibold text-sm transition-colors duration-300"
              >
                Let&apos;s talk
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
              </a>
              <a
                href="#projects"
                className="inline-flex items-center h-10 px-5 rounded-xl border border-border hover:bg-secondary text-foreground font-semibold text-sm transition-colors duration-300"
              >
                See my work
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;