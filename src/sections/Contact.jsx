import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import emailjs from '@emailjs/browser';
import { Copy, Check, Send, ArrowUpRight, ArrowUp } from 'lucide-react';
import ParticlePlane from '../components/ParticlesPlane';

gsap.registerPlugin(ScrollTrigger);

const EMAIL = 'hassanahmad.develop@gmail.com';

const PROJECT_TYPES = [
  'Full-Stack Web App',
  'React / Frontend UI',
  'Desktop App (Electron)',
  'API & Automation',
];

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const clockFormat = () =>
  new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Karachi',
  }).format(new Date());

const inlineInput =
  'inline-block align-baseline bg-transparent rounded-none border-0 border-b border-border focus:border-foreground outline-none px-1 py-0.5 font-semibold text-foreground placeholder:font-normal placeholder:text-muted-foreground/60 transition-colors duration-300';

const Contact = () => {
  const sectionRef = useRef(null);
  const doneRef = useRef(null);

  const [type, setType] = useState(PROJECT_TYPES[0]);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [launchKey, setLaunchKey] = useState(0);
  const [time, setTime] = useState(clockFormat());
  const [form, setForm] = useState({ name: '', email: '', brief: '' });

  const emailOk = /^\S+@\S+\.\S+$/.test(form.email.trim());
  const progress =
    (form.name.trim() ? 0.25 : 0) +
    (emailOk ? 0.25 : 0) +
    Math.min(form.brief.trim().length / 80, 1) * 0.5;
  const pct = Math.round(progress * 100);

  useEffect(() => {
    const id = setInterval(() => setTime(clockFormat()), 30000);
    return () => clearInterval(id);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  const update = (field) => (e) => {
    setSent(false);
    setError('');
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  // Sends the message through EmailJS (no mail app needed).
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !emailOk || sending) return;

    setSending(true);
    setError('');
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name.trim(),
          from_email: form.email.trim(),
          project_type: type,
          message: form.brief.trim() || '(no brief added)',
        },
        { publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY }
      );
      setSent(true);
      setLaunchKey((k) => k + 1);
      setForm({ name: '', email: '', brief: '' });
    } catch (err) {
      console.error('EmailJS error', err);
      setError('Could not send. Please email me directly.');
    } finally {
      setSending(false);
    }
  };

  useLayoutEffect(() => {
    if (!sent || !doneRef.current || reduced()) return;
    gsap.fromTo(
      doneRef.current,
      { opacity: 0, y: 8, filter: 'blur(8px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out', clearProps: 'filter,transform' }
    );
  }, [sent]);

  // ---------- Entrance ----------
  useLayoutEffect(() => {
    if (reduced()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: sectionRef.current, start: 'top 60%', once: true },
      });

      tl.fromTo(
        '.ct-label',
        { opacity: 0, y: 16, filter: 'blur(10px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, clearProps: 'filter' },
        0
      )
        .fromTo(
          '.ct-title',
          { opacity: 0, y: 24, filter: 'blur(12px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, clearProps: 'filter' },
          0.1
        )
        .fromTo(
          '.ct-mark',
          { scaleX: 0 },
          { scaleX: 1, duration: 1, ease: 'expo.inOut', transformOrigin: '0% 50%' },
          0.65
        )
        .fromTo(
          '.ct-left',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.1, clearProps: 'transform' },
          0.3
        )
        .fromTo(
          '.ct-letter',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.1, clearProps: 'transform' },
          0.4
        )
        .fromTo(
          '.ct-foot',
          { opacity: 0 },
          { opacity: 1, duration: 0.9 },
          0.9
        );

      gsap.to('.ct-ping', {
        scale: 2.4,
        opacity: 0,
        duration: 1.6,
        repeat: -1,
        ease: 'power2.out',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      style={{ height: '100svh', maxHeight: '100svh' }}
      className="ct-section relative w-full flex flex-col px-4 sm:px-6 lg:px-12 bg-background border-b border-border overflow-hidden"
    >
      <style>{`
        .ct-section { padding-top: clamp(4.5rem, 10vh, 6rem); padding-bottom: clamp(0.75rem, 2.4vh, 1.5rem); }
        .ct-gap { gap: clamp(0.9rem, 2.8vh, 1.75rem); }
        .ct-title-text { font-size: clamp(1.4rem, min(4.4vw, 5.2vh), 2.6rem); }
        .ct-pad { padding: clamp(1rem, 3.2vh, 2.25rem) clamp(1.1rem, 3vw, 2.5rem); }
        .ct-sentence { font-size: clamp(0.95rem, min(2.4vw, 2.7vh), 1.4rem); line-height: 2.1; }
        .ct-email { font-size: clamp(0.8rem, min(1.5vw, 2.3vh), 1.1rem); }
        @media (max-height: 780px) { .ct-meta { display: none !important; } }
        @media (max-height: 740px) { .ct-foot { display: none !important; } }
        @media (max-height: 680px) { .ct-label { display: none !important; } }
        @media (max-height: 620px) { .ct-contact { display: none !important; } }
      `}</style>

      <div className="ct-gap relative z-10 max-w-6xl w-full mx-auto flex-1 min-h-0 flex flex-col">
        {/* ---------- Header ---------- */}
        <div className="shrink-0 flex flex-col gap-3">
          <div className="ct-label inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-muted-foreground">
            <span className="relative flex w-2 h-2">
              <span className="ct-ping absolute inline-flex w-full h-full rounded-full bg-primary" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-primary" />
            </span>
            Available for new projects
          </div>
          <h2 className="ct-title ct-title-text font-extrabold tracking-tight text-foreground leading-[1.15]">
            Write the first line, I&apos;ll{' '}
            <span className="relative inline-block px-[0.25em]">
              <span className="ct-mark absolute inset-0 rounded-[0.25em] bg-primary" />
              <span className="relative text-primary-foreground">build the rest</span>
            </span>
          </h2>
        </div>

        {/* ---------- Main ---------- */}
        <div className="flex-1 min-h-0 grid grid-cols-1 grid-rows-[minmax(90px,0.5fr)_minmax(0,1.5fr)] lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] rounded-3xl border border-border overflow-hidden">
          {/* LEFT: plane that assembles while you write */}
          <div className="ct-left min-h-0 flex flex-col border-b lg:border-b-0 lg:border-r border-border">
            <div className="relative flex-1 min-h-0">
              <ParticlePlane progress={progress} launchKey={launchKey} className="absolute inset-0" />
              <span className="pointer-events-none absolute top-4 left-5 font-mono text-[11px] text-muted-foreground">
                {sent ? 'Sent. Next one is being built' : `Your message: ${pct}% assembled`}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 bottom-0 h-0.5 bg-border/60"
              >
                <span
                  className="block h-full w-full origin-left bg-primary transition-transform duration-700 ease-out"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </span>
            </div>

            <div className="ct-contact shrink-0 px-5 py-4 flex flex-col gap-3 border-t border-border">
              <div className="ct-email font-mono font-semibold text-foreground break-all leading-snug">
                {EMAIL}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg border border-border hover:border-foreground/30 hover:bg-secondary font-mono text-xs text-foreground transition-colors duration-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-primary" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy email
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${EMAIL}`}
                  className="px-3 py-1.5 rounded-lg border border-border hover:border-foreground/30 hover:bg-secondary font-mono text-xs text-foreground transition-colors duration-300 inline-flex items-center gap-1.5"
                >
                  Open mail app
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="ct-meta font-mono text-[11px] text-muted-foreground">
                Faisalabad, Pakistan <span className="text-border">/</span> {time} PKT{' '}
                <span className="text-border">/</span> Remote worldwide
              </p>
            </div>
          </div>

          {/* RIGHT: the letter */}
          <form
            onSubmit={handleSubmit}
            className="ct-letter ct-pad min-h-0 flex flex-col"
            style={{ gap: 'clamp(0.6rem, 1.8vh, 1.25rem)' }}
          >
            <p className="ct-sentence shrink-0 text-muted-foreground">
              Hi Hassan, I&apos;m{' '}
              <input
                aria-label="Your name"
                type="text"
                required
                autoComplete="name"
                placeholder="your name"
                value={form.name}
                onChange={update('name')}
                className={`${inlineInput} w-[8.5rem] sm:w-44`}
              />{' '}
              and you can reach me at{' '}
              <input
                aria-label="Your email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={update('email')}
                className={`${inlineInput} w-[11rem] sm:w-60`}
              />
              . I&apos;d like to build a
            </p>

            <div
              role="group"
              aria-label="Project type"
              className="shrink-0 flex items-center gap-2 overflow-x-auto sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {PROJECT_TYPES.map((t) => {
                const isActive = type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setType(t);
                      setSent(false);
                      setError('');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-lg font-mono text-xs border transition-colors duration-500 cursor-pointer ${
                      isActive
                        ? 'bg-primary text-primary-foreground border-primary font-semibold'
                        : 'text-muted-foreground hover:text-foreground border-border hover:border-foreground/20'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            <textarea
              aria-label="Project brief"
              placeholder="A bit more about it: what matters most, and when you need it..."
              value={form.brief}
              onChange={update('brief')}
              className="flex-1 min-h-[3rem] w-full resize-none bg-transparent rounded-xl border border-border focus:border-foreground outline-none p-3 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors duration-300"
            />

            <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {sent ? (
                <div
                  ref={doneRef}
                  role="status"
                  className="inline-flex items-start gap-2 text-xs font-mono text-foreground min-w-0"
                >
                  <Check className="w-4 h-4 shrink-0 text-primary mt-px" />
                  <span>Message sent. I&apos;ll reply within 24 hours.</span>
                </div>
              ) : error ? (
                <span role="alert" className="text-destructive text-xs font-mono">
                  {error}
                </span>
              ) : (
                <span className="font-mono text-[11px] text-muted-foreground">
                  I usually reply within 24 hours.
                </span>
              )}

              <button
                type="submit"
                disabled={sending}
                className="group/send inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-primary hover:bg-[#85D11B] disabled:opacity-60 disabled:cursor-not-allowed text-primary-foreground font-semibold text-sm transition-colors duration-300 cursor-pointer shrink-0"
              >
                {sending ? 'Sending...' : 'Send & launch'}
                <Send className="w-4 h-4 transition-transform duration-300 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5" />
              </button>
            </div>
          </form>
        </div>

        {/* ---------- Footer strip ---------- */}
        <div className="ct-foot shrink-0 flex items-center justify-between gap-3 font-mono text-[11px] text-muted-foreground">
          <span>© {new Date().getFullYear()} Hassan Ahmad. Built with React &amp; GSAP.</span>
          <a
            href="#home"
            className="group inline-flex items-center gap-1.5 hover:text-foreground transition-colors duration-500"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5 transition-transform duration-500 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Contact;