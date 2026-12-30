import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabaseClient";

/* Your colours. For the maroon theme use "#5c0a1f" and "#b3123f" */
const DARK = "#001b44";
const ACCENT = "#ff7a00";

const INPUT =
  "w-full h-11 px-3 rounded-md border border-slate-300 bg-white text-base sm:text-sm font-normal focus:outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-500/10";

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

const TILES = [
  ["fa-book-open", "E-book", "bg-purple-50"],
  ["fa-graduation-cap", "Course", "bg-cyan-50"],
  ["fa-file-lines", "Template", "bg-amber-50"],
  ["fa-headset", "Coaching", "bg-green-50"],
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
  const card = "sp-float absolute bg-white text-[#0b1c30] rounded-md shadow-xl px-4 py-3 text-sm font-semibold";
  return (
    <aside aria-hidden="true" className="hidden lg:flex sticky top-0 h-screen flex-col items-center justify-center overflow-hidden text-white px-10" style={{ backgroundColor: DARK }}>
      <h2 className="text-3xl font-bold text-center">Sell what you know.</h2>
      <p className="text-slate-300 text-center mt-2 mb-14 max-w-sm">Courses, e-books, templates and services in one store.</p>
      <div className="relative w-full max-w-md">
        <div className="bg-white text-[#0b1c30] rounded-md p-4 shadow-2xl">
          <p className="font-extrabold mb-3">Demo Store</p>
          <div className="grid grid-cols-2 gap-3">
            {TILES.map(([icon, name, bg]) => (
              <div key={name}>
                <div className={`${bg} h-24 rounded grid place-items-center text-2xl`}>
                  <i className={`fa-solid ${icon}`} />
                </div>
                <p className="text-xs mt-1">{name}</p>
              </div>
            ))}
          </div>
        </div>
        <div className={`${card} -top-8 -left-4`}><b style={{ color: ACCENT }}>80%</b> goes to you</div>
        <div className={`${card} -top-10 -right-2`} style={{ animationDelay: "-2s" }}>No monthly fee</div>
        <div className={`${card} -bottom-6 left-1/4`} style={{ animationDelay: "-3s" }}>
          <i className="fa-solid fa-link mr-2" style={{ color: ACCENT }} />One link to share
        </div>
      </div>
    </aside>
  );
}

/* Bot protection: add VITE_TURNSTILE_SITE_KEY to .env to switch it on */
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
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    email: initialEmail,
    password: "",
    confirm: "",
    firstName: "",
    lastName: "",
    storeName: initialHandle,
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const signup = mode === "signup";
  const forgot = mode === "forgot";
  const reset = mode === "reset";
  const finishing = mode === "finish";
  const details = signup || finishing;
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const useCaptcha = Boolean(SITE_KEY) && !reset && !finishing;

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
  const ready = finishing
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
    setForm((f) => ({ ...f, password: "", confirm: "" }));
  };

  async function handleGoogle() {
    setError("");
    setLoading(true);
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
      if (details) {
        const { data: taken } = await supabase.rpc("store_name_taken", { name: slug });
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

  const eye = (
    <button type="button" onClick={() => setShow(!show)} className="absolute right-0 top-0 h-11 px-3 text-sm text-slate-800">
      {show ? "Hide" : "Show"}
    </button>
  );
  const title = signup ? "Create your SmartPick account" : forgot ? "Forgot password?" : reset ? "Set a new password" : finishing ? "Finish your store" : "Welcome back";

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white text-[#0b1c30]">
      <style>{`.sp-dot{animation:sp-blink 1s ease-in-out infinite}@keyframes sp-blink{50%{opacity:.3;translate:0 -3px}}.sp-float{animation:sp-float 5s ease-in-out infinite}@keyframes sp-float{50%{translate:0 -8px}}@media (prefers-reduced-motion:reduce){.sp-dot,.sp-float{animation:none}}`}</style>

      <main className="min-w-0">
        <Banner />
        <div className="w-full max-w-[484px] mx-auto px-5 sm:px-0 py-8 space-y-5">
          <button type="button" onClick={onBack} title={finishing ? "Log out" : "Home"} className="flex items-center gap-2 mx-auto font-extrabold text-lg">
            <img src="/favicon.png" alt="" className="w-8 h-8" />
            <span>Smart<span style={{ color: ACCENT }}>Pick</span></span>
          </button>

          {signup && (
            <div className="grid grid-cols-3 gap-4" aria-hidden="true">
              {steps.map((done, i) => (
                <span key={i} className="h-1 rounded-full bg-slate-100" style={done ? { backgroundColor: ACCENT } : undefined} />
              ))}
            </div>
          )}

          <div className="text-center">
            <h1 className="text-xl font-extrabold">{title}</h1>
            {(signup || mode === "login") && (
              <p className="text-sm text-slate-600 mt-2">
                {signup ? "Already have an account? " : "New to SmartPick? "}
                <button type="button" onClick={() => goTo(signup ? "login" : "signup")} className="font-bold" style={{ color: ACCENT }}>
                  {signup ? "Log in" : "Create one"}
                </button>
              </p>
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
            {!forgot && !finishing && (
              <Input label={reset ? "New password" : "Password"} type={show ? "text" : "password"} placeholder="********"
                autoComplete={signup || reset ? "new-password" : "current-password"} {...bind("password")}>
                {eye}
              </Input>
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
                <Input label="Confirm password" type={show ? "text" : "password"} placeholder="********" autoComplete="new-password" {...bind("confirm")}>
                  {eye}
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
            <button type="submit" disabled={loading} className={`w-full h-12 rounded-md text-white font-semibold ${ready || loading ? "" : "opacity-40"}`} style={{ backgroundColor: ACCENT }}>
              {loading ? (
                <span className="flex justify-center gap-1.5">
                  <span className="sr-only">Please wait</span>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="sp-dot w-2 h-2 rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              ) : signup ? "Create account" : forgot ? "Send reset link" : reset ? "Save password" : finishing ? "Create my store" : "Log in"}
            </button>
          </form>

          {(signup || mode === "login") && (
            <>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex-1 h-px bg-slate-200" /> OR <span className="flex-1 h-px bg-slate-200" />
              </div>
              <button type="button" onClick={handleGoogle} disabled={loading} className="w-full max-w-[360px] mx-auto h-12 rounded-md border border-slate-200 shadow-sm flex items-center justify-center gap-3 text-sm disabled:opacity-60">
                <i className="fa-brands fa-google text-[#4285f4] text-lg" /> {signup ? "Sign up" : "Log in"} with Google
              </button>
            </>
          )}

          {(forgot || reset || finishing) && (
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
