import { useState, useEffect, useMemo } from "react";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import { supabase } from "./supabaseClient";

/* ================= DEMO DATA FOR HOMEPAGE ================= */
const PRODUCTS = [
  { id:1, name:"Affiliate Foundations", cat:"course", desc:"Pick your first winning product.", price:7500, tag:"Beginner", img:"https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80" },
  { id:2, name:"Traffic Mastery", cat:"course", desc:"Blog, TikTok, and WhatsApp funnels.", price:9000, tag:"Intermediate", img:"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80" },
  { id:3, name:"Analytics & Scaling", cat:"course", desc:"Double down on what works.", price:12000, tag:"Advanced", img:"https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80" },
  { id:4, name:"Email & Leads", cat:"course", desc:"Build a list that buys repeatedly.", price:6500, tag:"Beginner", img:"https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80" },
  { id:5, name:"Affiliate Launch Checklist", cat:"template", desc:"Step-by-step launch checklist.", price:3500, tag:"Template", img:"https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&q=80" },
  { id:6, name:"Content Calendar Template", cat:"template", desc:"30-day content planner.", price:4200, tag:"Template", img:"https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&q=80" },
  { id:7, name:"WhatsApp Sales Scripts", cat:"ebook", desc:"Copy-paste DM scripts that convert.", price:2800, tag:"E-book", img:"https://images.unsplash.com/photo-1556742111-a301076d9d18?w=500&q=80" },
  { id:8, name:"Profit Tracker Sheet", cat:"template", desc:"Track profit, loss, and cash flow.", price:3900, tag:"Template", img:"https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&q=80" }
];

const CHIPS = [
  { key:"all", label:"All", icon:"fa-layer-group" },
  { key:"course", label:"Courses", icon:"fa-graduation-cap" },
  { key:"ebook", label:"E-books", icon:"fa-book-open" },
  { key:"template", label:"Templates", icon:"fa-file-lines" },
  { key:"service", label:"Services", icon:"fa-handshake" },
];

const money = (n) => "₦" + Number(n || 0).toLocaleString();

/* ================= BRAND ================= */
function Brand({ dark = false }) {
  return (
    <a href="#top" className={`flex items-center gap-2 font-extrabold text-lg flex-shrink-0 ${dark ? "text-white" : "text-[#0b1c30]"}`}>
      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b1c30] via-[#16a34a] to-[#ff7a00] text-white grid place-items-center text-sm shadow-sm">
        <i className="fa-solid fa-bolt" />
      </span>
      <span>
        Smart<span className="text-[#ff7a00]">Pick</span>
      </span>
    </a>
  );
}

/* ================= HAMBURGER ICON (matches screenshot) ================= */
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

/* ================= HEADER ================= */
function Header({ cartCount, onToggleCart, onToggleMenu, menuOpen, user, onGoLogin, onGoSignup, onGoDashboard, onLogout }) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center gap-8">
        <Brand />
        <nav className="hidden md:flex gap-7 text-sm font-semibold text-slate-600 ml-4">
          <a href="#courses" className="hover:text-[#ff7a00] transition">Home</a>
          <a href="#fan" className="hover:text-[#ff7a00] transition">Features</a>
          <a href="#resources" className="hover:text-[#ff7a00] transition">Resources</a>
          <a href="#products" className="hover:text-[#ff7a00] transition">Products</a>
          <button onClick={onGoDashboard} className="hover:text-[#ff7a00] transition">
            Dashboard
          </button>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={onToggleCart}
            aria-label="Cart"
            className="relative w-10 h-10 rounded-full border border-slate-200 text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] transition grid place-items-center"
          >
            <i className="fa-solid fa-bag-shopping text-sm" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff7a00] text-white text-[0.64rem] font-extrabold grid place-items-center border-2 border-white">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onGoDashboard}
                className="hidden sm:inline-flex text-xs font-bold text-[#0b1c30] bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-full hover:border-[#ff7a00] transition"
              >
                {user.name || user.email}
              </button>
              <button
                onClick={onLogout}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:border-rose-300 hover:text-rose-600 transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={onGoLogin}
                className="hidden sm:inline-flex px-4 py-2.5 rounded-full border border-slate-200 text-[#0b1c30] font-bold text-xs hover:border-[#ff7a00] hover:text-[#ff7a00] transition"
              >
                Log in
              </button>
              <button
                onClick={onGoSignup}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ff7a00] text-white font-bold text-xs hover:bg-[#e66a00] shadow-md shadow-orange-500/20 transition"
              >
                Get Started
              </button>
            </>
          )}

          {/* Hamburger button — styled to match the screenshot */}
          <button
            onClick={onToggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="md:hidden w-11 h-11 rounded-2xl grid place-items-center transition-colors duration-200 bg-[#1a1a12] text-[#e6c65a] border-2 border-[#6b5a1e] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)] hover:bg-[#22221a] active:scale-95"
          >
            <HamburgerIcon open={menuOpen} />
          </button>
        </div>
      </div>
    </header>
  );
}

