import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { scrollToTarget } from '../../lib/lenis';

const EMAIL = 'hassanahmad.develop@gmail.com';

const NAV_ITEMS = [
  { id: 'projects', label: 'Work', href: '#projects' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'process', label: 'Process', href: '#process' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Navbar = () => {
  const wrapRef = useRef(null);
  const navRef = useRef(null);
  const pillRef = useRef(null);
  const progressRef = useRef(null);
  const overlayRef = useRef(null);
  const linkRefs = useRef({});
  const placeRef = useRef(() => {});
  const menuTl = useRef(null);
  const menuMounted = useRef(false);
  const openRef = useRef(false);
  const hiddenRef = useRef(false);
  const lockUntil = useRef(0);
  const targetRef = useRef('');

  const [active, setActive] = useState('');
  const [hover, setHover] = useState('');
  const [open, setOpen] = useState(false);

  // one pill: follows hover, returns to the active section on leave
  const target = hover || active;
  targetRef.current = target;
  openRef.current = open;

  // ---------- show / hide (transform + opacity only) ----------
  const setHidden = (hide) => {
    const wrap = wrapRef.current;
    if (!wrap || hiddenRef.current === hide) return;
    hiddenRef.current = hide;
    if (reduced()) {
      gsap.set(wrap, { yPercent: hide ? -160 : 0, opacity: hide ? 0 : 1 });
      return;
    }
    gsap.to(wrap, {
      yPercent: hide ? -160 : 0,
      opacity: hide ? 0 : 1,
      duration: hide ? 0.45 : 0.7,
      ease: hide ? 'power3.in' : 'expo.out',
      overwrite: 'auto',
    });
  };

  // ---------- smooth anchor navigation ----------
  const go = (e, href) => {
    const el = document.getElementById(href.slice(1));
    if (!el) return;
    e.preventDefault();
    document.body.style.overflow = ''; // mobile menu locks scroll
    lockUntil.current = performance.now() + 1000;
    setHidden(false);
    setOpen(false);
    scrollToTarget(el, { immediate: reduced(), duration: reduced() ? 0 : 1.1, offset: 0 });
    history.replaceState(null, '', href);
  };

  // ---------- initial hidden state for the mobile menu ----------
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const q = gsap.utils.selector(overlay);
    gsap.set(overlay, { autoAlpha: 0 });
    gsap.set(q('.m-link'), { opacity: 0, y: 30, filter: 'blur(12px)' });
    gsap.set(q('.m-line'), { scaleX: 0, transformOrigin: '0% 50%' });
    gsap.set(q('.m-fade'), { opacity: 0, y: 20, filter: 'blur(10px)' });
  }, []);

  // ---------- 1) entrance ----------
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (reduced()) return;
    gsap.fromTo(
      wrap,
      { y: -40, opacity: 0, filter: 'blur(10px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, delay: 0.2, ease: 'expo.out', clearProps: 'filter' }
    );
    return () => gsap.killTweensOf(wrap);
  }, []);

  // ---------- 2) scroll: progress line + hide on scroll down ----------
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      const d = y - lastY;
      if (Math.abs(d) > 6) {
        if (performance.now() > lockUntil.current) {
          setHidden(d > 0 && y > 240 && !openRef.current);
        }
        lastY = y;
      }
      if (y < 80) setHidden(false);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- 3) scroll-spy with IntersectionObserver (no scroll math) ----------
  useEffect(() => {
    const ids = ['home', ...NAV_ITEMS.map((n) => n.id)];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActive(entry.target.id === 'home' ? '' : entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // ---------- 4) single sliding pill ----------
  useLayoutEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;

    const place = (instant) => {
      const link = linkRefs.current[targetRef.current];
      if (!link) {
        gsap.to(pill, { opacity: 0, duration: 0.3, overwrite: 'auto' });
        return;
      }
      const vals = { x: link.offsetLeft, width: link.offsetWidth };
      const hidden = Number(gsap.getProperty(pill, 'opacity')) < 0.01;
      if (instant || hidden || reduced()) {
        gsap.set(pill, vals);
        gsap.to(pill, { opacity: 1, duration: reduced() ? 0 : 0.35, overwrite: 'auto' });
      } else {
        gsap.to(pill, { ...vals, opacity: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' });
      }
    };
    placeRef.current = place;
    place(false);
  }, [target]);

  // keep pill correct on resize / font load
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(() => placeRef.current(true));
    ro.observe(nav);
    document.fonts?.ready.then(() => placeRef.current(true));
    return () => ro.disconnect();
  }, []);

  // ---------- 5) mobile menu ----------
  useEffect(() => {
    if (!menuMounted.current) {
      menuMounted.current = true;
      return;
    }
    const overlay = overlayRef.current;
    const q = gsap.utils.selector(overlay);
    const quick = reduced();

    menuTl.current && menuTl.current.kill();

    if (open) {
      document.body.style.overflow = 'hidden';
      setHidden(false);
      menuTl.current = gsap
        .timeline()
        .to(overlay, { autoAlpha: 1, duration: quick ? 0 : 0.45, ease: 'power2.out' })
        .to(q('.m-line'), { scaleX: 1, duration: 0.9, stagger: 0.07, ease: 'expo.out' }, '-=0.2')
        .to(
          q('.m-link'),
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.08, ease: 'expo.out' },
          '<'
        )
        .to(q('.m-fade'), { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out' }, '-=0.5');
    } else {
      document.body.style.overflow = '';
      menuTl.current = gsap
        .timeline()
        .to([...q('.m-link'), ...q('.m-fade')], {
          opacity: 0,
          y: -12,
          filter: 'blur(10px)',
          duration: 0.3,
          stagger: 0.03,
          ease: 'power2.in',
        })
        .to(overlay, { autoAlpha: 0, duration: quick ? 0 : 0.35, ease: 'power2.inOut' }, '-=0.15')
        .set(q('.m-link'), { opacity: 0, y: 30, filter: 'blur(12px)' })
        .set(q('.m-line'), { scaleX: 0 })
        .set(q('.m-fade'), { opacity: 0, y: 20, filter: 'blur(10px)' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ---------- 6) Escape / resize / cleanup ----------
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = '';
    };
  }, []);

  const lineBase = 'absolute left-0 right-0 h-0.5 rounded-full bg-current transition-all duration-500';

  return (
    <>
      {/* page scroll progress */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-0.5 z-[60] bg-primary origin-left pointer-events-none"
        style={{ transform: 'scaleX(0)' }}
      />

      <div
        ref={wrapRef}
        onFocusCapture={() => setHidden(false)}
        className="fixed inset-x-0 top-4 z-50 flex justify-center px-3 pointer-events-none"
      >
        <header className="pointer-events-auto flex items-center justify-between gap-6 lg:gap-8 w-full md:w-fit whitespace-nowrap rounded-full border border-border bg-background py-1.5 pl-2 pr-1.5">
          {/* Brand */}
          <a
            href="#home"
            onClick={(e) => go(e, '#home')}
            aria-label="Home"
            className="inline-flex items-center gap-2.5 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="relative w-9 h-9 rounded-full border border-border inline-flex items-center justify-center font-extrabold text-sm tracking-tight text-foreground">
              H
              <span className="absolute -top-0.5 -right-0.5 flex w-2.5 h-2.5">
                <span className="absolute inline-flex w-full h-full rounded-full bg-primary opacity-60 animate-ping" />
                <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-background" />
              </span>
            </span>
            <span className="hidden lg:inline font-mono text-[11px] text-muted-foreground">
              Available for work
            </span>
          </a>

          {/* Desktop nav */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            onPointerLeave={() => setHover('')}
            className="relative hidden md:flex shrink-0 items-center gap-0.5 p-1 rounded-full border border-border"
          >
            <span
              ref={pillRef}
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-0 w-0 rounded-full bg-primary opacity-0 pointer-events-none"
            />
            {NAV_ITEMS.map((item) => {
              const onPill = target === item.id;
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  ref={(el) => (linkRefs.current[item.id] = el)}
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(item.id)}
                  onFocus={() => setHover(item.id)}
                  onBlur={() => setHover('')}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative z-10 px-4 py-1.5 rounded-full font-mono text-xs font-medium select-none transition-colors duration-300 focus-visible:outline-none ${
                    onPill
                      ? 'text-primary-foreground font-semibold'
                      : isActive
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* CTA + burger */}
          <div className="flex items-center shrink-0">
            <a
              href="#contact"
              onClick={(e) => go(e, '#contact')}
              className="group/cta hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-primary hover:bg-[#85D11B] text-primary-foreground font-semibold text-xs transition-colors duration-300"
            >
              Hire Me
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setOpen((p) => !p)}
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="mx-1 md:hidden w-9 h-9 rounded-full border border-border hover:bg-secondary flex items-center justify-center text-foreground transition-colors duration-300 cursor-pointer active:scale-90"
            >
              <span className="relative block w-4 h-4">
                <span className={`${lineBase} ${open ? 'top-[7px] rotate-45' : 'top-[4px]'}`} />
                <span className={`${lineBase} ${open ? 'top-[7px] -rotate-45' : 'top-[10px]'}`} />
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Fullscreen mobile menu */}
      <div
        ref={overlayRef}
        id="mobile-menu"
        aria-hidden={!open}
        className="md:hidden fixed inset-0 z-40 bg-background invisible opacity-0 overflow-hidden"
      >
        <div className="h-full flex flex-col justify-between px-8 pt-28 pb-10">
          <nav aria-label="Mobile navigation">
            {NAV_ITEMS.map((item, i) => {
              const isActive = active === item.id;
              return (
                <div key={item.id} className="relative">
                  <a
                    href={item.href}
                    onClick={(e) => go(e, item.href)}
                    className={`m-link group flex items-center justify-between py-4 text-4xl font-extrabold tracking-tight transition-colors duration-500 ${
                      isActive ? 'text-primary' : 'text-foreground hover:text-primary'
                    }`}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-xs font-medium text-muted-foreground">0{i + 1}</span>
                      {item.label}
                    </span>
                    <ArrowUpRight className="w-6 h-6 opacity-40 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </a>
                  <span className="m-line absolute bottom-0 left-0 h-px w-full bg-border" />
                </div>
              );
            })}
          </nav>

          <div className="m-fade flex flex-col gap-4">
            <a
              href="#contact"
              onClick={(e) => go(e, '#contact')}
              className="inline-flex items-center justify-center gap-2 w-full h-12 rounded-full bg-primary hover:bg-[#85D11B] text-primary-foreground font-semibold text-sm transition-colors duration-300"
            >
              Hire Me
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="text-center font-mono text-xs text-muted-foreground hover:text-foreground transition-colors duration-300"
            >
              {EMAIL}
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;