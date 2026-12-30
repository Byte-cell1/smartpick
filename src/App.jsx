import { useState, useEffect, useCallback, useRef } from "react";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import { supabase } from "./supabaseClient";

/* ================= CONSTANTS ================= */
const LOCALE = "en-NG";
const money = (n) =>
  "₦" + Number(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: 0 });

const HERO_SLIDES = [
  {
    eyebrow: "SMART AFFILIATE COMMERCE",
    title: "Turn your audience into a profitable digital store.",
    highlight: "profitable",
    desc: "SmartPick gives you the courses, the storefront, and the payouts — so you can start earning from what you already know.",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1600&q=80",
    fallback: "from-[#0b1c30] via-[#102542] to-[#1a365d]",
  },
  {
    eyebrow: "LAUNCH IN MINUTES",
    title: "Launch your first digital product in 5 minutes.",
    highlight: "5 minutes",
    desc: "Pick from proven courses, templates and e-books, publish them to your storefront, and share one link.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1600&q=80",
    fallback: "from-[#0b1c30] via-[#0f2a3d] to-[#134e4a]",
  },
  {
    eyebrow: "80% SELLER PAYOUT",
    title: "Keep 80% of every sale. Get paid to your bank.",
    highlight: "80%",
    desc: "Share your personal link on TikTok, WhatsApp or your blog. Track sales and request payouts anytime.",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&q=80",
    fallback: "from-[#0b1c30] via-[#2a1a0a] to-[#4a2a08]",
  },
];

const FAQ_ITEMS = [
  {
    q: "How much do I keep on every sale?",
    a: "You keep 80% of every sale. SmartPick takes a 20% platform fee, and there are no monthly subscriptions or hidden charges.",
  },
  {
    q: "How do payouts work?",
    a: "Request a payout from your dashboard anytime. Payouts are processed to your Nigerian bank account once approved, with a full payout history.",
  },
  {
    q: "Do I need to create my own products?",
    a: "No. You can start selling courses, templates, and e-books already in the SmartPick catalog, or publish your own from the dashboard.",
  },
  {
    q: "How do I share my store?",
    a: "After signing up you get a personal storefront link like smartpick.com/@yourname. Share it on WhatsApp, TikTok, X, Instagram or your blog.",
  },
  {
    q: "Is there a monthly fee?",
    a: "No. Creating an account and publishing products is free. We only earn when you make a sale.",
  },
];

/* ================= REVEAL ON SCROLL ================= */
function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [dep]);
}

/* ================= COUNT UP ================= */
function CountUp({ end, prefix = "", suffix = "", duration = 1400 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting && !started.current) {
            started.current = true;
            const t0 = performance.now();
            const tick = (now) => {
              const p = Math.min((now - t0) / duration, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              setVal(Math.round(end * eased));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
        }),
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {val.toLocaleString(LOCALE)}
      {suffix}
    </span>
  );
}