/* ================= MOBILE DRAWER ================= */
function MobileDrawer({ open, onClose, user, onGoLogin, onGoSignup, onGoDashboard, onLogout }) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 top-20 bg-[#0b1c30]/40 z-40 md:hidden" onClick={onClose} />
      <nav className="fixed top-20 left-0 right-0 bg-white border-b border-slate-200 z-50 md:hidden shadow-xl p-4">
        <a href="#courses" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#ff7a00]">
          <i className="fa-solid fa-house w-4 text-[#ff7a00]" /> Home
        </a>
        <a href="#fan" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#ff7a00]">
          <i className="fa-solid fa-chart-pie w-4 text-[#ff7a00]" /> Features
        </a>
        <a href="#resources" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#ff7a00]">
          <i className="fa-solid fa-book-open w-4 text-[#ff7a00]" /> Resources
        </a>
        <a href="#products" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#ff7a00]">
          <i className="fa-solid fa-box w-4 text-[#ff7a00]" /> Products
        </a>
        <button
          onClick={() => { onClose(); onGoDashboard(); }}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#ff7a00]"
        >
          <i className="fa-solid fa-chart-line w-4 text-[#ff7a00]" /> Dashboard
        </button>
        <div className="h-px bg-slate-100 my-2" />
        {user ? (
          <button
            onClick={() => { onClose(); onLogout(); }}
            className="w-full mt-2 px-4 py-3 rounded-full bg-[#0b1c30] text-white font-bold text-sm"
          >
            Logout ({user.email})
          </button>
        ) : (
          <>
            <button
              onClick={() => { onClose(); onGoLogin(); }}
              className="w-full mt-2 px-4 py-3 rounded-full border border-slate-200 text-[#0b1c30] font-bold text-sm"
            >
              Log in
            </button>
            <button
              onClick={() => { onClose(); onGoSignup(); }}
              className="w-full mt-2 px-4 py-3 rounded-full bg-[#ff7a00] text-white font-bold text-sm shadow-md"
            >
              Get Started
            </button>
          </>
        )}
      </nav>
    </>
  );
}

/* ================= NEW HERO SECTION (combined dark + floating cards) ================= */
function HeroSection({ onGoSignup, onGoDashboard }) {
  const [email, setEmail] = useState("");

  return (
    <section id="courses" className="relative overflow-hidden bg-[#070b14] text-white">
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
            SmartPick gives you the courses, the storefront, and the payouts — so you can start earning from what you already know.
          </p>

          {/* Email capture */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) onGoSignup();
            }}
            className="flex items-center gap-2 p-1.5 pl-5 rounded-full bg-white/[0.06] border border-white/10 backdrop-blur max-w-md mb-5 focus-within:border-[#ff7a00]/60 transition"
          >
            <i className="fa-regular fa-envelope text-slate-400 text-sm" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none min-w-0"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#ff7a00] hover:bg-[#e66a00] text-white text-xs font-extrabold whitespace-nowrap shadow-lg shadow-orange-500/30 transition"
            >
              Start free →
            </button>
          </form>

          <div className="flex items-center gap-4 text-xs text-slate-400">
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
                <svg viewBox="0 0 200 80" className="absolute inset-0 w-full h-full">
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

          {/* Floating card: notification (top right) */}
          <div className="absolute -top-2 right-0 bg-white text-[#0b1c30] rounded-xl px-3 py-2 shadow-xl border border-slate-100 flex items-center gap-2 animate-[float_6s_ease-in-out_infinite]">
            <span className="w-7 h-7 rounded-lg bg-[#16a34a] text-white grid place-items-center text-xs">
              <i className="fa-solid fa-check" />
            </span>
            <div className="leading-tight">
              <div className="text-[10px] font-extrabold">New sale</div>
              <div className="text-[9px] text-slate-500">+₦7,500</div>
            </div>
          </div>

          {/* Floating card: payout (bottom left) */}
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
              <div className="text-[9px] text-slate-400">₦120,000 · just now</div>
            </div>
          </div>

          {/* Floating card: live dot (top left) */}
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

