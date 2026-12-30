import { useState, useEffect, useCallback } from "react";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import { supabase } from "./supabaseClient";

/* ================= CONSTANTS ================= */
const LOCALE = "en-NG";
const money = (n) =>
  "₦" + Number(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: 0 });

const FALLBACK_PRODUCTS = [
  {
    id: "demo-1",
    title: "Affiliate Foundations",
    category: "course",
    description: "Pick your first winning product.",
    price: 7500,
    image_url:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80",
  },
  {
    id: "demo-2",
    title: "Traffic Mastery",
    category: "course",
    description: "Blog, TikTok, and WhatsApp funnels.",
    price: 9000,
    image_url:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
  },
  {
    id: "demo-3",
    title: "Analytics & Scaling",
    category: "course",
    description: "Double down on what works.",
    price: 12000,
    image_url:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80",
  },
  {
    id: "demo-4",
    title: "Profit Tracker Sheet",
    category: "template",
    description: "Track profit, loss, and cash flow.",
    price: 3900,
    image_url:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&q=80",
  },
];

/* ================= BRAND ================= */
function Brand({ dark = false }) {
  return (
    <a
      href="#top"
      className={`flex items-center gap-2.5 font-extrabold text-lg tracking-tight flex-shrink-0 ${
        dark ? "text-white" : "text-[#0b1c30]"
      }`}
    >
      <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0b1c30] via-[#16a34a] to-[#ff7a00] text-white grid place-items-center text-sm shadow-sm">
        <i className="fa-solid fa-bolt" />
      </span>
      <span>
        Smart<span className="text-[#ff7a00]">Pick</span>
      </span>
    </a>
  );
}

/* ================= GOLD HAMBURGER ICON ================= */
function HamburgerIcon({ open = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <line x1="5" y1="6" x2="19" y2="18" />
          <line x1="19" y1="6" x2="5" y2="18" />
        </>
      ) : (
        <>
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="14" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </>
      )}
    </svg>
  );
}

/* ================= HEADER (Left-aligned nav + authReady guard) ================= */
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
    <header className="sticky top-0 z-50 bg-[#c4c8ce]/95 backdrop-blur-xl border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
        <Brand />

        <nav className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-[#1e293b] ml-4">
          <a
            href="#top"
            aria-current={activeSection === "top" ? "page" : undefined}
            className="hover:text-black transition"
          >
            Home
          </a>
          <a
            href="#fan"
            aria-current={activeSection === "fan" ? "page" : undefined}
            className="hover:text-black transition"
          >
            Features
          </a>
          <a
            href="#resources"
            aria-current={activeSection === "resources" ? "page" : undefined}
            className="hover:text-black transition"
          >
            Resources
          </a>
          <a
            href="#products"
            aria-current={activeSection === "products" ? "page" : undefined}
            className="hover:text-black transition"
          >
            Products
          </a>
          <button
            onClick={onGoDashboard}
            className="hover:text-black transition font-semibold"
          >
            Dashboard
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2.5">
          {!authReady ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="w-20 h-9 rounded-full bg-black/10 animate-pulse" />
              <span className="w-24 h-9 rounded-full bg-black/10 animate-pulse" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onGoDashboard}
                className="hidden sm:inline-flex h-9 px-4 rounded-full border border-slate-700/40 text-xs font-bold text-[#0b1c30] hover:border-black transition items-center bg-white/30"
              >
                {user.name || user.email}
              </button>
              <button
                onClick={onLogout}
                className="h-9 px-4 rounded-full border border-slate-700/40 text-xs font-bold text-[#0b1c30] hover:border-rose-600 hover:text-rose-700 transition"
              >
                Log out
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={onGoLogin}
                className="hidden sm:inline-flex h-9 px-5 rounded-full border-2 border-slate-700/50 text-[#0b1c30] hover:border-black text-xs font-bold transition items-center"
              >
                Log in
              </button>
              <button
                onClick={onGoSignup}
                className="relative hidden sm:inline-flex items-center justify-center h-9 px-5 rounded-full p-[2px] bg-gradient-to-r from-[#3b82f6] via-[#a855f7] to-[#22c55e] hover:brightness-110 transition shadow-sm"
              >
                <span className="w-full h-full rounded-full bg-[#0a0a0a] text-white text-xs font-extrabold flex items-center justify-center px-4">
                  Sign up
                </span>
              </button>
            </>
          )}

          <button
            onClick={onToggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 rounded-xl grid place-items-center transition-colors duration-200 bg-[#1a1a12] text-[#e6c65a] border-2 border-[#6b5a1e] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)] hover:bg-[#22221a] active:scale-95"
          >
            <HamburgerIcon open={menuOpen} />
          </button>
        </div>
      </div>
    </header>
  );
}