/* ================= TILT FRAME ================= */
function TiltFrame({ children }) {
  const ref = useRef(null);
  const [t, setT] = useState({ rx: 0, ry: 0 });

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setT({ rx: -y * 6, ry: x * 6 });
  };
  const onLeave = () => setT({ rx: 0, ry: 0 });

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        transform: `perspective(1000px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
        transition: "transform .18s ease-out",
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
}

/* ================= BRAND ================= */
function Brand({ dark = false }) {
  return (
    <a
      href="#top"
      className={`flex items-center gap-2.5 font-extrabold text-lg tracking-tight flex-shrink-0 ${
        dark ? "text-white" : "text-[#0b1c30]"
      }`}
    >
      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b1c30] via-[#16a34a] to-[#ff7a00] text-white grid place-items-center text-sm shadow-sm floaty">
        <i className="fa-solid fa-bolt" />
      </span>
      <span>
        Smart<span className="text-[#ff7a00]">Pick</span>
      </span>
    </a>
  );
}

/* ================= ANIMATED HAMBURGER ICON ================= */
function HamburgerIcon({ open = false }) {
  const line =
    "block h-[2.5px] rounded-full bg-current transition-all duration-300";
  return (
    <span className="w-5 h-4 flex flex-col justify-between" aria-hidden="true">
      <span
        className={`${line} w-full ${open ? "translate-y-[7px] rotate-45" : ""}`}
      />
      <span className={`${line} ${open ? "w-0 opacity-0" : "w-[65%]"}`} />
      <span
        className={`${line} w-full ${open ? "-translate-y-[7px] -rotate-45" : ""}`}
      />
    </span>
  );
}

/* ================= NAV LINK (PILL STYLE) ================= */
function NavLink({ href, onClick, active, children }) {
  const cls = `relative group inline-flex items-center px-3.5 py-2 rounded-full text-[13px] font-semibold tracking-tight transition-all duration-200 hover:-translate-y-px ${
    active
      ? "text-[#ff7a00] bg-orange-50"
      : "text-[#0b1c30]/80 hover:text-[#ff7a00] hover:bg-orange-50/70"
  }`;
  const underline = (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-3.5 right-3.5 bottom-1 h-[2px] rounded-full bg-[#ff7a00] transition-transform duration-300 ease-out origin-left ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    />
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
        {underline}
      </button>
    );
  }
  return (
    <a href={href} className={cls} aria-current={active ? "page" : undefined}>
      {children}
      {underline}
    </a>
  );
}

/* ================= HEADER ================= */
function Header({
  onToggleMenu,
  menuOpen,
  user,
  authReady,
  onGoLogin,
  onGoSignup,
  onGoDashboard,
  onLogout,
  activeSection,
}) {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_0_rgba(15,23,42,0.04)]">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
        <Brand />

        <nav className="hidden md:flex items-center gap-1.5 ml-4">
          <NavLink
            href="#top"
            active={activeSection === "hero" || activeSection === "top"}
          >
            Home
          </NavLink>
          <NavLink href="#fan" active={activeSection === "fan"}>
            Features
          </NavLink>
          <NavLink href="#how" active={activeSection === "how"}>
            How It Works
          </NavLink>
          <NavLink href="#storefront" active={activeSection === "storefront"}>
            Storefront
          </NavLink>
          <NavLink href="#resources" active={activeSection === "resources"}>
            Resources
          </NavLink>
          <NavLink onClick={onGoDashboard} active={false}>
            Dashboard
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {!authReady ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-20 h-9 rounded-md bg-slate-200/70 animate-pulse" />
              <span className="w-24 h-9 rounded-md bg-slate-200/70 animate-pulse" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onGoDashboard}
                className="hidden sm:inline-flex h-9 px-4 rounded-md border border-slate-300 text-xs font-bold text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] transition items-center"
              >
                {user.name || user.email}
              </button>
              <button
                onClick={onLogout}
                className="h-9 px-4 rounded-md border border-slate-300 text-xs font-bold text-[#0b1c30] hover:border-rose-500 hover:text-rose-600 transition"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={onGoLogin}
                className="hidden sm:inline-flex h-9 px-5 rounded-md border border-[#0b1c30]/25 text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] text-xs font-bold transition items-center"
              >
                Log in
              </button>
              <button
                onClick={onGoSignup}
                className="hidden sm:inline-flex h-9 px-5 rounded-md bg-[#ff7a00] hover:bg-[#e66a00] text-white text-xs font-extrabold transition shadow-sm items-center"
              >
                Sign up
              </button>
            </>
          )}

          <button
            onClick={onToggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className={`md:hidden w-10 h-10 rounded-xl grid place-items-center bg-[#1a1a12] text-[#e6c65a] border-2 border-[#6b5a1e] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)] hover:bg-[#22221a] active:scale-90 transition-all duration-300 ${
              menuOpen ? "border-[#ff7a00] text-[#ff7a00]" : ""
            }`}
          >
            <HamburgerIcon open={menuOpen} />
          </button>
        </div>
      </div>
    </header>
  );
}

/* ================= MOBILE DRAWER (ANIMATED) ================= */
function MobileDrawer({
  open,
  onClose,
  user,
  authReady,
  onGoLogin,
  onGoSignup,
  onGoDashboard,
  onLogout,
}) {
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 top-16 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <nav
        className={`fixed top-16 left-0 right-0 bg-[#0a0a0a] text-white border-b border-white/10 z-50 md:hidden shadow-2xl p-4 transition-all duration-300 ${
          open
            ? "translate-y-0 opacity-100"
            : "-translate-y-4 opacity-0 pointer-events-none"
        }`}
      >
        <a
          href="#top"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-house w-4 text-[#ff7a00]" /> Home
        </a>
        <a
          href="#fan"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-chart-pie w-4 text-[#ff7a00]" /> Features
        </a>
        <a
          href="#how"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-list-check w-4 text-[#ff7a00]" /> How It
          Works
        </a>
        <a
          href="#storefront"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-store w-4 text-[#ff7a00]" /> Storefront
        </a>
        <a
          href="#resources"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-book-open w-4 text-[#ff7a00]" /> Resources
        </a>
        <button
          onClick={() => {
            onClose();
            onGoDashboard();
          }}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-chart-line w-4 text-[#ff7a00]" /> Dashboard
        </button>

        <div className="h-px bg-white/10 my-2" />

        {!authReady ? null : user ? (
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full mt-2 px-4 py-3 rounded-md bg-white/10 text-white font-bold text-sm"
          >
            Logout ({user.email})
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                onClose();
                onGoLogin();
              }}
              className="w-full mt-2 px-4 py-3 rounded-md border border-white/30 text-white font-bold text-sm"
            >
              Log in
            </button>
            <button
              onClick={() => {
                onClose();
                onGoSignup();
              }}
              className="w-full mt-2 px-4 py-3 rounded-md bg-[#ff7a00] text-white font-extrabold text-sm shadow-md"
            >
              Sign up
            </button>
          </>
        )}
      </nav>
    </>
  );
}

/* ================= HERO SLIDER ================= */
function HeroSlider({ onGoSignup, onGoLogin }) {
  const [slide, setSlide] = useState(1);

  useEffect(() => {
    const t = setInterval(
      () => setSlide((s) => (s + 1) % HERO_SLIDES.length),
      6500
    );
    return () => clearInterval(t);
  }, []);

  return (
    <section id="hero" className="relative overflow-hidden bg-[#0b1c30]">
      <div className="relative min-h-[520px] md:min-h-[560px]">
        {HERO_SLIDES.map((s, i) => {
          const parts = s.title.split(s.highlight);
          return (
            <div
              key={i}
              className={`absolute inset-0 transition-opacity duration-700 ${
                i === slide
                  ? "opacity-100 z-10"
                  : "opacity-0 z-0 pointer-events-none"
              }`}
              aria-hidden={i !== slide}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${s.fallback}`}
              />
              <img
                src={s.image}
                alt=""
                className="absolute inset-0 w-full h-full object-cover hero-img"
                onError={(e) => {
                  e.currentTarget.style.opacity = "0";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1c30]/95 via-[#0b1c30]/80 to-[#0b1c30]/45" />

              <div className="relative h-full max-w-[1140px] mx-auto px-6 flex items-center pt-8 pb-16 sm:pb-24">
                <div
                  className={`max-w-[560px] transition-all duration-700 delay-100 ${
                    i === slide
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-6"
                  }`}
                >
                  <span className="inline-flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff9d2e] mb-4">
                    <span className="w-6 h-[2px] bg-[#ff7a00]" />
                    {s.eyebrow}
                  </span>
                  <h1 className="text-3xl sm:text-4xl md:text-[50px] font-bold text-white leading-[1.08] tracking-tight mb-5">
                    {parts[0]}
                    {parts.length > 1 && (
                      <span className="text-[#ff7a00]">{s.highlight}</span>
                    )}
                    {parts[1]}
                  </h1>
                  <p className="text-white/85 text-sm md:text-[17px] leading-relaxed max-w-[480px] mb-8">
                    {s.desc}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={onGoSignup}
                      className="w-full sm:w-auto justify-center px-6 py-2.5 sm:py-3.5 rounded-md bg-[#ff7a00] hover:bg-[#e66a00] text-white text-[13px] sm:text-sm font-bold shadow-lg shadow-orange-950/30 transition inline-flex items-center gap-2"
                    >
                      Get Started{" "}
                      <i className="fa-solid fa-arrow-right text-[10px] sm:text-xs" />
                    </button>
                    <button
                      onClick={onGoLogin}
                      className="w-full sm:w-auto justify-center px-6 py-2.5 sm:py-3.5 rounded-md border border-white/30 bg-white/[0.04] hover:bg-white/10 text-white text-[13px] sm:text-sm font-bold transition"
                    >
                      Log in
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === slide
                  ? "w-6 bg-white"
                  : "w-2 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= OVERLAPPING WHITE EMAIL CARD ================= */
function EmailOverlapCard({ onGoSignup, onLeadCaptured, onGoStorefront }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function submitEmail(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Enter a valid email address");
      return;
    }
    setError("");
    try {
      localStorage.setItem("sp_lead_email", trimmed);
    } catch {
      /* ignore */
    }
    onLeadCaptured?.(trimmed);
    onGoSignup();
  }

  return (
    <div className="relative z-20 px-4 -mt-10 sm:-mt-16 md:-mt-20">
      <div className="max-w-[1140px] mx-auto bg-white rounded-xl shadow-[0_24px_60px_rgba(11,28,48,0.14)] border border-slate-200 p-5 md:p-8">
        <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#ff7a00] mb-1">
          START FREE — NO MONTHLY FEES
        </div>
        <h2 className="text-xl md:text-[22px] font-bold text-[#0b1c30] mb-5">
          Create your storefront in minutes
        </h2>

        <form
          onSubmit={submitEmail}
          noValidate
          className="flex flex-col sm:flex-row gap-3 mb-5"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            placeholder="Enter your email address"
            aria-label="Email address"
            className="w-full sm:flex-1 min-h-[48px] px-4 py-3 rounded-md border border-slate-300 text-base sm:text-sm text-[#0b1c30] placeholder:text-slate-400 focus:outline-none focus:border-[#ff7a00] focus:ring-2 focus:ring-[#ff7a00]/15 transition bg-white"
          />
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-md bg-[#ff7a00] hover:bg-[#e66a00] text-white text-sm font-extrabold transition shadow-sm whitespace-nowrap"
          >
            Start free →
          </button>
        </form>
        {error && (
          <p className="text-rose-600 text-xs font-semibold -mt-3 mb-3">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-1 text-xs font-semibold text-[#0b1c30]">
          {[
            { icon: "fa-percent", text: "Keep 80% of every sale" },
            { icon: "fa-link", text: "Instant storefront link" },
            { icon: "fa-bolt", text: "Live in under 5 minutes" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-orange-50 text-[#ff7a00] grid place-items-center flex-shrink-0">
                <i className={`fa-solid ${item.icon} text-[11px]`} />
              </span>
              <span>{item.text}</span>
            </div>
          ))}
          <button
            onClick={onGoStorefront}
            className="sm:ml-auto text-xs font-extrabold text-[#ff7a00] hover:text-[#e66a00] transition inline-flex items-center gap-1.5"
          >
            See live storefront{" "}
            <i className="fa-solid fa-arrow-right text-[10px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= STATS COUNTERS + TRUST STRIP ================= */
function StatsCounters() {
  const STATS = [
    { end: 80, suffix: "%", label: "Seller payout" },
    { end: 5, suffix: " min", label: "Setup time" },
    { prefix: "₦", end: 0, label: "Monthly fee" },
    { text: "24/7", label: "Storefront online" },
  ];

  return (
    <section className="bg-white pt-12 pb-10 border-b border-slate-100 reveal">
      <div className="max-w-[1140px] mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 mb-10">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="text-center px-4 lg:border-l lg:border-slate-200 lg:first:border-l-0"
            >
              <div className="text-[30px] md:text-[52px] font-bold tracking-tight text-[#0b1c30] leading-none">
                {s.text ? (
                  s.text
                ) : (
                  <CountUp end={s.end} prefix={s.prefix} suffix={s.suffix} />
                )}
              </div>
              <div className="text-[13px] md:text-[15px] text-slate-500 font-medium mt-2.5">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-400">
          <span className="uppercase tracking-widest text-[10px] font-extrabold text-slate-400">
            Payouts & checkout for Nigerian creators
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-slate-600">
            {["Secure checkout", "Bank payouts", "WhatsApp support"].map(
              (t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <i className="fa-solid fa-circle-check text-[#16a34a] text-[11px]" />
                  {t}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= NAVY FEATURE BAND WITH LIVE LEDGER ================= */
function FeatureBand() {
  const FEATURES = [
    {
      icon: "fa-graduation-cap",
      title: "Proven courses",
      desc: "Curated courses, templates and e-books that convert.",
    },
    {
      icon: "fa-store",
      title: "Instant storefront",
      desc: "Get a personal link and sell from anywhere.",
    },
    {
      icon: "fa-money-bill-transfer",
      title: "80% payout",
      desc: "Keep 80% of every sale. No hidden fees.",
    },
    {
      icon: "fa-chart-line",
      title: "Live analytics",
      desc: "Track sales, leads and payouts in real time.",
    },
    {
      icon: "fa-link",
      title: "Easy sharing",
      desc: "Share on WhatsApp, TikTok, X or your blog.",
    },
    {
      icon: "fa-bolt",
      title: "Fast setup",
      desc: "Launch your first product in under 5 minutes.",
    },
  ];

  return (
    <section
      id="fan"
      className="relative overflow-hidden bg-[#0b1c30] py-16 md:py-20 text-white reveal"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="relative max-w-[1140px] mx-auto px-6">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#ff7a00]">
              WHY SMARTPICK
            </span>
            <h2 className="text-2xl md:text-[36px] font-bold text-white tracking-tight leading-tight mt-2 mb-3">
              Built like a financial platform, made for digital creators.
            </h2>
            <p className="text-slate-300 text-sm md:text-[15px] leading-relaxed mb-8">
              Everything you need to publish digital products, share one link,
              and collect transparent payouts — without building a website.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
              {FEATURES.map((f, i) => (
                <div key={f.title} className="group">
                  <div
                    className="w-12 h-12 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center mb-3 transition-colors duration-300 group-hover:bg-[#ff7a00]/15 group-hover:border-[#ff7a00]/40 floaty"
                    style={{ animationDelay: `${i * 0.3}s` }}
                  >
                    <i
                      className={`fa-solid ${f.icon} text-[18px] text-white transition-colors duration-300 group-hover:text-[#ff7a00]`}
                    />
                  </div>
                  <h3 className="text-sm font-bold text-white">{f.title}</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                    {f.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Realistic Live Payout & Sales Panel */}
          <div className="relative">
            <div className="rounded-2xl bg-gradient-to-b from-[#12213a] to-[#0d182b] border border-white/10 shadow-2xl p-5 md:p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                    Creator Payout Ledger
                  </div>
                  <div className="text-xl font-extrabold text-white mt-0.5">
                    ₦842,500{" "}
                    <span className="text-xs font-bold text-[#4ade80] ml-1">
                      ▲ 24.8%
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#16a34a]/20 text-[#4ade80] text-[10px] font-extrabold border border-[#16a34a]/30 inline-flex items-center">
                  <span className="live-dot inline-block w-2 h-2 rounded-full bg-[#4ade80] mr-1" />
                  LIVE
                </span>
              </div>

              <div className="space-y-3 mb-5">
                {[
                  {
                    name: "Affiliate Foundations",
                    buyer: "adaeze@example.com",
                    amount: "₦7,500",
                    payout: "+₦6,000",
                    time: "2 mins ago",
                  },
                  {
                    name: "Traffic Mastery",
                    buyer: "tunde@example.com",
                    amount: "₦9,000",
                    payout: "+₦7,200",
                    time: "14 mins ago",
                  },
                  {
                    name: "Profit Tracker Sheet",
                    buyer: "fatima@example.com",
                    amount: "₦3,900",
                    payout: "+₦3,120",
                    time: "38 mins ago",
                  },
                ].map((row, i) => (
                  <div
                    key={row.buyer}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 slide-in"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {row.name}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {row.buyer} • {row.time}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <div className="text-xs font-extrabold text-[#4ade80]">
                        {row.payout}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Sale {row.amount}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                <span className="text-slate-400 font-semibold">
                  Next auto-payout: Friday
                </span>
                <span className="text-[#ff7a00] font-extrabold">
                  GTBank •••• 4021
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= HOW IT WORKS ================= */
function HowItWorks({ onGoSignup }) {
  const STEPS = [
    {
      n: "01",
      title: "Create your free account",
      body: "Sign up with email or Google and claim your personal SmartPick handle.",
      icon: "fa-user-plus",
      preview: (
        <div className="rounded-lg bg-[#f4f6f8] border border-slate-200 p-3">
          <div className="text-[9px] font-extrabold uppercase text-slate-400 mb-1">
            YOUR STOREFRONT URL
          </div>
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-md px-2.5 py-2 text-xs">
            <span className="text-slate-500">smartpick.com/</span>
            <span className="font-extrabold text-[#0b1c30]">@yourname</span>
            <span className="px-1.5 py-0.5 rounded bg-[#16a34a]/15 text-[#16a34a] text-[9px] font-extrabold">
              AVAILABLE
            </span>
          </div>
        </div>
      ),
    },
    {
      n: "02",
      title: "Pick & publish products",
      body: "Choose courses, templates or e-books, and customize your storefront link.",
      icon: "fa-wand-magic-sparkles",
      preview: (
        <div className="rounded-lg bg-[#f4f6f8] border border-slate-200 p-3 flex items-center gap-3">
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=120&q=80"
            alt=""
            className="w-11 h-11 rounded-md object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-[#0b1c30] truncate">
              Affiliate Foundations
            </div>
            <div className="text-[10px] text-slate-500">₦7,500 • 80% cut</div>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#0b1c30] text-white text-[9px] font-extrabold">
            LIVE
          </span>
        </div>
      ),
    },
    {
      n: "03",
      title: "Share & get paid 80%",
      body: "Share your link on TikTok, WhatsApp or your blog. Keep 80% of every sale.",
      icon: "fa-sack-dollar",
      preview: (
        <div className="rounded-lg bg-[#0b1c30] text-white p-3 flex items-center justify-between">
          <div>
            <div className="text-[9px] uppercase text-slate-400 font-bold">
              PAYOUT SENT
            </div>
            <div className="text-sm font-extrabold text-[#4ade80]">
              ₦142,500
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-white">GTBank</div>
            <div className="text-[9px] text-slate-400">Just now</div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="how" className="py-16 md:py-20 bg-[#f4f6f8]">
      <div className="max-w-[1140px] mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 reveal">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#ff7a00]">
            HOW IT WORKS
          </span>
          <h2 className="text-2xl md:text-[36px] font-bold tracking-tight text-[#0b1c30] mt-2 leading-tight">
            Three steps from sign-up to first sale
          </h2>
          <p className="text-slate-600 text-sm md:text-[15px] mt-3 leading-relaxed">
            No coding, no inventory, no monthly fees. Launch your digital store
            in minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className="reveal"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm lift flex flex-col h-full">
                <div className="bg-[#0b1c30] px-6 py-4 flex items-center justify-between">
                  <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#ff7a00]">
                    STEP {s.n}
                  </span>
                  <i className={`fa-solid ${s.icon} text-white/75 text-sm`} />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-[#0b1c30] mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {s.body}
                  </p>
                  <div className="mt-auto mb-4">{s.preview}</div>
                  <button
                    onClick={onGoSignup}
                    className="self-start text-xs font-extrabold text-[#ff7a00] hover:text-[#e66a00] transition inline-flex items-center gap-1.5"
                  >
                    Start this step →{" "}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= LIVE STOREFRONT PREVIEW ================= */
function StorefrontPreview({ onGoSignup }) {
  const previewProducts = [
    {
      title: "Affiliate Foundations",
      price: 7500,
      rating: "4.9",
      img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80",
    },
    {
      title: "Traffic Mastery",
      price: 9000,
      rating: "4.8",
      img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
    },
  ];

  return (
    <section
      id="storefront"
      className="py-16 md:py-20 bg-white border-y border-slate-100"
    >
      <div className="max-w-[1140px] mx-auto px-6 grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-center">
        <div className="reveal">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#ff7a00]">
            BUILT FOR NIGERIAN CREATORS
          </span>
          <h2 className="text-2xl md:text-[36px] font-bold tracking-tight text-[#0b1c30] leading-tight mt-2 mb-4">
            One link that turns followers into paying customers.
          </h2>
          <p className="text-slate-600 text-sm md:text-[15px] leading-relaxed mb-6">
            Stop juggling DMs, spreadsheets and bank transfers. SmartPick gives
            you a storefront, real analytics, and a payout ledger built for
            creators.
          </p>
          <ul className="space-y-3 mb-8">
            {[
              "Publish courses, templates and e-books in minutes",
              "Track orders, leads and payouts from one dashboard",
              "Keep 80% of every sale — no monthly subscription",
              "Claim a memorable link like smartpick.com/@yourname",
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-[#0b1c30] font-medium"
              >
                <i className="fa-solid fa-circle-check text-[#16a34a] mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onGoSignup}
              className="px-6 py-3 rounded-md bg-[#ff7a00] hover:bg-[#e66a00] text-white text-sm font-extrabold transition shadow-sm inline-flex items-center gap-2"
            >
              Create your free store
              <i className="fa-solid fa-arrow-right text-xs" />
            </button>
            <a
              href="#resources"
              className="px-6 py-3 rounded-md border border-slate-300 text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] text-sm font-bold transition inline-flex items-center"
            >
              Read creator guides
            </a>
          </div>
        </div>

        {/* Realistic Browser Storefront Frame with mouse tilt */}
        <div className="reveal">
          <TiltFrame>
            <div className="rounded-2xl bg-[#0b1c30] p-3 md:p-4 shadow-2xl border border-slate-800">
              <div className="rounded-xl overflow-hidden bg-[#f4f6f8]">
                <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <div className="ml-3 flex-1 bg-slate-100 rounded-md px-3 py-1 text-[11px] text-slate-500 font-mono truncate">
                    smartpick.com/@adaeze
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#16a34a]/15 text-[#16a34a] text-[10px] font-extrabold">
                    80% Seller
                  </span>
                </div>

                <div className="p-4 md:p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-[#ff7a00] text-white grid place-items-center font-extrabold text-sm">
                      AD
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#0b1c30]">
                        Adaeze Digital Store
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Digital courses & templates • Lagos, NG
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {previewProducts.map((p) => (
                      <div
                        key={p.title}
                        className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm lift"
                      >
                        <img
                          src={p.img}
                          alt={p.title}
                          className="w-full h-24 object-cover"
                        />
                        <div className="p-2.5">
                          <div className="text-xs font-extrabold text-[#0b1c30] truncate">
                            {p.title}
                          </div>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-extrabold text-[#16a34a]">
                              {money(p.price)}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">
                              ★ {p.rating}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 bg-white rounded-lg border border-slate-200 p-3 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0b1c30]">
                      Today&apos;s store sales
                    </span>
                    <span className="font-extrabold text-[#16a34a]">
                      ₦16,500 (3 orders)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TiltFrame>
        </div>
      </div>
    </section>
  );
}

/* ================= EDITORIAL RESOURCES ================= */
function Resources() {
  const GUIDES = [
    {
      title: "How to Prep Your Leads in the Spring",
      tag: "GUIDE",
      read: "6 min read",
      author: "SmartPick Team",
      desc: "The exact 7-day checklist we use at SmartPick to warm up cold traffic before launching an affiliate offer — no paid ads required.",
      img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&q=80",
    },
    {
      title: "Best AI tools for affiliate marketers in 2025",
      tag: "TOOLS",
      read: "4 min read",
      author: "Content Desk",
      img: "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=300&q=80",
    },
    {
      title: "What is a winning offer? A simple framework",
      tag: "STRATEGY",
      read: "5 min read",
      author: "Growth Desk",
      img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&q=80",
    },
    {
      title: "Which traffic source should you pick first?",
      tag: "TRAFFIC",
      read: "5 min read",
      author: "SmartPick Team",
      img: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=300&q=80",
    },
  ];

  return (
    <section
      id="resources"
      className="py-16 md:py-20 bg-[#f4f6f8] border-t border-slate-100"
    >
      <div className="max-w-[1140px] mx-auto px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-9 reveal">
          <div className="max-w-xl">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#ff7a00]">
              RESOURCES
            </span>
            <h2 className="text-2xl md:text-[36px] font-bold tracking-tight text-[#0b1c30] mt-2 leading-tight">
              Read before you buy
            </h2>
            <p className="text-slate-600 text-sm md:text-[15px] mt-2">
              Honest guides and comparisons from the SmartPick team to help you
              choose wisely.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
          <div className="reveal">
            <article className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm lift">
              <div className="aspect-video bg-slate-100 overflow-hidden">
                <img
                  src={GUIDES[0].img}
                  alt={GUIDES[0].title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-wider text-[#16a34a] mb-2">
                  <span>{GUIDES[0].tag}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-400">{GUIDES[0].read}</span>
                </div>
                <h3 className="text-xl font-bold text-[#0b1c30] mb-2">
                  {GUIDES[0].title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {GUIDES[0].desc}
                </p>
                <button className="px-5 py-2.5 rounded-md border border-[#0b1c30]/20 text-[#0b1c30] text-xs font-bold hover:border-[#ff7a00] hover:text-[#ff7a00] transition inline-flex items-center gap-2">
                  Read guide <i className="fa-solid fa-arrow-right" />
                </button>
              </div>
            </article>
          </div>

          <div className="flex flex-col gap-3.5">
            {GUIDES.slice(1).map((b, i) => (
              <div
                key={b.title}
                className="reveal"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <a
                  href="#resources"
                  className="flex gap-4 bg-white border border-slate-200 rounded-xl p-3.5 items-center hover:border-[#ff7a00]/50 lift"
                >
                  <img
                    src={b.img}
                    alt=""
                    className="w-24 h-20 rounded-lg object-cover flex-shrink-0 bg-slate-100"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#ff7a00] mb-1">
                      {b.tag} · {b.read}
                    </div>
                    <h4 className="text-sm font-bold text-[#0b1c30] leading-snug mb-1">
                      {b.title}
                    </h4>
                    <div className="text-[11px] text-slate-400">
                      By {b.author}
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= FAQ ACCORDION ================= */
function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="py-16 md:py-20 bg-white border-t border-slate-100 reveal">
      <div className="max-w-[1140px] mx-auto px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#ff7a00]">
            FAQ
          </span>
          <h2 className="text-2xl md:text-[36px] font-bold tracking-tight text-[#0b1c30] mt-2 leading-tight">
            Questions before you start?
          </h2>
          <p className="text-slate-600 text-sm md:text-[15px] mt-2">
            Everything you need to know about selling on SmartPick.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className="rounded-lg overflow-hidden border border-slate-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold transition ${
                    isOpen
                      ? "bg-[#ff7a00] text-white"
                      : "bg-white text-[#0b1c30] hover:bg-orange-50"
                  }`}
                >
                  <span>{item.q}</span>
                  <i
                    className={`fa-solid fa-chevron-down text-xs transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 py-4 bg-[#f4f6f8] text-sm text-slate-600 leading-relaxed border-t border-slate-200">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ================= FOOTER ================= */
function Footer({ onGoSignup, fireToast }) {
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");

  function claimHandle(e) {
    e.preventDefault();
    const clean = handle
      .trim()
      .replace(/^@+/, "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
    if (clean.length < 3) {
      setError(
        "Handle must be at least 3 characters (letters, numbers, _ or -)"
      );
      return;
    }
    setError("");
    try {
      localStorage.setItem("sp_claim_handle", clean);
    } catch {
      /* ignore */
    }
    fireToast?.(`@${clean} reserved — create your account to claim it`);
    onGoSignup(clean);
  }

  return (
    <footer className="bg-[#0a0a0a] text-slate-400 border-t border-white/10">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-[#ff7a00]/15 blur-[120px]" />
        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16 text-center reveal">
          <h2 className="text-3xl sm:text-[44px] font-bold tracking-tight text-white leading-[1.12] mb-4">
            Your creative career on the
            <br />
            internet starts here.
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto mb-8 leading-relaxed">
            Claim your free storefront link and start earning 80% on every
            product you share.
          </p>

          <form
            onSubmit={claimHandle}
            noValidate
            className="max-w-md mx-auto flex items-center justify-center gap-2"
          >
            <div className="flex-1 bg-white rounded-md min-h-[48px] px-4 flex items-center text-[#0b1c30]">
              <span className="text-slate-500 text-sm font-medium select-none mr-1">
                smartpick.com/
              </span>
              <input
                type="text"
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value);
                  if (error) setError("");
                }}
                placeholder="@username"
                aria-label="Storefront handle"
                className="flex-1 bg-transparent text-base sm:text-sm font-semibold text-[#0b1c30] placeholder:text-slate-400 focus:outline-none min-w-0 py-3"
              />
            </div>
            <button
              type="submit"
              aria-label="Claim handle"
              className="w-12 h-12 rounded-md p-[2px] bg-gradient-to-br from-[#38bdf8] via-[#a855f7] to-[#facc15] hover:scale-105 transition shadow-lg flex-shrink-0"
            >
              <span className="w-full h-full rounded-[4px] bg-[#0a0a0a] text-white grid place-items-center text-lg font-bold">
                →
              </span>
            </button>
          </form>
          {error && (
            <p className="text-rose-400 text-xs font-semibold mt-3">{error}</p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1140px] mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
          <div className="col-span-2 sm:col-span-1">
            <Brand dark />
            <p className="text-xs leading-relaxed text-slate-400 mt-3 max-w-[220px]">
              SmartPick — a simple, trusted hub for affiliate marketing. Learn,
              promote, earn.
            </p>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Explore</h4>
            <a href="#top" className="block mb-2.5 hover:text-white transition">
              Home
            </a>
            <a href="#fan" className="block mb-2.5 hover:text-white transition">
              Features
            </a>
            <a href="#how" className="block mb-2.5 hover:text-white transition">
              How It Works
            </a>
            <a
              href="#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Storefront
            </a>
            <a
              href="#resources"
              className="block mb-2.5 hover:text-white transition"
            >
              Resources
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Courses</h4>
            <a
              href="#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Affiliate Foundations
            </a>
            <a
              href="#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Traffic Mastery
            </a>
            <a
              href="#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Analytics & Scaling
            </a>
            <a
              href="#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Email & Leads
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Company</h4>
            <a href="#fan" className="block mb-2.5 hover:text-white transition">
              About Us
            </a>
            <a
              href="#resources"
              className="block mb-2.5 hover:text-white transition"
            >
              Content Guidelines
            </a>
            <a href="#fan" className="block mb-2.5 hover:text-white transition">
              Brand Assets
            </a>
            <a
              href="#resources"
              className="block mb-2.5 hover:text-white transition"
            >
              Blog
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Support</h4>
            <a
              href="mailto:support@smartpick.app"
              className="block mb-2.5 hover:text-white transition"
            >
              Help & Support
            </a>
            <a
              href="mailto:support@smartpick.app"
              className="block mb-2.5 hover:text-white transition"
            >
              FAQs
            </a>
            <a
              href="mailto:legal@smartpick.app"
              className="block mb-2.5 hover:text-white transition"
            >
              Terms
            </a>
            <a
              href="mailto:legal@smartpick.app"
              className="block mb-2.5 hover:text-white transition"
            >
              Privacy
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1140px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>
              © {new Date().getFullYear()} SmartPick. All rights reserved.
            </span>
            <span className="text-slate-400 text-center">
              Affiliate disclosure: SmartPick may earn a commission when you buy
              through our links, at no extra cost to you.
            </span>
            <span>Built for Nigerian creators 🇳🇬</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ================= TOAST ================= */
function Toast({ message }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0b1c30] border border-white/15 text-white px-5 py-3 rounded-md text-sm font-semibold shadow-2xl z-[200] transition-all duration-300 flex items-center gap-2 ${
        message
          ? "translate-y-0 opacity-100"
          : "translate-y-32 opacity-0 pointer-events-none"
      }`}
    >
      <i className="fa-solid fa-circle-check text-[#4ade80]" /> {message}
    </div>
  );
}

/* ================= APP ================= */
export default function App() {
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState("hero");

  const [leadEmail, setLeadEmail] = useState(() => {
    try {
      return localStorage.getItem("sp_lead_email") || "";
    } catch {
      return "";
    }
  });
  const [claimHandle, setClaimHandle] = useState(() => {
    try {
      return localStorage.getItem("sp_claim_handle") || "";
    } catch {
      return "";
    }
  });

  useReveal(view);

  const fireToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    let alive = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!alive) return;
      if (session?.user) {
        const u = session.user;
        setUser({
          id: u.id,
          name: u.user_metadata?.full_name || u.email?.split("@")[0],
          email: u.email,
          role: u.user_metadata?.role || "seller",
        });
      }
      setAuthReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user;
        setUser({
          id: u.id,
          name: u.user_metadata?.full_name || u.email?.split("@")[0],
          email: u.email,
          role: u.user_metadata?.role || "seller",
        });
        let intended = null;
        try {
          intended = sessionStorage.getItem("sp_post_auth_view");
          sessionStorage.removeItem("sp_post_auth_view");
        } catch {
          /* ignore */
        }
        if (intended === "dashboard") {
          setView("dashboard");
        } else {
          setView((v) => (v === "login" || v === "signup" ? "dashboard" : v));
        }
      } else {
        setUser(null);
      }
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (view !== "home") return;
    const ids = ["hero", "fan", "how", "storefront", "resources"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [view]);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setView("dashboard");
    fireToast(`Welcome, ${loggedInUser.name || loggedInUser.email}!`);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setView("home");
    fireToast("Logged out successfully");
  };

  const goLogin = () => setView("login");
  const goSignup = () => setView("signup");

  const goDashboard = () => {
    if (!user) {
      try {
        sessionStorage.setItem("sp_post_auth_view", "dashboard");
      } catch {
        /* ignore */
      }
      fireToast("Please log in to view your dashboard");
      setView("login");
    } else {
      setView("dashboard");
    }
  };

  const scrollToStorefront = () => {
    document
      .getElementById("storefront")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  if (view === "login" || view === "signup") {
    return (
      <>
        <Login
          initialMode={view}
          initialEmail={leadEmail}
          initialHandle={claimHandle}
          onSuccess={handleLoginSuccess}
          onBack={() => setView("home")}
        />
        <Toast message={toast} />
      </>
    );
  }

  if (view === "dashboard") {
    if (!user) {
      return (
        <>
          <Login
            initialMode="login"
            initialEmail={leadEmail}
            initialHandle={claimHandle}
            onSuccess={handleLoginSuccess}
            onBack={() => setView("home")}
          />
          <Toast message={toast} />
        </>
      );
    }
    return (
      <>
        <Dashboard
          user={user}
          onBack={() => setView("home")}
          onLogout={handleLogout}
        />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <div
      id="top"
      className="min-h-screen bg-[#f4f6f8] font-sans text-slate-800 antialiased"
      style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');`}</style>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[300] focus:px-4 focus:py-2 focus:bg-[#ff7a00] focus:text-white focus:rounded-md focus:text-xs focus:font-bold"
      >
        Skip to content
      </a>

      <Header
        onToggleMenu={() => setMenuOpen((o) => !o)}
        menuOpen={menuOpen}
        user={user}
        authReady={authReady}
        onGoLogin={goLogin}
        onGoSignup={goSignup}
        onGoDashboard={goDashboard}
        onLogout={handleLogout}
        activeSection={activeSection}
      />
      <MobileDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        authReady={authReady}
        onGoLogin={goLogin}
        onGoSignup={goSignup}
        onGoDashboard={goDashboard}
        onLogout={handleLogout}
      />

      <main id="main-content">
        <HeroSlider onGoSignup={goSignup} onGoLogin={goLogin} />
        <EmailOverlapCard
          onGoSignup={goSignup}
          onLeadCaptured={(email) => {
            setLeadEmail(email);
            fireToast(`Saved ${email} — let's finish signup`);
          }}
          onGoStorefront={scrollToStorefront}
        />
        <StatsCounters />
        <FeatureBand />
        <HowItWorks onGoSignup={goSignup} />
        <StorefrontPreview onGoSignup={goSignup} />
        <Resources />
        <FAQ />
      </main>

      <Footer
        onGoSignup={(handleFromFooter) => {
          if (handleFromFooter) setClaimHandle(handleFromFooter);
          goSignup();
        }}
        fireToast={fireToast}
      />

      <Toast message={toast} />
    </div>
  );
}
