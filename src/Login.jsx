import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function Login({ initialMode = "login", onSuccess, onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const slug = storeName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setInfo("");
    setPassword("");
    setConfirmPassword("");
  };

  /* ================= GOOGLE OAUTH ================= */
  const handleGoogleLogin = async () => {
    setError("");
    setInfo("");
    setGoogleLoading(true);

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (oauthError) {
      setError(oauthError.message);
      setGoogleLoading(false);
    }
    // If no error: browser redirects to Google, then back to your app.
    // Supabase's onAuthStateChange in App.jsx will pick up the session.
  };

  /* ================= EMAIL / PASSWORD ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (mode === "signup") {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (!slug) {
        setError("Please enter a valid store name (letters, numbers, hyphens).");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (signInError) throw signInError;

        const u = data.user;
        onSuccess?.({
          id: u.id,
          name: u.user_metadata?.full_name || u.email?.split("@")[0],
          email: u.email,
          role: u.user_metadata?.role || "seller",
        });
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              store_name: slug,
              whatsapp: whatsapp.trim(),
              role: "seller",
            },
          },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          // Logged in immediately (email confirmation disabled in Supabase)
          onSuccess?.({
            id: data.user.id,
            name: fullName.trim(),
            email: data.user.email,
            storeName: slug,
            role: "seller",
          });
        } else {
          setInfo("Account created! Check your email to confirm, then log in.");
        }
      }
    } catch (err) {
      const msg = err.message || "Something went wrong. Please try again.";
      setError(
        msg.toLowerCase().includes("invalid login")
          ? "Incorrect email or password."
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-slate-800 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 font-extrabold text-lg text-[#0b1c30]"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b1c30] via-[#16a34a] to-[#ff7a00] text-white grid place-items-center text-sm shadow-sm">
              <i className="fa-solid fa-bolt" />
            </span>
            <span>
              Smart<span className="text-[#ff7a00]">Pick</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:border-[#ff7a00] hover:text-[#ff7a00] transition"
          >
            <i className="fa-solid fa-arrow-left" /> Back to Home
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden grid md:grid-cols-[0.9fr_1.1fr]">
          {/* Left branding panel */}
          <div className="bg-[#0b1c30] text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[#ff7a00]/20 pointer-events-none" />
            <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-[#16a34a]/20 pointer-events-none" />

            <div className="relative z-10">
              <span className="inline-block text-[0.68rem] font-extrabold uppercase tracking-widest text-[#ff7a00] mb-4">
                {mode === "login" ? "Seller Portal" : "Free Store Setup"}
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold leading-snug mb-3">
                {mode === "login"
                  ? "Welcome back to SmartPick."
                  : "Turn your skill into a digital store."}
              </h1>
              <p className="text-slate-300 text-sm leading-relaxed">
                {mode === "login"
                  ? "Log in to track your sales, leads, payouts, and product listings."
                  : "Sell courses, e-books, templates, physical products, or services. Keep 80% of every sale."}
              </p>
            </div>

            <div className="relative z-10 space-y-3 mt-8">
              <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-start gap-3">
                <i className="fa-solid fa-wallet text-[#ff7a00] mt-1" />
                <div>
                  <div className="text-xs font-bold text-white">80% Seller Payout</div>
                  <div className="text-[0.72rem] text-slate-300">
                    You keep 80%. SmartPick takes 20% only when you make a sale.
                  </div>
                </div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-start gap-3">
                <i className="fa-solid fa-chart-line text-[#16a34a] mt-1" />
                <div>
                  <div className="text-xs font-bold text-white">Lead & Sales Tracking</div>
                  <div className="text-[0.72rem] text-slate-300">
                    See who visited your products but didn't buy yet.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right form panel */}
          <div className="p-7 md:p-10">
            {/* Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-full mb-6 max-w-xs">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition ${
                  mode === "login" ? "bg-white text-[#0b1c30] shadow-sm" : "text-slate-500"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition ${
                  mode === "signup" ? "bg-white text-[#0b1c30] shadow-sm" : "text-slate-500"
                }`}
              >
                Create store
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-[#0b1c30] mb-1">
              {mode === "login" ? "Log in to your account" : "Create your free store"}
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              {mode === "login"
                ? "Enter your email and password to continue."
                : "Set up your seller account and public store page in under a minute."}
            </p>

            {error && (
              <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
                <i className="fa-solid fa-circle-exclamation" />
                {error}
              </div>
            )}

            {info && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-800 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
                <i className="fa-solid fa-circle-check" />
                {info}
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="w-full py-3 rounded-full border border-slate-200 bg-white text-[#0b1c30] font-bold text-sm hover:border-[#ff7a00] hover:bg-orange-50 transition flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              {googleLoading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" /> Redirecting to Google...
                </>
              ) : (
                <>
                  <i className="fa-brands fa-google text-lg" /> Continue with Google
                </>
              )}
            </button>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs text-slate-400 bg-white px-3">
                or continue with email
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ada Obi"
                      required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Store name
                      </label>
                      <input
                        type="text"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="ada-digitals"
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        WhatsApp number
                      </label>
                      <input
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+234 801 234 5678"
                        required
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10"
                      />
                    </div>
                  </div>

                  {slug && (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-2.5 text-xs text-[#0b1c30]">
                      Your store link:{" "}
                      <strong className="text-[#ff7a00]">smartpick.ng/@{slug}</strong>
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email address
                </label>
                <div className="relative">
                  <i className="fa-regular fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    className="w-full pl-10 pr-11 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm"
                  >
                    <i className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
                  </button>
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm password
                  </label>
                  <div className="relative">
                    <i className="fa-solid fa-shield-halved absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password"
                      required
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#ff7a00] focus:ring-4 focus:ring-orange-500/10"
                    />
                  </div>
                </div>
              )}

              {mode === "signup" && (
                <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex justify-between items-center text-xs font-semibold text-green-800">
                  <span>You keep on every sale</span>
                  <b className="font-extrabold text-base">80%</b>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#ff7a00] text-white font-bold text-sm hover:bg-[#e66a00] transition shadow-md shadow-orange-500/25 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" /> Please wait...
                  </>
                ) : mode === "login" ? (
                  <>
                    <i className="fa-solid fa-right-to-bracket" /> Log in
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-rocket" /> Create my store
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setEmail("admin@smartpick.ng");
                  setPassword("smartpick123");
                }}
                className="text-[#ff7a00] font-bold hover:underline inline-flex items-center gap-1.5"
              >
                <i className="fa-solid fa-wand-magic-sparkles" /> Fill test credentials
              </button>

              <button
                type="button"
                onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                className="text-slate-500 font-semibold hover:text-[#0b1c30]"
              >
                {mode === "login"
                  ? "Need a store? Create one →"
                  : "Already registered? Log in →"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}