/* ================= MOBILE DRAWER ================= */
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
  if (!open) return null;
  return (
    <>
      <div
        className="fixed inset-0 top-16 bg-black/50 z-40 md:hidden"
        onClick={onClose}
      />
      <nav className="fixed top-16 left-0 right-0 bg-[#0a0a0a] text-white border-b border-white/10 z-50 md:hidden shadow-2xl p-4 overscroll-contain">
        <a
          href="#top"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]"
        >
          <i className="fa-solid fa-house w-4 text-[#4ade80]" /> Home
        </a>
        <a
          href="#fan"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]"
        >
          <i className="fa-solid fa-chart-pie w-4 text-[#4ade80]" /> Features
        </a>
        <a
          href="#resources"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]"
        >
          <i className="fa-solid fa-book-open w-4 text-[#4ade80]" /> Resources
        </a>
        <a
          href="#products"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]"
        >
          <i className="fa-solid fa-box w-4 text-[#4ade80]" /> Products
        </a>
        <button
          onClick={() => {
            onClose();
            onGoDashboard();
          }}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]"
        >
          <i className="fa-solid fa-chart-line w-4 text-[#4ade80]" /> Dashboard
        </button>

        <div className="h-px bg-white/10 my-2" />

        {!authReady ? null : user ? (
          <button
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full mt-2 px-4 py-3 rounded-full bg-white/10 text-white font-bold text-sm"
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
              className="w-full mt-2 px-4 py-3 rounded-full border border-white/30 text-white font-bold text-sm"
            >
              Log in
            </button>
            <button
              onClick={() => {
                onClose();
                onGoSignup();
              }}
              className="w-full mt-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#3b82f6] via-[#a855f7] to-[#22c55e] text-white font-extrabold text-sm shadow-md"
            >
              Sign up
            </button>
          </>
        )}
      </nav>
    </>
  );
}

