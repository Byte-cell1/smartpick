import { useState, useEffect, useMemo } from "react";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import { supabase } from "./supabaseClient";

/* ================= DEMO DATA FOR HOMEPAGE ================= */
const PRODUCTS = [
  { id: 1, name: "Affiliate Foundations", cat: "course", desc: "Pick your first winning product.", price: 7500, tag: "Beginner", img: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80" },
  { id: 2, name: "Traffic Mastery", cat: "course", desc: "Blog, TikTok, and WhatsApp funnels.", price: 9000, tag: "Intermediate", img: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80" },
  { id: 3, name: "Analytics & Scaling", cat: "course", desc: "Double down on what works.", price: 12000, tag: "Advanced", img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80" },
  { id: 4, name: "Email & Leads", cat: "course", desc: "Build a list that buys repeatedly.", price: 6500, tag: "Beginner", img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80" },
  { id: 5, name: "Affiliate Launch Checklist", cat: "template", desc: "Step-by-step launch checklist.", price: 3500, tag: "Template", img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&q=80" },
  { id: 6, name: "Content Calendar Template", cat: "template", desc: "30-day content planner.", price: 4200, tag: "Template", img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=500&q=80" },
  { id: 7, name: "WhatsApp Sales Scripts", cat: "ebook", desc: "Copy-paste DM scripts that convert.", price: 2800, tag: "E-book", img: "https://images.unsplash.com/photo-1556742111-a301076d9d18?w=500&q=80" },
  { id: 8, name: "Profit Tracker Sheet", cat: "template", desc: "Track profit, loss, and cash flow.", price: 3900, tag: "Template", img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&q=80" },
];

const CHIPS = [
  { key: "all", label: "All", icon: "fa-layer-group" },
  { key: "course", label: "Courses", icon: "fa-graduation-cap" },
  { key: "ebook", label: "E-books", icon: "fa-book-open" },
  { key: "template", label: "Templates", icon: "fa-file-lines" },
  { key: "service", label: "Services", icon: "fa-handshake" },
];

const money = (n) => "₦" + Number(n || 0).toLocaleString();

/* ================= BRAND ================= */
function Brand({ dark = false }) {
  return (
    <a
      href="#top"
      className={`flex items-center gap-2.5 font-extrabold text-lg tracking-tight flex-shrink-0 ${
        dark ? "text-white" : "text-[#0b1c30]"
      }`}
    >
      <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#ff7a00] text-white grid place-items-center text-sm shadow-sm">
        <i className="fa-solid fa-bolt" />
      </span>
      <span className="text-xl font-black tracking-tight">
        {dark ? (
          <>
            <span className="text-[#4ade80]">Smart</span>
            <span className="text-white">Pick</span>
          </>
        ) : (
          <>
            <span className="text-[#0b1c30]">Smart</span>
            <span className="text-[#ff7a00]">Pick</span>
          </>
        )}
      </span>
    </a>
  );
}

/* ================= CUSTOM HAMBURGER (matches your gold icon) ================= */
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

/* ================= CENTNRE-STYLE HEADER + FROSTED NAV BAND ================= */
function Header({
  cartCount,
  onToggleCart,
  onToggleMenu,
  menuOpen,
  user,
  onGoLogin,
  onGoSignup,
  onGoDashboard,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-50">
      {/* Main Centnre-style frosted header bar */}
      <div className="bg-[#b8bcc2]/90 backdrop-blur-xl border-b border-black/10 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <Brand dark={false} />

          {/* Center: Centnre-like nav links */}
          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#1e293b]">
            <a href="#courses" className="hover:text-black transition">
              Creators
            </a>
            <a href="#fan" className="hover:text-black transition">
              Features
            </a>
            <a href="#resources" className="hover:text-black transition">
              Content Guidelines
            </a>
            <a href="#products" className="hover:text-black transition">
              Resources
            </a>
          </nav>

          {/* Right: Cart + Auth + Hamburger */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onToggleCart}
              aria-label="Cart"
              className="relative h-9 px-3.5 rounded-full border border-slate-700/40 text-[#0b1c30] hover:border-black transition flex items-center gap-2 text-xs font-bold bg-white/30"
            >
              <i className="fa-solid fa-bag-shopping text-xs" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff7a00] text-white text-[0.65rem] font-extrabold grid place-items-center">
                  {cartCount}
                </span>
              )}
            </button>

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
                {/* Centnre pill Log in */}
                <button
                  onClick={onGoLogin}
                  className="hidden sm:inline-flex h-9 px-5 rounded-full border-2 border-slate-700/50 text-[#0b1c30] hover:border-black text-xs font-bold transition items-center"
                >
                  Log in
                </button>

                {/* Centnre rainbow-border Sign up button */}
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

            {/* Gold Hamburger for mobile */}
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
      </div>
    </header>
  );
}

/* ================= MOBILE DRAWER ================= */
function MobileDrawer({ open, onClose, user, onGoLogin, onGoSignup, onGoDashboard, onLogout }) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 top-16 bg-black/50 z-40 md:hidden" onClick={onClose} />
      <nav className="fixed top-16 left-0 right-0 bg-[#0a0a0a] text-white border-b border-white/10 z-50 md:hidden shadow-2xl p-4">
        <a href="#courses" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]">
          <i className="fa-solid fa-house w-4 text-[#4ade80]" /> Creators
        </a>
        <a href="#fan" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]">
          <i className="fa-solid fa-chart-pie w-4 text-[#4ade80]" /> Features
        </a>
        <a href="#resources" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]">
          <i className="fa-solid fa-book-open w-4 text-[#4ade80]" /> Content Guidelines
        </a>
        <a href="#products" onClick={onClose} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-[#4ade80]">
          <i className="fa-solid fa-box w-4 text-[#4ade80]" /> Resources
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

/* ================= SKY-BLUE HERO WITH FLOATING CARDS (Screenshot 2) ================= */
function HeroSection({ onGoSignup, onGoLogin }) {
  const [email, setEmail] = useState("");
  const fanCards = PRODUCTS.slice(0, 5);

  return (
    <section id="courses" className="relative overflow-hidden bg-gradient-to-b from-[#0ea5e9] via-[#38bdf8] to-[#bae6fd] text-white">
      {/* Cloudy sky glow overlays */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-white/30 blur-3xl" />
        <div className="absolute top-1/3 right-12 w-96 h-96 rounded-full bg-white/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-64 rounded-full bg-white/40 blur-2xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 pt-14 pb-0 text-center">
        {/* Headline */}
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.1] max-w-2xl mx-auto mb-4 drop-shadow-sm">
          Building the future with
          <br />
          AI and strategy
        </h1>
        <p className="text-white/90 text-xs sm:text-sm max-w-md mx-auto mb-7 leading-relaxed">
          SmartPick helps creators and sellers build profitable digital storefronts, manage courses, and scale affiliate traffic.
        </p>

        {/* CTA pills like screenshot */}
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
            Get Started <span className="w-5 h-5 rounded-full bg-[#0b1c30] text-white grid place-items-center text-[10px]">→</span>
          </button>
        </div>

        {/* Floating fanned cards in the clouds */}
        <div className="relative max-w-5xl mx-auto h-[230px] sm:h-[280px] select-none">
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-3 sm:gap-5 px-4">
            {fanCards.map((p, idx) => {
              const offsets = [
                "translate-y-8 -rotate-6 scale-90",
                "translate-y-2 -rotate-3 scale-95",
                "translate-y-0 rotate-0 scale-100 z-20",
                "translate-y-2 rotate-3 scale-95",
                "translate-y-8 rotate-6 scale-90",
              ];
              return (
                <div
                  key={p.id}
                  className={`w-36 sm:w-44 rounded-2xl bg-white text-[#0b1c30] shadow-2xl border border-white/60 overflow-hidden flex-shrink-0 transition-transform duration-300 hover:-translate-y-2 ${offsets[idx]}`}
                >
                  <div className="h-24 sm:h-28 overflow-hidden bg-slate-100">
                    <img src={p.img} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <div className="p-3 text-left">
                    <div className="text-[10px] font-extrabold uppercase text-[#0ea5e9]">
                      {p.cat}
                    </div>
                    <div className="text-xs font-extrabold truncate">
                      {p.name}
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[11px] font-black text-[#16a34a]">
                        {money(p.price)}
                      </span>
                      <span className="w-5 h-5 rounded-full bg-[#0b1c30] text-white grid place-items-center text-[9px]">
                        +
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stars underneath */}
        <div className="relative z-10 pb-6 -mt-2 flex items-center justify-center gap-1 text-amber-300 text-xs">
          ★★★★★{" "}
          <span className="text-white/90 font-semibold ml-1">
            4.9 from 2,100+ creators
          </span>
        </div>
      </div>

      {/* White trust logo strip directly below cloud hero */}
      <div className="bg-white border-b border-slate-200 py-4">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-around gap-6 text-slate-400 text-xs font-bold">
          {["Paystack", "Flutterwave", "Selar", "Gumroad", "Kuda", "Moniepoint"].map((n) => (
            <span key={n} className="flex items-center gap-2 hover:text-slate-600 transition">
              <i className="fa-solid fa-circle-check text-slate-300" /> {n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= DARK SECTION: "OUR COURSES" (Replaces white "Learn the skills that actually pay") ================= */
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
    <section id="courses-dark" className="py-16 bg-[#0d1524] text-white border-y border-white/10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl mb-8">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#ff7a00]">
            OUR COURSES
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-1 mb-2">
            Learn the skills that actually pay
          </h2>
          <p className="text-slate-400 text-sm">
            Short, practical courses built for beginners and side-hustlers on SmartPick.
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-8">
          <div className="relative max-w-md">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, e-books, templates..."
              className="w-full pl-11 pr-4 py-3 rounded-full border border-white/15 text-sm bg-white/[0.06] text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/15 transition"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CHIPS.map((c) => (
              <button
                key={c.key}
                onClick={() => setActiveCategory(c.key)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition inline-flex items-center gap-2 ${
                  activeCategory === c.key
                    ? "bg-[#ff7a00] text-white border-[#ff7a00]"
                    : "bg-white/[0.04] text-slate-300 border-white/10 hover:border-[#ff7a00] hover:text-white"
                }`}
              >
                <i className={`fa-solid ${c.icon}`} /> {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-400 text-sm">
              <i className="fa-solid fa-box-open text-3xl mb-3 block text-slate-600" />
              No products match your search.
            </div>
          ) : (
            filtered.map((p) => (
              <article
                key={p.id}
                className="bg-[#131f35] border border-white/10 rounded-2xl p-4 hover:-translate-y-1 hover:border-[#ff7a00]/50 hover:shadow-xl transition flex flex-col"
              >
                <div className="rounded-xl overflow-hidden mb-3 aspect-[4/3] bg-slate-900">
                  <img src={p.img} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <h3 className="font-bold text-white text-sm mb-1">{p.name}</h3>
                <p className="text-xs text-slate-400 mb-3 flex-1">{p.desc}</p>
                <div className="flex justify-between items-center text-xs font-semibold mb-3">
                  <span className="text-[#4ade80] font-extrabold text-sm">{money(p.price)}</span>
                  <span className="bg-white/10 text-slate-300 px-2 py-1 rounded-md">{p.tag}</span>
                </div>
                <button
                  onClick={() => onAddToCart(p.id)}
                  className="w-full py-2.5 rounded-xl bg-[#0b1c30] border border-white/10 text-white text-xs font-bold hover:bg-[#ff7a00] transition inline-flex items-center justify-center gap-2"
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

/* ================= PEAK UI DESIGN: 3 STEPS TO SIGN IN ================= */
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
            No coding, no inventory, no monthly fees. Launch your digital store in minutes.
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
                  Start now <i className="fa-solid fa-arrow-right text-[10px]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= RESOURCES (Light) ================= */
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
              { title: "Best AI tools for affiliate marketers in 2025", img: "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=300&q=80" },
              { title: "What is a winning offer? A simple framework", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=300&q=80" },
              { title: "Which traffic source should you pick first?", img: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=300&q=80" },
            ].map((b) => (
              <a key={b.title} href="#" className="flex gap-3 bg-white border border-slate-100 rounded-xl p-3 items-center hover:border-orange-200 hover:shadow-md transition">
                <img src={b.img} alt="" className="w-20 h16 rounded-lg object-cover flex-shrink-0" loading="lazy" />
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
          <a href="#courses-dark" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#ff7a00] text-white font-bold text-xs hover:bg-[#e66a00] shadow-md shadow-orange-500/20 transition">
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
      {open && <div className="fixed inset-0 bg-black/60 z-[90]" onClick={onClose} />}
      <aside
        className={`fixed top-0 right-0 bottom-0 w-[400px] max-w-full bg-[#0b1528] text-white z-[95] shadow-2xl flex flex-col transition-transform duration-300 border-l border-white/10 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex justify-between items-center">
          <h3 className="text-base font-extrabold flex items-center gap-2">
            <i className="fa-solid fa-bag-shopping text-[#ff7a00]" /> Your Cart
          </h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/5 text-slate-400 grid place-items-center hover:bg-white/10 hover:text-white transition">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">
              <i className="fa-solid fa-bag-shopping text-3xl mb-3 block text-slate-600" />
              Your cart is empty.
              <br />
              Add something you like!
            </div>
          ) : (
            cart.map((i) => (
              <div key={i.id} className="flex gap-3 py-3 border-b border-dashed border-white/10 last:border-b-0">
                <img src={i.img} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <b className="block text-sm font-bold mb-0.5">{i.name}</b>
                  <span className="text-xs font-bold text-[#4ade80]">{money(i.price)}</span>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button onClick={() => onQty(i.id, -1)} className="w-6 h-6 rounded bg-white/10 border border-white/15 font-bold text-sm grid place-items-center hover:bg-white/20">−</button>
                    <span className="text-xs font-bold w-4 text-center">{i.qty}</span>
                    <button onClick={() => onQty(i.id, 1)} className="w-6 h-6 rounded bg-white/10 border border-white/15 font-bold text-sm grid place-items-center hover:bg-white/20">+</button>
                    <button onClick={() => onRemove(i.id)} className="ml-auto text-xs font-semibold text-rose-400 hover:underline">Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="px-5 py-5 border-t border-white/10 bg-[#07101c]">
          {cart.length > 0 && (
            <div className="text-sm mb-3">
              <div className="flex justify-between py-1 text-slate-400"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between py-1 text-slate-400"><span>Seller keeps (80%)</span><span className="text-[#4ade80] font-bold">{money(sellerCut)}</span></div>
              <div className="flex justify-between py-1 text-slate-400"><span>Platform fee (20%)</span><span>{money(platformCut)}</span></div>
              <div className="flex justify-between py-2 mt-1 border-t border-white/10 font-extrabold text-base"><span>Total</span><span>{money(subtotal)}</span></div>
            </div>
          )}
          <button
            onClick={onCheckout}
            className="w-full py-3 rounded-full bg-[#ff7a00] text-white font-bold text-sm hover:bg-[#e66a00] transition inline-flex items-center justify-center gap-2 shadow-md shadow-orange-500/20"
          >
            <i className="fa-solid fa-bolt" /> Checkout (demo)
          </button>
          <p className="text-[0.7rem] text-slate-400 text-center mt-2.5">
            Demo cart — Sellers keep 80% on each sale.
          </p>
        </div>
      </aside>
    </>
  );
}

/* ================= CENTNRE-STYLE DARK FOOTER + CREATOR HANDLE CTA (Screenshot 5) ================= */
function Footer({ onGoSignup }) {
  const [handle, setHandle] = useState("");

  return (
    <footer className="bg-[#0a0a0a] text-slate-400 border-t border-white/10">
      {/* Top CTA block: "Your creative career on the internet starts here." */}
      <div className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12] mb-8">
          Your creative career on the
          <br />
          internet starts here.
        </h2>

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

          {/* Rainbow glowing arrow button like Centnre */}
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

      {/* 5-column Centnre footer links */}
      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Policy</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">Terms</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Privacy</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Cookies</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Guidelines</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">DMCA</a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Resources</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">Help</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">FAQ</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Content Guidelines</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Links & Resources</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Brand Assets</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Why SmartPick?</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Blog</a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Contact</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">Help & Support</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Report Abuse</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">DMCA Takedown</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Get your page verified</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Privacy Policy</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Press</a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Pricing</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">Free</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Earnings fee</a>
          </div>

          <div>
            <h4 className="text-white font-extrabold text-sm mb-4">Find Us</h4>
            <a href="#" className="block mb-2.5 hover:text-white transition">Twitter</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Instagram</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Discord</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">SmartPick</a>
            <a href="#" className="block mb-2.5 hover:text-white transition">Trustpilot</a>
          </div>
        </div>

        <div className="border-t border-white/10 py-5 px-6 text-center text-[11px] text-slate-500 flex flex-wrap justify-between max-w-6xl mx-auto gap-2">
          <span>© 2025 SmartPick. All rights reserved.</span>
          <span>Built for Nigerian creators 🇳🇬</span>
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
        message ? "translate-y-0 opacity-100" : "translate-y-32 opacity-0 pointer-events-none"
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
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sp_cart") || "[]");
    } catch {
      return [];
    }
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
    localStorage.setItem("sp_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const locked = menuOpen || cartOpen;
    document.body.style.overflow = locked ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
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
      if (found) return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id, name: product.name, price: product.price, img: product.img, qty: 1 }];
    });
    fireToast(`Added "${product.name}" to cart`);
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const checkout = () => {
    if (!cart.length) {
      fireToast("Your cart is empty");
      return;
    }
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
        <Dashboard user={user} onBack={() => setView("home")} onLogout={handleLogout} />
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
        {/* 1. Sky-blue cloud hero with floating cards */}
        <HeroSection
          onGoSignup={() => setView("signup")}
          onGoLogin={() => setView("login")}
        />

        {/* 2. Slight-dark "Our Courses" section replacing white "Learn the skills that actually pay" */}
        <Courses
          onAddToCart={addToCart}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />

        {/* 3. Peak UI 3-step onboarding / sign-in section */}
        <HowItWorks onGoSignup={() => setView("signup")} />

        {/* 4. Resources */}
        <Resources />

        {/* 5. Product strip */}
        <ProductStrip onAddToCart={addToCart} />

        {/* 6. Centnre-style dark CTA + 5-column Footer */}
        <Footer onGoSignup={() => setView("signup")} />
      </main>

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
