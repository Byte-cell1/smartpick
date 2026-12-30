import { useState, useEffect } from "react";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import { supabase } from "./supabaseClient";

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

/* ================= HEADER (Left-aligned nav links + Centnre right auth) ================= */
function Header({
  onToggleMenu,
  menuOpen,
  user,
  onGoLogin,
  onGoSignup,
  onGoDashboard,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-50 bg-[#c4c8ce]/95 backdrop-blur-xl border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
        {/* Brand */}
        <Brand />

        {/* Your own nav links, left-aligned (not centered) */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-[#1e293b] ml-4">
          <a href="#top" className="hover:text-black transition">
            Home
          </a>
          <a href="#fan" className="hover:text-black transition">
            Features
          </a>
          <a href="#resources" className="hover:text-black transition">
            Resources
          </a>
          <a href="#products" className="hover:text-black transition">
            Products
          </a>
          <button
            onClick={onGoDashboard}
            className="hover:text-black transition font-semibold"
          >
            Dashboard
          </button>
        </nav>

        {/* Right side auth */}
        <div className="ml-auto flex items-center gap-2.5">
          {user ? (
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

          {/* Gold hamburger on mobile */}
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
      <nav className="fixed top-16 left-0 right-0 bg-[#0a0a0a] text-white border-b border-white/10 z-50 md:hidden shadow-2xl p-4">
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

        {user ? (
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

/* ================= HERO SECTION (Sky Blue + Floating Cards) ================= */
function HeroSection({ onGoSignup, onGoLogin, onGoDashboard }) {
  const [email, setEmail] = useState("");

  const fanCards = [
    {
      title: "Affiliate Foundations",
      tag: "Course",
      stat: "4.9 ★",
      color: "from-[#0ea5e9] to-[#2563eb]",
      icon: "fa-graduation-cap",
    },
    {
      title: "Traffic Mastery",
      tag: "Course",
      stat: "12k students",
      color: "from-[#16a34a] to-[#065f46]",
      icon: "fa-chart-line",
    },
    {
      title: "Analytics & Scaling",
      tag: "Course",
      stat: "₦4.2M paid",
      color: "from-[#ff7a00] to-[#d97706]",
      icon: "fa-bullseye",
    },
    {
      title: "Email & Leads",
      tag: "Course",
      stat: "New",
      color: "from-[#7c3aed] to-[#4c1d95]",
      icon: "fa-envelope-open-text",
    },
    {
      title: "Launch Checklist",
      tag: "Template",
      stat: "PDF",
      color: "from-[#0f172a] to-[#1e293b]",
      icon: "fa-clipboard-check",
    },
  ];

  return (
    <section
      id="courses"
      className="relative overflow-hidden bg-gradient-to-b from-[#0ea5e9] via-[#38bdf8] to-[#bae6fd] text-white"
    >
      {/* Cloudy sky glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-8 left-10 w-80 h-80 rounded-full bg-white/35 blur-3xl" />
        <div className="absolute top-1/3 right-12 w-96 h-96 rounded-full bg-white/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[520px] h-64 rounded-full bg-white/45 blur-2xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 pt-14 pb-0 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.1] max-w-2xl mx-auto mb-4 drop-shadow-sm">
          Building the future with
          <br />
          AI and strategy
        </h1>
        <p className="text-white/90 text-xs sm:text-sm max-w-md mx-auto mb-7 leading-relaxed">
          SmartPick helps creators and sellers build profitable digital
          storefronts, manage courses, and scale affiliate traffic.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <button
            onClick={onGoLogin}
            className="px-5 py-2.5 rounded-full bg-[#0c4a6e]/70 hover:bg-[#0c4a6e] text-white text-xs font-bold backdrop-blur border border-white/20 transition"
          >
            Log in
          </button>
          <button
            onClick={onGoSignup}
            className="px-6 py-2.5 rounded-full bg-[#d9f99d] hover:bg-[#bef264] text-[#0b1c30] text-xs font-extrabold shadow-lg shadow-sky-900/20 transition inline-flex items-center gap-2"
          >
            Get Started{" "}
            <span className="w-5 h-5 rounded-full bg-[#0b1c30] text-white grid place-items-center text-[10px]">
              →
            </span>
          </button>
        </div>

        {/* Floating fanned cards */}
        <div className="relative max-w-5xl mx-auto h-[230px] sm:h-[280px] select-none">
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-3 sm:gap-5 px-4">
            {fanCards.map((c, idx) => {
              const offsets = [
                "translate-y-8 -rotate-6 scale-90",
                "translate-y-2 -rotate-3 scale-95",
                "translate-y-0 rotate-0 scale-100 z-20",
                "translate-y-2 rotate-3 scale-95",
                "translate-y-8 rotate-6 scale-90",
              ];
              return (
                <div
                  key={c.title}
                  className={`w-36 sm:w-44 rounded-2xl bg-white text-[#0b1c30] shadow-2xl border border-white/60 overflow-hidden flex-shrink-0 transition-transform duration-300 hover:-translate-y-2 ${offsets[idx]}`}
                >
                  <div
                    className={`h-20 sm:h-24 bg-gradient-to-br ${c.color} p-3 flex flex-col justify-between text-white`}
                  >
                    <span className="text-[10px] font-extrabold uppercase opacity-80">
                      {c.tag}
                    </span>
                    <i className={`fa-solid ${c.icon} text-2xl opacity-90`} />
                  </div>
                  <div className="p-3 text-left">
                    <div className="text-xs font-extrabold truncate">
                      {c.title}
                    </div>
                    <div className="text-[10px] font-bold text-[#16a34a] mt-1">
                      {c.stat}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 pb-6 -mt-2 flex items-center justify-center gap-1 text-amber-300 text-xs">
          ★★★★★{" "}
          <span className="text-white/90 font-semibold ml-1">
            4.9 from 2,100+ creators
          </span>
        </div>
      </div>

      {/* Trust strip */}
      <div className="bg-white border-b border-slate-200 py-4">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-around gap-6 text-slate-400 text-xs font-bold">
          {["Paystack", "Flutterwave", "Selar", "Gumroad", "Kuda", "Moniepoint"].map(
            (n) => (
              <span
                key={n}
                className="flex items-center gap-2 hover:text-slate-600 transition"
              >
                <i className="fa-solid fa-circle-check text-slate-300" /> {n}
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= BENTO STATS ================= */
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
              alt=""
              className="w-full aspect-video object-cover"
              loading="lazy"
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
                  className="w-20 h-16 rounded-lg object-cover flex-shrink-0"
                  loading="lazy"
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

/* ================= PRODUCT SHOWCASE (No Add to Cart) ================= */
function ProductStrip({ onGoSignup }) {
  const featured = [
    {
      title: "Affiliate Foundations",
      cat: "Course",
      desc: "Pick your first winning product.",
      img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80",
    },
    {
      title: "Traffic Mastery",
      cat: "Course",
      desc: "Blog, TikTok, and WhatsApp funnels.",
      img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
    },
    {
      title: "Analytics & Scaling",
      cat: "Course",
      desc: "Double down on what works.",
      img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80",
    },
    {
      title: "Profit Tracker Sheet",
      cat: "Template",
      desc: "Track profit, loss, and cash flow.",
      img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&q=80",
    },
  ];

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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((p) => (
            <div
              key={p.title}
              className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-lg transition flex flex-col"
            >
              <img
                src={p.img}
                alt={p.title}
                className="w-full aspect-[4/3] object-cover"
                loading="lazy"
              />
              <div className="p-4 flex flex-col flex-1">
                <span className="text-[10px] font-extrabold uppercase text-[#ff7a00]">
                  {p.cat}
                </span>
                <h4 className="text-sm font-extrabold text-[#0b1c30] mt-0.5 mb-1">
                  {p.title}
                </h4>
                <p className="text-xs text-slate-500 flex-1">{p.desc}</p>
                <button
                  onClick={onGoSignup}
                  className="mt-3 w-full py-2 rounded-xl border border-slate-200 text-[#0b1c30] text-xs font-bold hover:border-[#ff7a00] hover:text-[#ff7a00] transition"
                >
                  Sell this →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= CLEAN PREMIUM FOOTER + CENTNRE HANDLE CTA ================= */
function Footer({ onGoSignup }) {
  const [handle, setHandle] = useState("");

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
          onSubmit={(e) => {
            e.preventDefault();
            onGoSignup();
          }}
          className="max-w-md mx-auto flex items-center justify-center gap-2"
        >
          <div className="flex-1 bg-white rounded-xl h-12 px-4 flex items-center text-[#0b1c30]">
            <span className="text-slate-500 text-sm font-medium select-none mr-1">
              smartpick.com/
            </span>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@username"
              className="flex-1 bg-transparent text-sm font-semibold text-[#0b1c30] placeholder:text-slate-400 focus:outline-none"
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
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Affiliate Foundations
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Traffic Mastery
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Analytics & Scaling
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Email & Leads
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Company</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              About Us
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Content Guidelines
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Brand Assets
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Blog
            </a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Support</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Help & Support
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              FAQs
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Terms
            </a>
            <a href="#" className="block mb-2.5 hover:text-white transition">
              Privacy
            </a>
          </div>
        </div>

        {/* Affiliate disclosure + bottom bar */}
        <div className="border-t border-white/10">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>© 2025 SmartPick. All rights reserved.</span>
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
  // "home" | "login" | "signup" | "dashboard"
  const [view, setView] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);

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

  useEffect(() => {
    const locked = menuOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const fireToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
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

  /* ================= FULL-PAGE DASHBOARD VIEW ================= */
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

  /* ================= HOME VIEW ================= */
  return (
    <div
      id="top"
      className="min-h-screen bg-[#fbfaf8] font-sans text-slate-800 antialiased"
    >
      <Header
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
          onGoLogin={() => setView("login")}
          onGoDashboard={goDashboard}
        />
        <BentoStats />
        <HowItWorks onGoSignup={() => setView("signup")} />
        <Resources />
        <ProductStrip onGoSignup={() => setView("signup")} />
      </main>

      <Footer onGoSignup={() => setView("signup")} />

      <Toast message={toast} />
    </div>
  );
}