/* ================= DARK THEME HERO SECTION ================= */
function HeroSection({ onGoSignup, onLeadCaptured }) {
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
      /* ignore quota errors */
    }
    onLeadCaptured?.(trimmed);
    onGoSignup();
  }

  return (
    <section className="relative overflow-hidden bg-[#070b14] text-white">
      {/* Ambient gradient orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-[#ff7a00]/25 blur-[120px]" />
        <div className="absolute top-20 right-[-120px] w-[460px] h-[460px] rounded-full bg-[#16a34a]/20 blur-[120px]" />
        <div className="absolute bottom-[-200px] left-1/3 w-[400px] h-[400px] rounded-full bg-[#3b82f6]/15 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-24 md:pt-24 md:pb-32 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center">
        {/* LEFT — copy + email */}
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-bold text-slate-300 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff7a00] animate-pulse" />
            Built for Nigerian creators
          </span>

          <h1 className="text-4xl md:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] mb-5">
            Turn your audience into a{" "}
            <span className="bg-gradient-to-r from-[#ff7a00] via-[#ffb347] to-[#ff7a00] bg-clip-text text-transparent">
              profitable
            </span>{" "}
            digital store.
          </h1>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-md mb-8">
            SmartPick gives you the courses, the storefront, and the payouts —
            so you can start earning from what you already know.
          </p>

          {/* Email capture */}
          <form
            onSubmit={submitEmail}
            noValidate
            className="flex items-center gap-2 p-1.5 pl-5 rounded-full bg-white/[0.06] border border-white/10 backdrop-blur max-w-md mb-2 focus-within:border-[#ff7a00]/60 transition"
          >
            <i className="fa-regular fa-envelope text-slate-400 text-sm" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder="Enter your email..."
              aria-label="Email address"
              className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none min-w-0"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#ff7a00] hover:bg-[#e66a00] text-white text-xs font-extrabold whitespace-nowrap shadow-lg shadow-orange-500/30 transition"
            >
              Start free →
            </button>
          </form>
          {error && (
            <p className="text-rose-400 text-xs font-semibold mb-3 pl-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-slate-400 mt-4">
            <div className="flex -space-x-2">
              {["#ff7a00", "#16a34a", "#3b82f6", "#a855f7"].map((c, i) => (
                <span
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-[#070b14] grid place-items-center text-[9px] font-extrabold text-white"
                  style={{ background: c }}
                >
                  {String.fromCharCode(65 + i)}
                </span>
              ))}
            </div>
            <span>
              <b className="text-white">12,000+</b> creators already earning
            </span>
          </div>
        </div>

        {/* RIGHT — dashboard preview with floating cards */}
        <div className="relative h-[380px] md:h-[440px]">
          {/* Main "screenshot" card */}
          <div className="absolute inset-x-4 top-8 bottom-8 rounded-2xl bg-gradient-to-br from-[#0f1c34] to-[#0b1528] border border-white/10 shadow-2xl shadow-black/50 overflow-hidden">
            <div className="h-8 bg-white/[0.03] border-b border-white/5 flex items-center px-3 gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              <span className="ml-3 text-[10px] text-slate-500 font-mono">
                smartpick.app/dashboard
              </span>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                    Total Earnings
                  </div>
                  <div className="text-xl font-extrabold">₦842,500</div>
                </div>
                <span className="px-2 py-1 rounded-full bg-[#16a34a]/20 text-[#4ade80] text-[10px] font-extrabold">
                  ▲ 24.8%
                </span>
              </div>

              <div className="h-24 rounded-xl bg-white/[0.03] border border-white/5 relative overflow-hidden">
                <svg
                  viewBox="0 0 200 80"
                  className="absolute inset-0 w-full h-full"
                >
                  <defs>
                    <linearGradient id="heroGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#ff7a00" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#ff7a00" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,60 C30,40 50,55 80,35 C110,15 140,30 170,20 C185,15 195,18 200,10 L200,80 L0,80 Z"
                    fill="url(#heroGrad)"
                  />
                  <path
                    d="M0,60 C30,40 50,55 80,35 C110,15 140,30 170,20 C185,15 195,18 200,10"
                    fill="none"
                    stroke="#ff7a00"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { l: "Orders", v: "184" },
                  { l: "Leads", v: "1,240" },
                  { l: "Avg", v: "₦4.6k" },
                ].map((s) => (
                  <div
                    key={s.l}
                    className="rounded-lg bg-white/[0.03] border border-white/5 p-2"
                  >
                    <div className="text-[9px] text-slate-500 font-bold uppercase">
                      {s.l}
                    </div>
                    <div className="text-xs font-extrabold">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating card: notification */}
          <div className="absolute -top-2 right-0 bg-white text-[#0b1c30] rounded-xl px-3 py-2 shadow-xl border border-slate-100 flex items-center gap-2 animate-[float_6s_ease-in-out_infinite]">
            <span className="w-7 h-7 rounded-lg bg-[#16a34a] text-white grid place-items-center text-xs">
              <i className="fa-solid fa-check" />
            </span>
            <div className="leading-tight">
              <div className="text-[10px] font-extrabold">New sale</div>
              <div className="text-[9px] text-slate-500">+₦7,500</div>
            </div>
          </div>

          {/* Floating card: payout */}
          <div
            className="absolute bottom-0 -left-2 bg-[#0b1528] border border-white/10 rounded-xl px-3 py-2 shadow-xl flex items-center gap-2 animate-[float_7s_ease-in-out_infinite]"
            style={{ animationDelay: "-2s" }}
          >
            <span className="w-7 h-7 rounded-lg bg-[#ff7a00]/20 text-[#ff7a00] grid place-items-center text-xs">
              <i className="fa-solid fa-wallet" />
            </span>
            <div className="leading-tight">
              <div className="text-[10px] font-extrabold text-white">
                Payout sent
              </div>
              <div className="text-[9px] text-slate-400">
                ₦120,000 · just now
              </div>
            </div>
          </div>

          {/* Floating card: live dot */}
          <div
            className="absolute top-24 -left-4 bg-[#16a34a] text-white rounded-full px-3 py-1 text-[10px] font-extrabold shadow-lg shadow-green-500/40 flex items-center gap-1.5 animate-[float_5s_ease-in-out_infinite]"
            style={{ animationDelay: "-1s" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Live · 3 sales today
          </div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="relative border-t border-white/5 bg-black/20">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-center md:justify-between gap-6 text-slate-500">
          <span className="text-[11px] font-bold uppercase tracking-widest">
            Trusted by creators from
          </span>
          {["Paystack", "Flutterwave", "Selar", "Gumroad", "Kuda"].map((n) => (
            <span
              key={n}
              className="text-sm md:text-base font-extrabold text-slate-400/70 hover:text-slate-300 transition"
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @media (prefers-reduced-motion: reduce) {
          [class*="animate-[float"] { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

/* ================= BENTO STATS ================= */
function BentoStats() {
  const TILES = [
    {
      value: "80%",
      label: "Seller payout",
      sub: "You keep 80% of every sale. We take 20%.",
      bg: "bg-[#ff7a00] text-white",
      icon: "fa-percent",
    },
    {
      value: "5 min",
      label: "Store setup",
      sub: "Add a product, get your link, start sharing.",
      bg: "bg-[#16a34a] text-white",
      icon: "fa-bolt",
    },
    {
      value: "₦0",
      label: "Monthly fees",
      sub: "No subscription. We only earn when you earn.",
      bg: "bg-white text-[#0b1c30] border border-slate-200",
      icon: "fa-money-bill-transfer",
    },
    {
      value: "24/7",
      label: "Storefront online",
      sub: "Your products live even when you sleep",
      bg: "bg-[#0b1c30] text-white",
      icon: "fa-store",
    },
  ];

  return (
    <section id="fan" className="py-16 bg-[#fbfaf8]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">
            Why SmartPick
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#0b1c30] mt-2">
            Built for creators who want to{" "}
            <span className="text-[#16a34a]">ship fast</span> and get paid.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TILES.map((t) => (
            <div
              key={t.label}
              className={`rounded-2xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition ${t.bg}`}
            >
              <div className="flex items-start justify-between mb-6">
                <span className="w-10 h-10 rounded-xl bg-white/15 grid place-items-center">
                  <i className={`fa-solid ${t.icon} text-sm`} />
                </span>
              </div>
              <div className="text-3xl font-black tracking-tight mb-1">
                {t.value}
              </div>
              <div className="text-sm font-extrabold mb-1">{t.label}</div>
              <p className="text-[11px] opacity-80 leading-relaxed">{t.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= PEAK UI: 3 STEPS TO SIGN IN ================= */
function HowItWorks({ onGoSignup }) {
  const STEPS = [
    {
      n: "01",
      title: "Create your free account",
      body: "Sign up in seconds with email or Google and claim your personal SmartPick handle.",
      glow: "from-[#3b82f6]/25 to-[#a855f7]/10",
      accent: "text-[#38bdf8]",
      icon: "fa-user-plus",
    },
    {
      n: "02",
      title: "Pick & publish products",
      body: "Choose courses, templates, or e-books and customize your storefront link.",
      glow: "from-[#ff7a00]/25 to-[#f59e0b]/10",
      accent: "text-[#ff7a00]",
      icon: "fa-wand-magic-sparkles",
    },
    {
      n: "03",
      title: "Share & get paid 80%",
      body: "Share your link on TikTok, WhatsApp, or your blog. Keep 80% of every sale.",
      glow: "from-[#16a34a]/25 to-[#4ade80]/10",
      accent: "text-[#4ade80]",
      icon: "fa-sack-dollar",
    },
  ];

  return (
    <section className="py-20 bg-[#070b14] text-white relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-[#ff7a00]/10 blur-[130px] rounded-full" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-bold text-slate-300 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff7a00]" />
            HOW IT WORKS
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Three steps from sign-up to{" "}
            <span className="bg-gradient-to-r from-[#ff7a00] via-[#fbbf24] to-[#4ade80] bg-clip-text text-transparent">
              first sale
            </span>
          </h2>
          <p className="text-slate-400 text-sm mt-3">
            No coding, no inventory, no monthly fees. Launch your digital store
            in minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((s, idx) => (
            <div
              key={s.n}
              className="relative rounded-3xl bg-gradient-to-b from-[#111c32] to-[#0b1324] border border-white/10 p-7 flex flex-col min-h-[270px] overflow-hidden hover:border-white/25 transition group"
            >
              <div
                className={`pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br ${s.glow} blur-3xl`}
              />
              <div className="flex items-center justify-between mb-6 relative z-10">
                <span className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/10 grid place-items-center text-lg">
                  <i className={`fa-solid ${s.icon} ${s.accent}`} />
                </span>
                <span className="text-3xl font-black text-white/15">
                  0{idx + 1}
                </span>
              </div>

              <h3 className="text-lg font-extrabold mb-2 relative z-10">
                {s.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed flex-1 relative z-10">
                {s.body}
              </p>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between relative z-10">
                <span className="text-[11px] font-bold text-slate-500">
                  Step {idx + 1} of 3
                </span>
                <button
                  onClick={onGoSignup}
                  className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-[#ff7a00] text-white text-xs font-bold transition inline-flex items-center gap-1.5"
                >
                  Start now{" "}
                  <i className="fa-solid fa-arrow-right text-[10px]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= RESOURCES ================= */
function Resources() {
  return (
    <section
      id="resources"
      className="bg-white border-y border-slate-100 py-16"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl mb-9">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">
            Resources
          </span>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] mt-1 mb-2">
            Read before you buy
          </h2>
          <p className="text-slate-500 text-sm">
            Honest guides and comparisons from the SmartPick team to help you
            choose wisely.
          </p>
        </div>
        <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
          <article className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&q=80"
              alt="Lead preparation guide"
              className="w-full aspect-video object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div className="p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#16a34a]">
                Guide
              </span>
              <h3 className="text-xl font-bold tracking-tight text-[#0b1c30] mt-1 mb-2">
                How to Prep Your Leads in the Spring
              </h3>
              <p className="text-sm text-slate-500 mb-4">
                The exact 7-day checklist we use at SmartPick to warm up cold
                traffic before launching an affiliate offer — no paid ads
                required.
              </p>
              <button className="px-5 py-2.5 rounded-full border border-slate-200 text-[#0b1c30] text-xs font-bold hover:border-[#ff7a00] hover:text-[#ff7a00] transition inline-flex items-center gap-2">
                Read guide <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </article>
          <div className="flex flex-col gap-3">
            {[
              {
                title: "Best AI tools for affiliate marketers in 2025",
                img: "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=300&q=80",
              },
              {
                title: "What is a winning offer? A simple framework",
                img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&q=80",
              },
              {
                title: "Which traffic source should you pick first?",
                img: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=300&q=80",
              },
            ].map((b) => (
              <a
                key={b.title}
                href="#"
                className="flex gap-3 bg-white border border-slate-100 rounded-xl p-3 items-center hover:border-orange-200 hover:shadow-md transition"
              >
                <img
                  src={b.img}
                  alt=""
                  className="w-20 h-16 rounded-lg object-cover flex-shrink-0 bg-slate-100"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
                <h4 className="text-sm font-bold text-[#0b1c30] leading-snug">
                  {b.title}
                </h4>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= PRODUCT SHOWCASE (Real Supabase catalog + fallback) ================= */
function ProductStrip({ onGoSignup }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broken, setBroken] = useState({});

  useEffect(() => {
    let alive = true;
    supabase
      .from("products")
      .select("id, title, description, price, category, image_url")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data, error }) => {
        if (!alive) return;
        if (!error && data && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(FALLBACK_PRODUCTS);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setProducts(FALLBACK_PRODUCTS);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="products" className="py-16 bg-[#fbfaf8]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">
              SmartPick Catalog
            </span>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] mt-1">
              Products you can sell today
            </h2>
          </div>
          <button
            onClick={onGoSignup}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0b1c30] text-white font-bold text-xs hover:bg-[#ff7a00] transition"
          >
            Start selling <i className="fa-solid fa-arrow-right" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden"
              >
                <div className="w-full aspect-[4/3] bg-slate-100 animate-pulse" />
                <div className="p-4 space-y-2">
                  <div className="h-3 w-16 bg-slate-100 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
                  <div className="h-8 w-full bg-slate-100 rounded-xl animate-pulse mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-lg transition flex flex-col"
              >
                {p.image_url && !broken[p.id] ? (
                  <img
                    src={p.image_url}
                    alt={p.title}
                    className="w-full aspect-[4/3] object-cover bg-slate-100"
                    loading="lazy"
                    onError={() =>
                      setBroken((b) => ({ ...b, [p.id]: true }))
                    }
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#0b1c30] to-[#16a34a] text-white grid place-items-center">
                    <i className="fa-solid fa-box text-3xl opacity-60" />
                  </div>
                )}
                <div className="p-4 flex flex-col flex-1">
                  <span className="text-[10px] font-extrabold uppercase text-[#ff7a00]">
                    {p.category || "Product"}
                  </span>
                  <h4 className="text-sm font-extrabold text-[#0b1c30] mt-0.5 mb-1">
                    {p.title}
                  </h4>
                  <p className="text-xs text-slate-500 flex-1 line-clamp-2">
                    {p.description || "Digital product ready to sell."}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs font-extrabold text-[#16a34a]">
                      {money(p.price)}
                    </span>
                    <button
                      onClick={onGoSignup}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-[#0b1c30] text-[11px] font-bold hover:border-[#ff7a00] hover:text-[#ff7a00] transition"
                    >
                      Sell this →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ================= CLEAN PREMIUM FOOTER ================= */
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
      setError("Handle must be at least 3 characters (letters, numbers, _ or -)");
      return;
    }
    setError("");
    try {
      localStorage.setItem("sp_claim_handle", clean);
    } catch {
      /* ignore */
    }
    fireToast?.(`@${clean} reserved — create your account to claim it`);
    onGoSignup();
  }

  return (
    <footer className="bg-[#0a0a0a] text-slate-400 border-t border-white/10">
      {/* Creator handle claim CTA */}
      <div className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12] mb-4">
          Your creative career on the
          <br />
          internet starts here.
        </h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto mb-8">
          Claim your free storefront link and start earning 80% on every
          product you share.
        </p>

        <form
          onSubmit={claimHandle}
          noValidate
          className="max-w-md mx-auto flex items-center justify-center gap-2"
        >
          <div className="flex-1 bg-white rounded-xl h-12 px-4 flex items-center text-[#0b1c30]">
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
              className="flex-1 bg-transparent text-sm font-semibold text-[#0b1c30] placeholder:text-slate-400 focus:outline-none min-w-0"
            />
          </div>
          <button
            type="submit"
            aria-label="Claim handle"
            className="w-12 h-12 rounded-xl p-[2px] bg-gradient-to-br from-[#38bdf8] via-[#a855f7] to-[#facc15] hover:scale-105 transition shadow-lg flex-shrink-0"
          >
            <span className="w-full h-full rounded-[10px] bg-[#0a0a0a] text-white grid place-items-center text-lg font-bold">
              →
            </span>
          </button>
        </form>
        {error && (
          <p className="text-rose-400 text-xs font-semibold mt-3">{error}</p>
        )}
      </div>

      {/* Structured Links */}
      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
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
            <a
              href="#resources"
              className="block mb-2.5 hover:text-white transition"
            >
              Resources
            </a>
            <a
              href="#products"
              className="block mb-2.5 hover:text-white transition"
            >
              Products
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Courses</h4>
            <a href="#products" className="block mb-2.5 hover:text-white transition">
              Affiliate Foundations
            </a>
            <a href="#products" className="block mb-2.5 hover:text-white transition">
              Traffic Mastery
            </a>
            <a href="#products" className="block mb-2.5 hover:text-white transition">
              Analytics & Scaling
            </a>
            <a href="#products" className="block mb-2.5 hover:text-white transition">
              Email & Leads
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Company</h4>
            <a href="#fan" className="block mb-2.5 hover:text-white transition">
              About Us
            </a>
            <a href="#resources" className="block mb-2.5 hover:text-white transition">
              Content Guidelines
            </a>
            <a href="#fan" className="block mb-2.5 hover:text-white transition">
              Brand Assets
            </a>
            <a href="#resources" className="block mb-2.5 hover:text-white transition">
              Blog
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Support</h4>
            <a href="mailto:support@smartpick.app" className="block mb-2.5 hover:text-white transition">
              Help & Support
            </a>
            <a href="mailto:support@smartpick.app" className="block mb-2.5 hover:text-white transition">
              FAQs
            </a>
            <a href="mailto:legal@smartpick.app" className="block mb-2.5 hover:text-white transition">
              Terms
            </a>
            <a href="mailto:legal@smartpick.app" className="block mb-2.5 hover:text-white transition">
              Privacy
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} SmartPick. All rights reserved.</span>
            <span className="text-slate-400">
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
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0b1c30] border border-white/15 text-white px-5 py-3 rounded-full text-sm font-semibold shadow-2xl z-[200] transition-all duration-300 flex items-center gap-2 ${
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
  const [activeSection, setActiveSection] = useState("top");

  // Handoff values captured from Hero / Footer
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

  const fireToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  /* ---------- SUPABASE AUTH SESSION ---------- */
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

  /* Track section in view for nav aria-current */
  useEffect(() => {
    if (view !== "home") return;
    const ids = ["top", "fan", "resources", "products"];
    const els = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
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

  /* ================= FULL-PAGE LOGIN / SIGNUP VIEW ================= */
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

  /* ================= FULL-PAGE DASHBOARD VIEW ================= */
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

  /* ================= HOME VIEW ================= */
  return (
    <div
      id="top"
      className="min-h-screen bg-[#fbfaf8] font-sans text-slate-800 antialiased"
    >
      {/* Skip to content for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[300] focus:px-4 focus:py-2 focus:bg-[#ff7a00] focus:text-white focus:rounded-lg focus:text-xs focus:font-bold"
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
        <HeroSection
          onGoSignup={goSignup}
          onLeadCaptured={(email) => {
            setLeadEmail(email);
            fireToast(`Saved ${email} — let's finish signup`);
          }}
        />
        <BentoStats />
        <HowItWorks onGoSignup={goSignup} />
        <Resources />
        <ProductStrip onGoSignup={goSignup} />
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
