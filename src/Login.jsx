// ==================== Login.jsx ====================
import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient";

const DARK = "#001b44";
const ACCENT = "#ff7a00";

const INPUT =
  "w-full h-11 px-3 rounded-md border border-slate-300 bg-white text-base sm:text-sm font-normal focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10";

const GRADIENT_BTN =
  "sp-grad-btn relative overflow-hidden rounded-full bg-white/90 backdrop-blur-md border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.10)] text-slate-800 font-semibold transition-all duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.16)] hover:scale-[1.02] active:scale-[0.98]";
const GRADIENT_BTN_GLOW =
  "sp-grad-glow pointer-events-none absolute inset-0 opacity-70";

function Input({ label, children, ...props }) {
  return (
    <label className="block text-sm text-slate-700">
      {label}
      <span className="relative block mt-1.5">
        <input {...props} required className={`${INPUT} ${children ? "pr-16" : ""}`} />
        {children}
      </span>
    </label>
  );
}

const PRODUCTS = [
  { name: "Milk and Honey by Rupi Kaur [eBook]", price: "₦4,500.00", icon: "fa-book-open", bg: "bg-purple-50" },
  { name: "Course", price: "₦30,000.00", icon: "fa-graduation-cap", bg: "bg-cyan-50" },
  { name: "Subscription", price: "₦42,000.00", icon: "fa-repeat", bg: "bg-amber-50" },
  { name: "Coaching service", price: "₦25,000.00", icon: "fa-star", bg: "bg-rose-50" },
  { name: "Good Vibes Tee", price: "₦12,000.00", icon: "fa-shirt", bg: "bg-emerald-50" },
  { name: "Event Ticket", price: "₦8,500.00", icon: "fa-ticket", bg: "bg-sky-50" },
];

const CURRENCIES = [["🇺🇸", "USD"], ["🇬🇭", "GHS"], ["🇰🇪", "KES"], ["🇬🇧", "GBP"]];

const SLIDE_VARIANTS = [
  { overlay: "sell-currencies" },
  { overlay: "create-pages" },
  { overlay: "digital-products" },
  { overlay: "stats" },
];

function Banner() {
  return (
    <div className="lg:hidden relative overflow-hidden text-white text-center px-5 py-10" style={{ backgroundColor: DARK }}>
      <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />
      <div className="absolute -left-14 bottom-0 w-32 h-32 rounded-full bg-white/10" />
      <p className="relative text-xs font-bold uppercase" style={{ color: ACCENT }}>Built for Nigerian creators</p>
      <p className="relative text-xl font-bold mt-2">Keep 80% of every sale</p>
      <p className="relative text-sm text-slate-200 mt-2 max-w-sm mx-auto">
        Turn your knowledge and skills into income with one store link.
      </p>
    </div>
  );
}