/* ================= BENTO STATS (from ref 3 bottom) ================= */
function BentoStats() {
  const TILES = [
    {
      value: "12k+",
      label: "Active creators",
      sub: "Learning, launching, earning on SmartPick",
      bg: "bg-[#ff7a00] text-white",
      icon: "fa-users",
    },
    {
      value: "80%",
      label: "Seller payout",
      sub: "You keep 80% of every sale. We take 20%.",
      bg: "bg-[#16a34a] text-white",
      icon: "fa-percent",
    },
    {
      value: "₦4.2M",
      label: "Paid out last month",
      sub: "Real payouts to real Nigerian sellers",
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
              <p className="text-[11px] opacity-80 leading-relaxed">
                {t.sub}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= HOW IT WORKS (from ref 1 bottom) ================= */
function HowItWorks({ onGoSignup }) {
  const STEPS = [
    {
      n: "01",
      title: "Pick your product",
      body: "Choose from courses, templates, and e-books that match your audience.",
      bg: "bg-[#e5f0ff]",
      icon: "fa-hand-pointer",
    },
    {
      n: "02",
      title: "Share your link",
      body: "Get a personal storefront link. Share it on TikTok, WhatsApp, or your blog.",
      bg: "bg-[#c9b8ff]",
      icon: "fa-share-nodes",
    },
    {
      n: "03",
      title: "Get paid 80%",
      body: "You keep 80% of every sale. Withdraw to your bank anytime.",
      bg: "bg-[#d9c9c9]",
      icon: "fa-wallet",
    },
  ];

  return (
    <section className="py-16 bg-[#f5f3ef]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">
            How it works
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#0b1c30] mt-2">
            Three steps from sign-up to first sale.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className={`${s.bg} rounded-3xl p-7 flex flex-col min-h-[260px] relative overflow-hidden`}
            >
              <span className="absolute top-5 right-6 text-5xl font-black text-[#0b1c30]/10">
                {s.n}
              </span>
              <span className="w-11 h-11 rounded-full bg-white/70 grid place-items-center text-[#0b1c30] mb-5">
                <i className={`fa-solid ${s.icon}`} />
              </span>
              <h3 className="text-xl font-extrabold text-[#0b1c30] mb-2">
                {s.title}
              </h3>
              <p className="text-sm text-[#0b1c30]/70 leading-relaxed flex-1">
                {s.body}
              </p>
              <button
                onClick={onGoSignup}
                className="mt-5 self-start px-5 py-2 rounded-full bg-[#0b1c30] text-white text-xs font-bold hover:bg-[#1a2e4d] transition"
              >
                Get started
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= COURSES ================= */
function Courses({ onAddToCart, activeCategory, setActiveCategory }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return PRODUCTS.filter((p) => {
      const catOk = activeCategory === "all" || p.cat === activeCategory;
      const searchOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [activeCategory, search]);

  return (
    <section className="py-16 bg-[#fbfaf8]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">Our Courses</span>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] mt-1 mb-2">
            Learn the skills that actually pay
          </h2>
          <p className="text-slate-500 text-sm">Short, practical courses built for beginners and side-hustlers on SmartPick.</p>
        </div>

        <div className="flex flex-col gap-4 mb-7">
          <div className="relative max-w-md">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, e-books, templates..."
              className="w-full pl-11 pr-4 py-3 rounded-full border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10 transition"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CHIPS.map((c) => (
              <button
                key={c.key}
                onClick={() => setActiveCategory(c.key)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition inline-flex items-center gap-2 ${
                  activeCategory === c.key
                    ? "bg-[#0b1c30] text-white border-[#0b1c30]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#ff7a00] hover:text-[#ff7a00]"
                }`}
              >
                <i className={`fa-solid ${c.icon}`} /> {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500 text-sm">
              <i className="fa-solid fa-box-open text-3xl mb-3 block text-slate-300" />
              No products match your search.
            </div>
          ) : (
            filtered.map((p) => (
              <article key={p.id} className="bg-white border border-slate-100 rounded-2xl p-4 hover:-translate-y-1 hover:shadow-xl transition flex flex-col">
                <div className="rounded-xl overflow-hidden mb-3 aspect-[4/3] bg-slate-100">
                  <img src={p.img} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <h3 className="font-bold text-[#0b1c30] text-sm mb-1">{p.name}</h3>
                <p className="text-xs text-slate-500 mb-3 flex-1">{p.desc}</p>
                <div className="flex justify-between items-center text-xs font-semibold mb-3">
                  <span className="text-[#16a34a] font-extrabold text-sm">{money(p.price)}</span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{p.tag}</span>
                </div>
                <button
                  onClick={() => onAddToCart(p.id)}
                  className="w-full py-2.5 rounded-xl bg-[#0b1c30] text-white text-xs font-bold hover:bg-[#ff7a00] transition inline-flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-cart-plus" /> Add to Cart
                </button>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= RESOURCES ================= */
function Resources() {
  return (
    <section id="resources" className="bg-white border-y border-slate-100 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl mb-9">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">Resources</span>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] mt-1 mb-2">Read before you buy</h2>
          <p className="text-slate-500 text-sm">Honest guides and comparisons from the SmartPick team to help you choose wisely.</p>
        </div>
        <div className="grid md:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
          <article className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&q=80" alt="" className="w-full aspect-video object-cover" loading="lazy" />
            <div className="p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#16a34a]">Guide</span>
              <h3 className="text-xl font-bold tracking-tight text-[#0b1c30] mt-1 mb-2">How to Prep Your Leads in the Spring</h3>
              <p className="text-sm text-slate-500 mb-4">
                The exact 7-day checklist we use at SmartPick to warm up cold traffic before launching an affiliate offer — no paid ads required.
              </p>
              <button className="px-5 py-2.5 rounded-full border border-slate-200 text-[#0b1c30] text-xs font-bold hover:border-[#ff7a00] hover:text-[#ff7a00] transition inline-flex items-center gap-2">
                Read guide <i className="fa-solid fa-arrow-right" />
              </button>
            </div>
          </article>
          <div className="flex flex-col gap-3">
            {[
              { title:"Best AI tools for affiliate marketers in 2025", img:"https://images.unsplash.com/photo-1500534623283-312aade485b7?w=300&q=80" },
              { title:"What is a winning offer? A simple framework", img:"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&q=80" },
              { title:"Which traffic source should you pick first?", img:"https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=300&q=80" },
            ].map((b) => (
              <a key={b.title} href="#" className="flex gap-3 bg-white border border-slate-100 rounded-xl p-3 items-center hover:border-orange-200 hover:shadow-md transition">
                <img src={b.img} alt="" className="w-20 h-16 rounded-lg object-cover flex-shrink-0" loading="lazy" />
                <h4 className="text-sm font-bold text-[#0b1c30] leading-snug">{b.title}</h4>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= PRODUCT STRIP ================= */
function ProductStrip({ onAddToCart }) {
  const mini = PRODUCTS.slice(4, 8);
  return (
    <section id="products" className="py-16 bg-[#fbfaf8]">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-[0.9fr_1.1fr] gap-10 items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff7a00]">SmartPick Shop</span>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] mt-1 mb-3">Look at our Product</h2>
          <p className="text-slate-500 text-sm mb-6">Digital tools and templates handpicked by SmartPick to help you launch faster.</p>
          <a href="#courses" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#ff7a00] text-white font-bold text-xs hover:bg-[#e66a00] shadow-md shadow-orange-500/20 transition">
            Browse all products <i className="fa-solid fa-arrow-right" />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {mini.map((p) => (
            <div key={p.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-lg transition">
              <img src={p.img} alt="" className="w-full aspect-[4/3] object-cover" loading="lazy" />
              <div className="p-3.5">
                <h4 className="text-sm font-bold text-[#0b1c30] mb-0.5">{p.name}</h4>
                <span className="text-xs font-extrabold text-[#16a34a] block mb-2.5">{money(p.price)}</span>
                <button
                  onClick={() => onAddToCart(p.id)}
                  className="w-full py-2 rounded-xl bg-[#0b1c30] text-white text-[0.72rem] font-bold hover:bg-[#ff7a00] transition inline-flex items-center justify-center gap-1.5"
                >
                  <i className="fa-solid fa-plus" /> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= CART DRAWER ================= */
function CartDrawer({ open, onClose, cart, onQty, onRemove, onCheckout }) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const sellerCut = Math.round(subtotal * 0.8);
  const platformCut = subtotal - sellerCut;

  return (
    <>
      {open && <div className="fixed inset-0 bg-[#0b1c30]/50 z-[90]" onClick={onClose} />}
      <aside
        className={`fixed top-0 right-0 bottom-0 w-[400px] max-w-full bg-white z-[95] shadow-2xl flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="px-5 py-5 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-base font-extrabold text-[#0b1c30] flex items-center gap-2">
            <i className="fa-solid fa-bag-shopping text-[#ff7a00]" /> Your Cart
          </h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-slate-50 text-slate-500 grid place-items-center hover:bg-slate-200 transition">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              <i className="fa-solid fa-bag-shopping text-3xl mb-3 block text-slate-300" />
              Your cart is empty.<br />Add something you like!
            </div>
          ) : (
            cart.map((i) => (
              <div key={i.id} className="flex gap-3 py-3 border-b border-dashed border-slate-200 last:border-b-0">
                <img src={i.img} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <b className="block text-sm font-bold text-[#0b1c30] mb-0.5">{i.name}</b>
                  <span className="text-xs font-bold text-[#16a34a]">{money(i.price)}</span>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button onClick={() => onQty(i.id, -1)} className="w-6 h-6 rounded bg-slate-100 border border-slate-200 text-[#0b1c30] font-bold text-sm grid place-items-center hover:bg-slate-200">−</button>
                    <span className="text-xs font-bold w-4 text-center">{i.qty}</span>
                    <button onClick={() => onQty(i.id, 1)} className="w-6 h-6 rounded bg-slate-100 border border-slate-200 text-[#0b1c30] font-bold text-sm grid place-items-center hover:bg-slate-200">+</button>
                    <button onClick={() => onRemove(i.id)} className="ml-auto text-xs font-semibold text-rose-600 hover:underline">Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="px-5 py-5 border-t border-slate-200 bg-slate-50">
          {cart.length > 0 && (
            <div className="text-sm mb-3">
              <div className="flex justify-between py-1 text-slate-500"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between py-1 text-slate-500"><span>Seller keeps (80%)</span><span className="text-[#16a34a] font-bold">{money(sellerCut)}</span></div>
              <div className="flex justify-between py-1 text-slate-500"><span>Platform fee (20%)</span><span>{money(platformCut)}</span></div>
              <div className="flex justify-between py-2 mt-1 border-t border-slate-200 text-[#0b1c30] font-extrabold text-base"><span>Total</span><span>{money(subtotal)}</span></div>
            </div>
          )}
          <button
            onClick={onCheckout}
            className="w-full py-3 rounded-full bg-[#ff7a00] text-white font-bold text-sm hover:bg-[#e66a00] transition inline-flex items-center justify-center gap-2 shadow-md shadow-orange-500/20"
          >
            <i className="fa-solid fa-bolt" /> Checkout (demo)
          </button>
          <p className="text-[0.7rem] text-slate-500 text-center mt-2.5">
            Sellers keep 80% — SmartPick takes 20% on each sale.
          </p>
        </div>
      </aside>
    </>
  );
}

/* ================= CTA ================= */
function CTABand({ onGoSignup }) {
  return (
    <section id="cta" className="py-16 bg-[#fbfaf8]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="bg-[#0b1c30] text-white rounded-3xl p-10 flex flex-wrap justify-between items-center gap-6 shadow-xl">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">
              Are you interested in becoming a SmartPick Affiliate Marketer?
            </h2>
            <p className="text-slate-300 text-sm">Start with a free account and your first course today.</p>
          </div>
          <button
            onClick={onGoSignup}
            className="px-7 py-3.5 rounded-full bg-[#ff7a00] text-white font-bold text-sm hover:bg-[#e66a00] transition shadow-lg shadow-orange-500/25 inline-flex items-center gap-2"
          >
            <i className="fa-solid fa-rocket" /> Get Started
          </button>
        </div>
      </div>
    </section>
  );
}

/* ================= FOOTER ================= */
function Footer() {
  return (
    <footer className="bg-slate-100 border-t border-slate-200 pt-12 pb-8 text-sm text-slate-500">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-7">
          <div>
            <Brand />
            <p className="text-xs leading-relaxed max-w-[260px] mt-2">
              SmartPick — a simple, trusted hub for affiliate marketing. Learn, promote, earn.
            </p>
          </div>
          <div>
            <h4 className="text-[#0b1c30] font-bold text-sm mb-3">Courses</h4>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Foundations</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Traffic</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Analytics</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Email</a>
          </div>
          <div>
            <h4 className="text-[#0b1c30] font-bold text-sm mb-3">Products</h4>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Checklists</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Templates</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Trackers</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Scripts</a>
          </div>
          <div>
            <h4 className="text-[#0b1c30] font-bold text-sm mb-3">Support</h4>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Contact</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">FAQs</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Terms</a>
            <a href="#" className="block mb-2 hover:text-[#ff7a00]">Privacy</a>
          </div>
        </div>
        <div className="border-t border-slate-200 pt-5 flex flex-wrap justify-between text-xs">
          <span>© 2025 SmartPick. All rights reserved.</span>
          <span>Built for Nigerian creators 🇳🇬</span>
        </div>
        <div className="mt-4 bg-white border border-slate-200 rounded-xl px-4 py-3 flex gap-2.5 items-start text-xs">
          <i className="fa-solid fa-circle-info text-[#ff7a00] mt-0.5" />
          <span><strong>Affiliate disclosure:</strong> SmartPick may earn a commission when you buy through our links, at no extra cost to you.</span>
        </div>
      </div>
    </footer>
  );
}

/* ================= TOAST ================= */
function Toast({ message }) {
  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#0b1c30] text-white px-5 py-3 rounded-full text-sm font-semibold shadow-2xl z-[200] transition-all duration-300 flex items-center gap-2 ${
        message ? "translate-y-0 opacity-100" : "translate-y-32 opacity-0 pointer-events-none"
      }`}
    >
      <i className="fa-solid fa-circle-check text-[#16a34a]" /> {message}
    </div>
  );
}

/* ================= APP ================= */
export default function App() {
  // "home" | "login" | "signup" | "dashboard"
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [authReady, setAuthReady] = useState(false);

  const [user, setUser] = useState(null);

  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sp_cart") || "[]"); }
    catch { return []; }
  });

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
        // After Google redirect, go straight to dashboard if they were logging in
        setView((v) => (v === "login" || v === "signup" ? "dashboard" : v));
      } else {
        setUser(null);
      }
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => { localStorage.setItem("sp_cart", JSON.stringify(cart)); }, [cart]);

  useEffect(() => {
    const locked = menuOpen || cartOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen, cartOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setCartOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const fireToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const addToCart = (id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    setCart((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) return prev.map((i) => i.id === id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { id, name: product.name, price: product.price, img: product.img, qty: 1 }];
    });
    fireToast(`Added "${product.name}" to cart`);
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev.map((i) => i.id === id ? { ...i, qty: i.qty + delta } : i).filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const checkout = () => {
    if (!cart.length) { fireToast("Your cart is empty"); return; }
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    setCart([]);
    setCartOpen(false);
    fireToast(`Demo checkout — ${money(total)} processed!`);
  };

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

  const goDashboard = () => {
    if (!user) {
      fireToast("Please log in to view your dashboard");
      setView("login");
    } else {
      setView("dashboard");
    }
  };

  /* ================= FULL-PAGE LOGIN VIEW ================= */
  if (view === "login" || view === "signup") {
    return (
      <>
        <Login
          initialMode={view}
          onSuccess={handleLoginSuccess}
          onBack={() => setView("home")}
        />
        <Toast message={toast} />
      </>
    );
  }

  /* ================= FULL-PAGE REAL DASHBOARD VIEW ================= */
  if (view === "dashboard") {
    if (!user) {
      return (
        <>
          <Login
            initialMode="login"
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

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  /* ================= HOME VIEW ================= */
  return (
    <div id="top" className="min-h-screen bg-[#fbfaf8] font-sans text-slate-800 antialiased">
      <Header
        cartCount={cartCount}
        onToggleCart={() => setCartOpen((o) => !o)}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        menuOpen={menuOpen}
        user={user}
        onGoLogin={() => setView("login")}
        onGoSignup={() => setView("signup")}
        onGoDashboard={goDashboard}
        onLogout={handleLogout}
      />
      <MobileDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        onGoLogin={() => setView("login")}
        onGoSignup={() => setView("signup")}
        onGoDashboard={goDashboard}
        onLogout={handleLogout}
      />

      <main>
        <HeroSection
          onGoSignup={() => setView("signup")}
          onGoDashboard={goDashboard}
        />
        <BentoStats />
        <Courses
          onAddToCart={addToCart}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />
        <HowItWorks onGoSignup={() => setView("signup")} />
        <Resources />
        <ProductStrip onAddToCart={addToCart} />
        <CTABand onGoSignup={() => setView("signup")} />
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onQty={changeQty}
        onRemove={removeFromCart}
        onCheckout={checkout}
      />

      <Toast message={toast} />
    </div>
  );
}
