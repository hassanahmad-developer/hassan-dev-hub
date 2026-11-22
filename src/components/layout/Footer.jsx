import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '../../lib/lenis';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import ParticleName from '../../components/ParticleName';
import HaParticleLogo from '../HaParticleLogo';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: 'Work', href: '#projects' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
];

const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com' },
  { label: 'Email', href: 'mailto:hassanahmad.develop@gmail.com' },
];

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const linkClass =
  'group inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground transition-colors duration-300';

const Footer = () => {
  const footerRef = useRef(null);

  const scrollToTop = () => {
    scrollToTarget(0, { immediate: reduced(), duration: reduced() ? 0 : 1.1 });
  };

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ft-item',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: footerRef.current, start: 'top 85%', once: true },
        }
      );
    }, footerRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="w-full px-4 sm:px-6 lg:px-12 pt-12 pb-6 bg-background border-t border-border overflow-hidden"
    >
      <style>{`
        .ft-name { height: clamp(11rem, 52vw, 15rem); }
        @media (min-width: 640px) { .ft-name { height: clamp(9rem, 17vw, 17rem); } }
      `}</style>

      <div className="max-w-6xl mx-auto flex flex-col gap-10">
        {/* ---------- Top row ---------- */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="ft-item max-w-xs flex flex-col gap-2.5">
            <div className="inline-flex items-center gap-2.5 font-extrabold text-lg tracking-tight text-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" />
              HASSAN<span className="text-primary">.DEV</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              MERN &amp; MEAN Stack Developer building fast, clean web and desktop software.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="ft-item flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground/70">
              Navigate
            </span>
            {NAV_LINKS.map((l) => (
              <a key={l.label} href={l.href} className={linkClass}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="ft-item flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground/70">
              Elsewhere
            </span>
            {SOCIAL_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className={linkClass}
              >
                {l.label}
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        </div>

        {/* ---------- Particle name ---------- */}
        <div className="ft-item flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-muted-foreground">
            <span>Hassan Ahmad</span>
            <span>Click the name to scatter it</span>
          </div>
          <ParticleName text="HASSAN AHMAD" className="ft-name w-full cursor-pointer" />
        </div>

        {/* ---------- Bottom row ---------- */}
        <div className="ft-item pt-5 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-muted-foreground">
          <span>
            © {new Date().getFullYear()} Hassan Ahmad. Built with React, Tailwind &amp; GSAP.
          </span>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 text-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Open to freelance &amp; full-time
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border hover:border-foreground/30 hover:bg-secondary text-foreground transition-colors duration-300 cursor-pointer"
            >
              Top
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;