function Showcase() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((a) => (a + 1) % SLIDE_VARIANTS.length), 5000);
    return () => clearTimeout(timer);
  }, [active]);

  const card = "sp-float absolute bg-white text-[#0b1c30] rounded-lg shadow-[0_18px_45px_rgba(0,0,0,0.22)] px-4 py-3 text-sm";
  const v = SLIDE_VARIANTS[active];

  return (
    <aside
      aria-hidden="true"
      className="hidden lg:flex sticky top-0 h-screen flex-col items-center justify-center overflow-hidden text-white px-8"
      style={{
        backgroundColor: DARK,
        backgroundImage: `radial-gradient(circle at 15% 15%, ${ACCENT}22, transparent 40%), radial-gradient(circle at 85% 85%, #38bdf822, transparent 40%)`,
      }}
    >
      <p className="text-center text-sm text-white/70 mb-8 max-w-md">
        product or service anywhere in the world seamlessly.
      </p>

      <div className="relative w-full max-w-[560px]">
        <div className={`${card} -top-14 left-2 z-20`}>
          <p className="text-lg font-extrabold" style={{ color: ACCENT }}>$6,000,000</p>
          <p className="text-xs text-slate-600">paid to creators</p>
        </div>
        <div className={`${card} -top-10 right-0 z-20`}>
          <p className="text-xs text-slate-600">Only <b style={{ color: ACCENT }}>3 min</b> to</p>
          <p className="text-xs text-slate-600">setup a store</p>
        </div>

        <div className="relative z-10 bg-white text-[#0b1c30] rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.35)] p-5">
          <div className="flex items-center justify-between gap-3 mb-5">
            <span className="font-extrabold text-lg">Smart<span style={{ color: ACCENT }}>Pick</span></span>
            <div className="flex-1 h-9 rounded-full bg-slate-100 flex items-center px-3 gap-2 text-xs text-slate-400">
              <i className="fa-solid fa-magnifying-glass" />
              Search for a product
            </div>
            <div className="relative">
              <div className="h-9 px-3 rounded-full bg-slate-100 flex items-center gap-2 text-xs font-bold">
                <span>🇳🇬</span> NGN <i className="fa-solid fa-chevron-down text-[10px]" />
              </div>
              <div className="absolute right-0 mt-2 w-28 bg-white rounded-lg shadow-xl border border-slate-100 p-2 space-y-1.5 text-xs z-30">
                {CURRENCIES.map(([flag, code]) => (
                  <div key={code} className="flex items-center gap-2">
                    <span>{flag}</span> {code}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-full grid place-items-center text-white font-bold" style={{ backgroundColor: DARK }}>
              S
            </div>
            <div>
              <p className="font-extrabold">Demo Store</p>
              <p className="text-[11px] text-slate-500">You can sell anything and everything with SmartPick</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {PRODUCTS.map((p) => (
              <div key={p.name}>
                <div className={`${p.bg} h-20 rounded-xl grid place-items-center text-2xl text-slate-700`}>
                  <i className={`fa-solid ${p.icon}`} />
                </div>
                <p className="text-[11px] font-medium mt-1.5 leading-tight line-clamp-2">{p.name}</p>
                <p className="text-[11px] font-extrabold mt-0.5">{p.price}</p>
              </div>
            ))}
          </div>
        </div>

        {v.overlay === "sell-currencies" && (
          <div className={`${card} -bottom-12 left-0 z-20 max-w-[190px]`}>
            <p className="text-xs font-bold mb-2">Sell in 11 currencies</p>
            <div className="grid grid-cols-4 gap-1 text-base">
              {["🇳🇬","🇬🇭","🇰🇪","🇺🇸","🇬🇧","🇿🇦","🇪🇬","🇹🇿"].map((f, i) => <span key={i}>{f}</span>)}
            </div>
          </div>
        )}
        {v.overlay === "create-pages" && (
          <div className={`${card} top-1/2 -right-4 z-20 max-w-[190px]`}>
            <p className="text-xs font-bold">
              <i className="fa-solid fa-pen mr-2" style={{ color: ACCENT }} />
              Create beautiful sales &amp; landing pages
            </p>
          </div>
        )}
        {v.overlay === "digital-products" && (
          <div className={`${card} -bottom-10 right-16 z-20 max-w-[170px]`}>
            <p className="text-xs font-bold">Sell and buy all kind of digital product</p>
          </div>
        )}
        {v.overlay === "stats" && (
          <div className={`${card} -bottom-10 left-1/4 z-20`}>
            <p className="text-xs font-bold"><b style={{ color: ACCENT }}>80%</b> goes to you</p>
            <p className="text-[11px] text-slate-500 mt-0.5">No monthly fee</p>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-8">
        {SLIDE_VARIANTS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 rounded-full transition-all ${i === active ? "w-8 bg-white" : "w-2 bg-white/30"}`}
          />
        ))}
      </div>
    </aside>
  );
}

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

function Captcha({ onToken }) {
  const box = useRef(null);
  useEffect(() => {
    let id;
    const draw = () => {
      if (id === undefined && window.turnstile && box.current) {
        id = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          callback: onToken,
          "expired-callback": () => onToken(""),
        });
      }
    };
    if (!document.getElementById("cf-turnstile")) {
      const script = document.createElement("script");
      script.id = "cf-turnstile";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      document.head.appendChild(script);
    }
    const timer = setInterval(draw, 200);
    return () => {
      clearInterval(timer);
      if (id !== undefined) window.turnstile.remove(id);
    };
  }, [onToken]);
  return <div ref={box} className="flex justify-center min-h-[65px]" />;
}

export default function Login({
  initialMode = "login",
  initialEmail = "",
  initialHandle = "",
  onSuccess,
  onBack,
}) {
  const [mode, setMode] = useState(initialMode);

  // ✅ FIX: keep `mode` in sync when the router changes `initialMode`.
  // useState only reads its initial value on first mount; without this,
  // a late-arriving auth session (or a /login → /reset navigation) leaves
  // the form stuck in the previous mode.
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    email: initialEmail,
    password: "",
    confirm: "",
    firstName: "",
    lastName: "",
    storeName: initialHandle,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const signup = mode === "signup";
  const forgot = mode === "forgot";
  const reset = mode === "reset";
  const finishing = mode === "finish";
  const otp = mode === "otp";
  const details = signup || finishing;
  const [token, setToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const useCaptcha = Boolean(SITE_KEY) && !reset && !finishing && !otp;

  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const slug = form.storeName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const rules = [
    ["Must contain 8 characters", form.password.length >= 8],
    ["Must contain a letter", /[a-z]/i.test(form.password)],
    ["Must contain a number", /\d/.test(form.password)],
  ];
  const strong = rules.every(([, ok]) => ok);
  const passwordOk = signup || reset ? strong : form.password.length >= 6;
  const matches = form.password === form.confirm;
  const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
  const detailsOk = Boolean(form.firstName.trim() && form.lastName.trim() && slug.length >= 3 && slug.length <= 30);
  const ready = otp
    ? emailOk && otpCode.length === 6
    : finishing
      ? detailsOk && agreed
      : forgot
        ? emailOk
        : reset
          ? passwordOk && matches
          : emailOk && passwordOk && (!signup || (detailsOk && matches && agreed));
  const steps = [detailsOk, emailOk && passwordOk && matches, ready];

  useEffect(() => {
    if (!finishing) return;
    supabase.auth.getUser().then(({ data }) => {
      const name = data.user?.user_metadata?.full_name;
      if (!name) return;
      const [first, ...rest] = name.split(" ");
      setForm((f) => ({ ...f, firstName: f.firstName || first, lastName: f.lastName || rest.join(" ") }));
    });
  }, [finishing]);

  const finish = (u) =>
    onSuccess?.({
      id: u.id,
      name: u.user_metadata?.full_name || u.email?.split("@")[0],
      email: u.email,
      storeName: u.user_metadata?.store_name,
      role: u.user_metadata?.role || "seller",
    });

  const goTo = (nextMode) => {
    setMode(nextMode);
    setCanResend(false);
    setError("");
    setInfo("");
    setOtpCode("");
    setOtpSent(false);
    setForm((f) => ({ ...f, password: "", confirm: "" }));
    setShowPassword(false);
    setShowConfirm(false);
  };

  async function handleGoogle() {
    setError("");
    setLoading(true);
    // NOTE: after Google returns, onAuthStateChange fires with a user that
    // has no store_name. App.jsx's needsStoreSetup guard then routes to
    // /login?mode=finish, and the mode-sync effect above puts this form
    // into "finish" mode. Without that effect, the guard silently fails.
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  function newCaptcha() {
    setToken("");
    setAttempt((a) => a + 1);
  }

  function problem() {
    if (otp) {
      if (!emailOk) return "Please enter a valid email address.";
      if (!otpSent) return "Please request a code first.";
      if (otpCode.length !== 6) return "Enter the 6-digit code.";
      return "";
    }
    if (!reset && !finishing && !emailOk) return "Please enter a valid email address.";
    if (!forgot && !finishing && !passwordOk) return signup || reset ? "Your password doesn’t meet all the rules yet." : "Password must be at least 6 characters.";
    if (details) {
      if (!form.firstName.trim() || !form.lastName.trim()) return "Please enter your first and last name.";
      if (slug.length < 3 || slug.length > 30) return "Store name must be 3 to 30 letters, numbers or hyphens.";
    }
    if (details && !agreed) return "Please accept the Terms and Privacy Policy.";
    if ((signup || reset) && !matches) return "Passwords do not match.";
    if (useCaptcha && !token) return "Please complete the security check.";
    return "";
  }

  async function sendOtp() {
    setError("");
    setInfo("");
    if (!emailOk) return setError("Please enter a valid email address.");
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithOtp({
        email: form.email.trim().toLowerCase(),
        options: { shouldCreateUser: false },
      });
      if (err) throw err;
      setOtpSent(true);
      setInfo("A 6-digit code has been sent to your email. Check your inbox and spam.");
    } catch (err) {
      setError(err.message || "Could not send code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    const issue = problem();
    if (issue) return setError(issue);

    const email = form.email.trim().toLowerCase();
    const captchaToken = token || undefined;
    const profile = { full_name: fullName, store_name: slug, terms_accepted_at: new Date().toISOString() };
    setLoading(true);
    try {
      if (otp) {
        const { data, error: err } = await supabase.auth.verifyOtp({
          email,
          token: otpCode,
          type: "email",
        });
        if (err) throw err;
        finish(data.user);
        return;
      }
      if (details) {
        // ✅ FIX: fail closed if the RPC itself errors. Previously a
        // permission error returned data=null and the "taken" check
        // silently passed, letting duplicate handles through.
        const { data: taken, error: rpcErr } = await supabase.rpc("store_name_taken", { name: slug });
        if (rpcErr) throw rpcErr;
        if (taken) throw new Error("That store name is taken. Try another.");
      }
      if (forgot) {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/?reset=1`,
          captchaToken,
        });
        if (err) throw err;
        setInfo("If that email has an account, a reset link is on its way. Check your inbox and spam.");
      } else if (reset || finishing) {
        const { data, error: err } = await supabase.auth.updateUser(
          reset ? { password: form.password } : { data: { ...profile, role: "seller" } }
        );
        if (err) throw err;
        // The router now owns the URL; this replaceState is a harmless
        // no-op on /reset but kept for safety if Login is ever mounted
        // outside the router.
        if (reset) window.history.replaceState({}, "", window.location.pathname);
        finish(data.user);
      } else {
        const credentials = { email, password: form.password };
        const { data, error: err } = signup
          ? await supabase.auth.signUp({
              ...credentials,
              options: { data: { ...profile, role: "seller" }, captchaToken },
            })
          : await supabase.auth.signInWithPassword({ ...credentials, options: { captchaToken } });
        if (err) throw err;
        if (data.session) {
          finish(data.user);
        } else {
          goTo("login");
          setInfo("Account created! Check your email to confirm, then log in.");
          setCanResend(true);
        }
      }
    } catch (err) {
      const msg = err.message || "Something went wrong. Please try again.";
      if (/not confirmed/i.test(msg)) setCanResend(true);
      setError(/invalid login/i.test(msg) ? "Incorrect email or password." : msg);
    } finally {
      setLoading(false);
      newCaptcha();
    }
  }

  async function resend() {
    setError("");
    setInfo("");
    if (!emailOk) return setError("Enter your email first.");
    if (useCaptcha && !token) return setError("Please complete the security check.");
    const { error: err } = await supabase.auth.resend({
      type: "signup",
      email: form.email.trim().toLowerCase(),
      options: { captchaToken: token || undefined },
    });
    if (err) setError(err.message);
    else setInfo("Confirmation email sent again. Check your inbox and spam.");
    newCaptcha();
  }

  const eye = (shown, toggle) => (
    <button type="button" onClick={toggle} className="absolute right-0 top-0 h-11 px-3 text-sm text-slate-800">
      {shown ? "Hide" : "Show"}
    </button>
  );
  const title = otp
    ? "Log in with a code"
    : signup
      ? "Create your SmartPick account"
      : forgot
        ? "Forgot password?"
        : reset
          ? "Set a new password"
          : finishing
            ? "Finish your store"
            : "Welcome back";

  const btnLabel = loading ? (
    <span className="flex justify-center gap-1.5">
      <span className="sr-only">Please wait</span>
      {[0, 1, 2].map((i) => (
        <span key={i} className="sp-dot w-2 h-2 rounded-full bg-slate-700" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  ) : otp
    ? otpSent
      ? "Verify code"
      : "Send code"
    : signup
      ? "Create account"
      : forgot
        ? "Send reset link"
        : reset
          ? "Save password"
          : finishing
            ? "Create my store"
            : "Log in";

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 text-[#0b1c30]">
      <style>{`
        .sp-dot{animation:sp-blink 1s ease-in-out infinite}
        @keyframes sp-blink{50%{opacity:.3;translate:0 -3px}}
        .sp-float{animation:sp-float 5s ease-in-out infinite}
        @keyframes sp-float{50%{translate:0 -8px}}
        .sp-grad-btn{isolation:isolate}
        .sp-grad-glow{
          background:linear-gradient(115deg,#ffb35c 0%,#ff7a00 45%,#ffb35c 100%);
          background-size:220% 220%;
          animation:sp-flow 6s linear infinite;
          filter:blur(6px);
        }
        @keyframes sp-flow{0%{background-position:0% 50%}100%{background-position:220% 50%}}
        @media (prefers-reduced-motion:reduce){.sp-dot,.sp-float,.sp-grad-glow{animation:none}}
      `}</style>

      <main className="min-w-0 relative">
        <Banner />
        <div className="relative w-full max-w-[484px] mx-auto px-5 sm:px-0 py-8 space-y-5">
          <button type="button" onClick={onBack} title={finishing ? "Log out" : "Home"} className="flex items-center gap-2 mx-auto font-extrabold text-lg">
            <img src="/favicon.png" alt="" className="w-8 h-8" />
            <span>Smart<span style={{ color: ACCENT }}>Pick</span></span>
          </button>

          {signup && (
            <div className="grid grid-cols-3 gap-4" aria-hidden="true">
              {steps.map((done, i) => (
                <span key={i} className="h-1 rounded-full bg-slate-200" style={done ? { backgroundColor: ACCENT } : undefined} />
              ))}
            </div>
          )}

          <div className="text-center">
            <h1 className="text-xl font-extrabold">{title}</h1>
            {(signup || mode === "login" || otp) && (
              <p className="text-sm text-slate-600 mt-2">
                {signup ? "Already have an account? " : otp ? "Prefer a password? " : "New to SmartPick? "}
                <button
                  type="button"
                  onClick={() => goTo(signup ? "login" : otp ? "login" : "signup")}
                  className="font-bold"
                  style={{ color: ACCENT }}
                >
                  {signup ? "Log in" : otp ? "Use password" : "Create one"}
                </button>
              </p>
            )}
            {mode === "login" && (
              <button
                type="button"
                onClick={() => goTo("otp")}
                className="text-sm font-semibold mt-1"
                style={{ color: ACCENT }}
              >
                Log in with a 6-digit code
              </button>
            )}
          </div>

          {error && <p role="alert" className="rounded-md bg-rose-50 text-rose-700 text-sm p-3">{error}</p>}
          {info && <p role="status" className="rounded-md bg-green-50 text-green-800 text-sm p-3">{info}</p>}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {details && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="First Name" autoComplete="given-name" placeholder="John" {...bind("firstName")} />
                  <Input label="Last Name" autoComplete="family-name" placeholder="Doe" {...bind("lastName")} />
                </div>
                <Input label="Store Name" placeholder="john-digitals" {...bind("storeName")} />
                {slug && <p className="text-xs font-bold" style={{ color: ACCENT }}>smartpick.ng/@{slug}</p>}
              </>
            )}
            {!reset && !finishing && (
              <Input label="Email Address" type="email" autoComplete="email" placeholder="janedoe@email.com" {...bind("email")} />
            )}
            {!forgot && !finishing && !otp && (
              <Input label={reset ? "New password" : "Password"} type={showPassword ? "text" : "password"} placeholder="********"
                autoComplete={signup || reset ? "new-password" : "current-password"} {...bind("password")}>
                {eye(showPassword, () => setShowPassword(!showPassword))}
              </Input>
            )}
            {otp && otpSent && (
              <Input
                label="6-digit code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            )}
            {mode === "login" && (
              <button type="button" onClick={() => goTo("forgot")} className="block ml-auto text-sm text-blue-700">
                Forgot password?
              </button>
            )}
            {(signup || reset) && (
              <>
                <ul className="space-y-1">
                  {rules.map(([text, ok]) => (
                    <li key={text} className={`text-sm ${ok ? "text-green-700" : "text-slate-600"}`}>
                      <i className={`${ok ? "fa-solid text-green-600" : "fa-regular text-rose-500"} fa-circle-check mr-2`} />
                      {text}
                    </li>
                  ))}
                </ul>
                <Input label="Confirm password" type={showConfirm ? "text" : "password"} placeholder="********" autoComplete="new-password" {...bind("confirm")}>
                  {eye(showConfirm, () => setShowConfirm(!showConfirm))}
                </Input>
              </>
            )}
            {useCaptcha && <Captcha key={attempt} onToken={setToken} />}
            {details && (
              <label className="flex items-start gap-3 text-sm text-slate-600">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 w-4 h-4 flex-shrink-0" />
                <span>
                  I agree to SmartPick’s{" "}
                  <a href="/privacy.html" target="_blank" rel="noreferrer" className="underline font-semibold">privacy policy</a> and{" "}
                  <a href="/terms.html" target="_blank" rel="noreferrer" className="underline font-semibold">terms & conditions</a>.
                </span>
              </label>
            )}
            {canResend && (
              <button type="button" onClick={resend} className="text-sm font-semibold underline" style={{ color: ACCENT }}>
                Resend confirmation email
              </button>
            )}
            {otp && !otpSent ? (
              <button
                type="button"
                onClick={sendOtp}
                disabled={loading || !emailOk}
                className={`${GRADIENT_BTN} w-full h-12 ${emailOk ? "" : "opacity-50"}`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10 flex items-center justify-center">
                  {loading ? btnLabel : "Send code"}
                </span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className={`${GRADIENT_BTN} w-full h-12 ${ready || loading ? "" : "opacity-50"}`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10 flex items-center justify-center">{btnLabel}</span>
              </button>
            )}
          </form>

          {(signup || mode === "login") && (
            <>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex-1 h-px bg-slate-200" /> OR <span className="flex-1 h-px bg-slate-200" />
              </div>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className={`${GRADIENT_BTN} w-full max-w-[360px] mx-auto h-12 flex items-center justify-center gap-3 text-sm disabled:opacity-60`}
              >
                <span className={GRADIENT_BTN_GLOW} />
                <span className="relative z-10 flex items-center gap-3">
                  <i className="fa-brands fa-google text-[#4285f4] text-lg" /> {signup ? "Sign up" : "Log in"} with Google
                </span>
              </button>
            </>
          )}

          {(forgot || reset || finishing || otp) && (
            <button type="button" onClick={finishing ? onBack : () => goTo("login")} className="block mx-auto text-sm font-semibold" style={{ color: ACCENT }}>
              {finishing ? "Log out" : "Back to log in"}
            </button>
          )}
        </div>
      </main>

      <Showcase />
    </div>
  );
}
