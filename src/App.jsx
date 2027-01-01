// ==================== App.jsx ====================
import { useState, useEffect, useCallback, useRef } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Link,
  Navigate,
} from "react-router-dom";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import Storefront from "./Storefront.jsx";
import { supabase } from "./supabaseClient";
import { normalizeHandle, handleError } from "./utils/handle";

/* ================= CONSTANTS ================= */
const LOCALE = "en-NG";
const money = (n) =>
  "₦" + Number(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: 0 });

/* ✅ DOMAIN is derived from the live origin so every URL shown
      on the home page matches your actual deployment
      (e.g. smartpick-m0qk.onrender.com), not a hardcoded value. */
const DOMAIN =
  typeof window !== "undefined" && window.location?.origin
    ? window.location.origin.replace(/^https?:\/\//, "")
    : "smartpick.ng";

const GRADIENT_BTN =
  "sp-grad-btn relative overflow-hidden rounded-full bg-white/85 backdrop-blur-md border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.12)] text-slate-800 font-semibold transition-all duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.18)] hover:scale-[1.02] active:scale-[0.98]";
const GRADIENT_BTN_GLOW =
  "sp-grad-glow pointer-events-none absolute inset-0 opacity-80";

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
    a: `After signing up you get a personal storefront link like ${DOMAIN}/@yourname. Share it on WhatsApp, TikTok, X, Instagram or your blog.`,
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
    <Link
      to="/"
      className={`flex items-center gap-2 font-extrabold text-xl tracking-tight flex-shrink-0 ${
        dark ? "text-white" : "text-[#001b44]"
      }`}
    >
      <img
        src="/favicon.png"
        alt=""
        className={`w-10 h-10 object-contain ${dark ? "bg-white rounded-lg p-1" : ""}`}
      />
      <span>
        Smart<span className="text-[#ff5c00]">Pick</span>
      </span>
    </Link>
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
function NavLink({ to, onClick, active, children }) {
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
    <Link to={to} className={cls} aria-current={active ? "page" : undefined}>
      {children}
      {underline}
    </Link>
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

        <nav className="hidden lg:flex items-center gap-1.5 ml-4">
          <NavLink
            to="/#top"
            active={activeSection === "hero" || activeSection === "top"}
          >
            Home
          </NavLink>
          <NavLink to="/#fan" active={activeSection === "fan"}>
            Features
          </NavLink>
          <NavLink to="/#how" active={activeSection === "how"}>
            How It Works
          </NavLink>
          <NavLink to="/#storefront" active={activeSection === "storefront"}>
            Storefront
          </NavLink>
          <NavLink to="/#resources" active={activeSection === "resources"}>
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
                className={`${GRADIENT_BTN} hidden sm:inline-flex h-9 px-4 text-xs font-bold items-center`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10">{user.name || user.email}</span>
              </button>
              <button
                onClick={onLogout}
                className={`${GRADIENT_BTN} h-9 px-4 text-xs font-bold`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10">Log out</span>
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={onGoLogin}
                className={`${GRADIENT_BTN} hidden sm:inline-flex h-9 px-5 text-xs font-bold items-center`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10">Log in</span>
              </button>
              <button
                onClick={onGoSignup}
                className={`${GRADIENT_BTN} hidden sm:inline-flex h-9 px-5 text-xs font-extrabold items-center`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10">Sign up</span>
              </button>
            </>
          )}

          <button
            onClick={onToggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className={`lg:hidden w-10 h-10 rounded-xl grid place-items-center border-0 outline-none focus-visible:bg-orange-50 active:scale-90 transition [-webkit-tap-highlight-color:transparent] ${
              menuOpen ? "text-[#ff7a00]" : "text-[#0b1c30]"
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
  const linkCls =
    "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]";
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 top-16 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <nav
        className={`fixed top-16 left-0 right-0 bg-[#0a0a0a] text-white border-b border-white/10 z-50 lg:hidden shadow-2xl p-4 transition-all duration-300 ${
          open
            ? "translate-y-0 opacity-100"
            : "-translate-y-4 opacity-0 invisible pointer-events-none"
        }`}
      >
        <Link to="/#top" onClick={onClose} className={linkCls}>
          <i className="fa-solid fa-house w-4 text-[#ff7a00]" /> Home
        </Link>
        <Link to="/#fan" onClick={onClose} className={linkCls}>
          <i className="fa-solid fa-chart-pie w-4 text-[#ff7a00]" /> Features
        </Link>
        <Link to="/#how" onClick={onClose} className={linkCls}>
          <i className="fa-solid fa-list-check w-4 text-[#ff7a00]" /> How It
          Works
        </Link>
        <Link to="/#storefront" onClick={onClose} className={linkCls}>
          <i className="fa-solid fa-store w-4 text-[#ff7a00]" /> Storefront
        </Link>
        <Link to="/#resources" onClick={onClose} className={linkCls}>
          <i className="fa-solid fa-book-open w-4 text-[#ff7a00]" /> Resources
        </Link>
        <button
          onClick={() => {
            onClose();
            onGoDashboard();
          }}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-chart-line w-4 text-[#ff7a00]" /> Dashboard
        </button>
      </nav>
    </>
  );
}

/* ================= HERO SLIDER ================= */
function HeroSlider({ onGoSignup, onGoLogin }) {
  const [slide, setSlide] = useState(0);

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
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={onGoSignup}
                      className={`${GRADIENT_BTN} inline-flex items-center justify-center h-9 sm:h-auto px-4 sm:px-6 py-1.5 sm:py-3 text-xs sm:text-sm font-bold gap-1.5 sm:gap-2`}
                    >
                      <span className={GRADIENT_BTN_GLOW} />
                      <span className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2">
                        Get Started{" "}
                        <i className="fa-solid fa-arrow-right text-[9px] sm:text-xs" />
                      </span>
                    </button>
                    <button
                      onClick={onGoLogin}
                      className={`${GRADIENT_BTN} inline-flex items-center justify-center h-9 sm:h-auto px-4 sm:px-6 py-1.5 sm:py-3 text-xs sm:text-sm font-bold`}
                    >
                      <span className={GRADIENT_BTN_GLOW} />
                      <span className="relative z-10">Log in</span>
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
            className={`${GRADIENT_BTN} w-full sm:w-auto h-10 sm:h-auto min-h-[40px] sm:min-h-[48px] px-6 sm:px-8 py-2 sm:py-3 text-xs sm:text-sm font-extrabold whitespace-nowrap`}
          >
            <span className={GRADIENT_BTN_GLOW} />
            <span className="relative z-10">Start free →</span>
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
                  Example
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
                  Payouts on request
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
      n: "01", title: "Create your account", color: "#0f7a2c", light: "#1fb545", dark: "#0a4f1d",
      lines: ["Sign up with email or", "Google and claim your", "SmartPick handle."],
      ribbon: "164,20 236,38 236,182 164,164",
      panel: "164,34 6,54 6,150 164,164",
      x: 85, y: 101,
    },
    {
      n: "02", title: "Pick & publish", color: "#e65c00", light: "#ff9419", dark: "#a63d00",
      lines: ["Choose courses,", "templates or e-books", "for your storefront."],
      ribbon: "164,196 236,178 236,322 164,340",
      panel: "236,192 394,212 394,308 236,322",
      x: 315, y: 259,
    },
    {
      n: "03", title: "Share & get paid", color: "#0b37b5", light: "#1668f0", dark: "#061f70",
      lines: ["Share your link on", "WhatsApp or TikTok.", "Keep 80% of each sale."],
      ribbon: "164,354 236,372 236,516 164,498",
      panel: "164,368 6,388 6,484 164,498",
      x: 85, y: 435,
    },
  ];

  return (
    <section id="how" className="py-16 md:py-20 bg-[#f4f6f8]">
      <div className="max-w-[600px] mx-auto px-3">
        <h2 className="text-2xl md:text-[36px] font-bold text-center text-[#0b1c30] mb-8">
          Three steps from sign-up to first sale
        </h2>

        <svg viewBox="0 0 400 530" className="block w-full h-auto">
          <defs>
            {STEPS.map((s) => (
              <linearGradient key={s.n} id={`sp-step-${s.n}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={s.light} />
                <stop offset="1" stopColor={s.color} />
              </linearGradient>
            ))}
            <filter id="sp-paper" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="7" stdDeviation="7" floodOpacity="0.18" />
            </filter>
          </defs>

          <polygon points="164,164 236,180 164,196" fill={STEPS[0].dark} />
          <polygon points="236,321 164,347 236,372" fill={STEPS[1].dark} />

          {STEPS.map((s) => (
            <g key={s.n}>
              <polygon points={s.panel} fill="#fff" filter="url(#sp-paper)" />
              <polygon points={s.ribbon} fill={`url(#sp-step-${s.n})`} />
              <g fill="#fff" textAnchor="middle">
                <text x="200" y={s.y - 16} fontSize="19">STEP</text>
                <text x="200" y={s.y + 29} fontSize="46" fontWeight="800">{s.n}</text>
              </g>
              <g textAnchor="middle">
                <text x={s.x} y={s.y - 20} fontSize="14" fontWeight="800" fill={s.color}>{s.title}</text>
                {s.lines.map((line, i) => (
                  <text key={line} x={s.x} y={s.y + 2 + i * 16} fontSize="12" fill="#475569">{line}</text>
                ))}
              </g>
            </g>
          ))}
        </svg>

        <div className="text-center mt-8">
          <button
            onClick={onGoSignup}
            className={`${GRADIENT_BTN} h-10 sm:h-auto px-5 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-bold`}
          >
            <span className={GRADIENT_BTN_GLOW} />
            <span className="relative z-10">Start step 01</span>
          </button>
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
      img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80",
    },
    {
      title: "Traffic Mastery",
      price: 9000,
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
              `Claim a memorable link like ${DOMAIN}/@yourname`,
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
              className={`${GRADIENT_BTN} h-10 sm:h-auto px-5 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2`}
            >
              <span className={GRADIENT_BTN_GLOW} />
              <span className="relative z-10 inline-flex items-center gap-2">
                Create your free store
                <i className="fa-solid fa-arrow-right text-xs" />
              </span>
            </button>
            <a
              href="#resources"
              className="px-6 py-3 rounded-md border border-slate-300 text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] text-sm font-bold transition inline-flex items-center"
            >
              Read creator guides
            </a>
          </div>
        </div>

        <div className="reveal">
          <TiltFrame>
            <div className="rounded-2xl bg-[#0b1c30] p-3 md:p-4 shadow-2xl border border-slate-800">
              <div className="rounded-xl overflow-hidden bg-[#f4f6f8]">
                <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <div className="ml-3 flex-1 bg-slate-100 rounded-md px-3 py-1 text-[11px] text-slate-500 font-mono truncate">
                    {DOMAIN}/@adaeze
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
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 bg-white rounded-lg border border-slate-200 p-3 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0b1c30]">
                      Example store sales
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

/* ================= RESOURCES ================= */
function Resources({ onGoSignup }) {
  const tips = [
    ["Pick one product", "Choose something your followers already ask you about."],
    ["Say why you recommend it", "A short, honest voice note or video works well."],
    ["Share your link", "Post it on your WhatsApp status and in your bio."],
  ];
  return (
    <section id="resources" className="bg-[#0b1c30] text-white py-16 md:py-24">
      <div className="max-w-[1140px] mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
        <img
          src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80"
          alt="People working together on laptops"
          className="w-full h-64 md:h-[440px] object-cover rounded-xl"
        />
        <div>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Your first week on SmartPick</h2>
          <ol className="space-y-5 mb-8">
            {tips.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="text-[#ff7a00] font-bold">{i + 1}</span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="text-sm text-slate-300">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <button
            onClick={onGoSignup}
            className={`${GRADIENT_BTN} h-10 sm:h-auto px-5 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-bold`}
          >
            <span className={GRADIENT_BTN_GLOW} />
            <span className="relative z-10">Create your store</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/* ================= FAQ ACCORDION ================= */
function FAQ() {
  const [open, setOpen] = useState(-1);

  return (
    <section id="faq" className="bg-white py-14 md:py-24">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[1fr_2.6fr] gap-8 lg:gap-12 items-start">
        <div>
          <h2 className="text-5xl md:text-7xl font-medium tracking-tight text-[#434a54]">
            FAQs
          </h2>
          <style>{`.sp-arrow{animation:sp-nudge 1.6s ease-in-out infinite}@keyframes sp-nudge{50%{translate:8px -8px}}@media (prefers-reduced-motion:reduce){.sp-arrow{animation:none}}`}</style>
          <div aria-hidden="true" className="hidden lg:block mt-12 ml-6">
            <svg viewBox="0 0 270 340" className="sp-arrow w-full max-w-[240px]" fill="#00a3ff">
              <path
                d="M18 325 L8 290 L42 298 L32 260 L72 266 L56 228 L100 234 L82 194 L128 202 L108 160 L156 168 L134 126 L184 134 L162 92 L206 102 L196 62 L232 38"
                fill="none"
                stroke="#00a3ff"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M264 12 L208 18 L230 36 L240 72 Z" />
            </svg>
          </div>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="rounded-2xl bg-[#ececee]">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-5 text-left text-base font-semibold text-[#434a54]"
                >
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className={`relative w-5 h-5 flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    <span className="absolute top-1/2 left-0 w-full h-[2px] -translate-y-1/2 bg-current" />
                    <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-current" />
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 invisible"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 sm:px-6 pb-5 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </p>
                  </div>
                </div>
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
    const clean = normalizeHandle(handle);
    const err = handleError(handle);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    try {
      localStorage.setItem("sp_claim_handle", clean);
    } catch {
      /* ignore */
    }
    fireToast?.(`Sign up to claim @${clean}`);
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
                {DOMAIN}/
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
            <Link to="/#top" className="block mb-2.5 hover:text-white transition">
              Home
            </Link>
            <Link to="/#fan" className="block mb-2.5 hover:text-white transition">
              Features
            </Link>
            <Link to="/#how" className="block mb-2.5 hover:text-white transition">
              How It Works
            </Link>
            <Link
              to="/#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Storefront
            </Link>
            <Link
              to="/#resources"
              className="block mb-2.5 hover:text-white transition"
            >
              Resources
            </Link>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Courses</h4>
            <Link
              to="/#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Affiliate Foundations
            </Link>
            <Link
              to="/#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Traffic Mastery
            </Link>
            <Link
              to="/#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Analytics & Scaling
            </Link>
            <Link
              to="/#storefront"
              className="block mb-2.5 hover:text-white transition"
            >
              Email & Leads
            </Link>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Company</h4>
            <Link to="/#fan" className="block mb-2.5 hover:text-white transition">
              About Us
            </Link>
            <Link
              to="/#resources"
              className="block mb-2.5 hover:text-white transition"
            >
              Content Guidelines
            </Link>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Support</h4>
            <a
              href="mailto:support@smartpick.ng"
              className="block mb-2.5 hover:text-white transition"
            >
              Help & Support
            </a>
            <Link to="/#faq" className="block mb-2.5 hover:text-white transition">
              FAQs
            </Link>
            <a
              href="mailto:legal@smartpick.ng"
              className="block mb-2.5 hover:text-white transition"
            >
              Terms
            </a>
            <a
              href="mailto:legal@smartpick.ng"
              className="block mb-2.5 hover:text-white transition"
            >
              Privacy
            </a>
          </div>
        </div>

        <div aria-hidden="true" className="sp-mark max-w-[1140px] mx-auto px-4 sm:px-6 pb-6 select-none">
          <svg viewBox="0 0 1000 230" className="block w-full h-auto" fill="#2f2f2f">
            <text
              x="0"
              y="170"
              textLength="1000"
              lengthAdjust="spacingAndGlyphs"
              fontSize="225"
              fontWeight="800"
              letterSpacing="-6"
            >
              smartpick
            </text>
          </svg>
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

/* ================= HOME PAGE ================= */
function HomePage({ user, authReady, goLogin, goSignup, goDashboard, handleLogout, fireToast, setClaimHandle, setLeadEmail }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useReveal("home");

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
  }, []);

  const scrollToStorefront = () => {
    document
      .getElementById("storefront")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-[#f4f6f8] font-sans text-slate-800 antialiased"
      style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        html{scroll-behavior:smooth}
        section[id]{scroll-margin-top:64px}
        .sp-grad-btn{isolation:isolate}
        .sp-grad-glow{
          background:linear-gradient(115deg,#ffb35c 0%,#ff7a00 22%,#ffd59a 40%,#f5f0e8 55%,#bfe3ff 70%,#d9c8ff 84%,#ffb35c 100%);
          background-size:260% 260%;
          animation:sp-flow 6s linear infinite;
          filter:blur(6px);
        }
        @keyframes sp-flow{0%{background-position:0% 50%}100%{background-position:260% 50%}}
        @media (prefers-reduced-motion:reduce){.sp-grad-glow{animation:none}}
      `}</style>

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
        <Resources onGoSignup={goSignup} />
        <FAQ />
      </main>

      <Footer
        onGoSignup={(handleFromFooter) => {
          if (handleFromFooter) setClaimHandle(handleFromFooter);
          goSignup();
        }}
        fireToast={fireToast}
      />
    </div>
  );
}

/* ================= APP (router root) ================= */
export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [toast, setToast] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);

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

  // ✅ FIX: toast race — clear the previous timer before starting a new one.
  const toastTimerRef = useRef(null);
  const fireToast = useCallback((msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(""), 2400);
  }, []);
  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  const isReset = new URLSearchParams(location.search).get("reset") === "1";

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
          storeName: u.user_metadata?.store_name,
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
          storeName: u.user_metadata?.store_name,
        });
        const path = window.location.pathname;
        if (path === "/login" || path === "/signup") {
          navigate("/dashboard", { replace: true });
        }
      } else {
        setUser(null);
      }
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  useEffect(() => {
    if (isReset && location.pathname !== "/reset") {
      navigate("/reset", { replace: true });
    }
  }, [isReset, location.pathname, navigate]);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    navigate("/dashboard", { replace: true });
    fireToast(`Welcome, ${loggedInUser.name || loggedInUser.email}!`);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    // ✅ Don't hard-jump to "/" — stay where the user was (e.g. storefront)
    fireToast("Logged out successfully");
  };

  const goLogin = () => navigate("/login");
  const goSignup = () => navigate("/signup");

  const goDashboard = () => {
    if (!user) {
      try {
        sessionStorage.setItem("sp_post_auth_view", "dashboard");
      } catch {
        /* ignore */
      }
      fireToast("Please log in to view your dashboard");
      navigate("/login");
    } else {
      navigate("/dashboard");
    }
  };

  // Only used to open /login in "finish" mode — NOT to redirect the home page.
  const needsStoreSetup = Boolean(user && !user.storeName && !isReset);

  return (
    <>
      <Routes>
        {/* ✅ Home page ALWAYS renders — no bounce to /login?mode=finish.
            Google / legacy users can browse home and /@handle normally. */}
        <Route
          path="/"
          element={
            <HomePage
              user={user}
              authReady={authReady}
              goLogin={goLogin}
              goSignup={goSignup}
              goDashboard={goDashboard}
              handleLogout={handleLogout}
              fireToast={fireToast}
              setClaimHandle={setClaimHandle}
              setLeadEmail={setLeadEmail}
            />
          }
        />

        <Route
          path="/login"
          element={
            <Login
              initialMode={needsStoreSetup ? "finish" : "login"}
              initialEmail={leadEmail}
              initialHandle={claimHandle}
              onSuccess={handleLoginSuccess}
              onBack={() => navigate("/")}
            />
          }
        />

        <Route
          path="/signup"
          element={
            <Login
              initialMode="signup"
              initialEmail={leadEmail}
              initialHandle={claimHandle}
              onSuccess={handleLoginSuccess}
              onBack={() => navigate("/")}
            />
          }
        />

        <Route
          path="/reset"
          element={
            <Login
              initialMode="reset"
              onSuccess={handleLoginSuccess}
              onBack={() => navigate("/")}
            />
          }
        />

        {/* ✅ Dashboard: guard 3 states — not logged in, logged in without store,
            logged in with store. Avoids redirect loops and prevents Google
            users from seeing a broken dashboard. */}
        <Route
          path="/dashboard"
          element={
            !authReady ? (
              <div className="min-h-screen bg-[#070b12] grid place-items-center text-slate-400 text-sm">
                Loading…
              </div>
            ) : !user ? (
              <Navigate to="/login" replace />
            ) : !user.storeName ? (
              <Navigate to="/login?mode=finish" replace />
            ) : (
              <Dashboard
                user={user}
                onBack={() => navigate("/")}
                onLogout={handleLogout}
              />
            )
          }
        />

        {/* Public storefront — must be BEFORE catch-all, and never gated by auth. */}
        <Route path="/@:handle" element={<Storefront />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast message={toast} />
    </>
  );
}
