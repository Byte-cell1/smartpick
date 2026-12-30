import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

/* ================= BRAND ================= */
function Brand() {
  return (
    <a
      href="#top"
      className="inline-flex items-center gap-2.5 font-extrabold text-lg tracking-tight text-white"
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

/* ================= GOOGLE ICON ================= */
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.2 5.2C37 39 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

/* ================= LOGIN COMPONENT ================= */
export default function Login({
  initialMode = "login",
  initialEmail = "",
  initialHandle = "",
  onSuccess,
  onBack,
}) {
  const [mode, setMode] = useState(initialMode); // "login" | "signup"
  const [email, setEmail] = useState(initialEmail || "");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState(
    initialHandle ? `@${initialHandle.replace(/^@+/, "")}` : ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  /* Sync if App passes a new initialEmail / initialHandle / initialMode */
  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  useEffect(() => {
    if (initialHandle) {
      setFullName(`@${initialHandle.replace(/^@+/, "")}`);
    }
  }, [initialHandle]);

  function switchMode(next) {
    setMode(next);
    setError("");
    setInfo("");
  }

  function validate() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
    if (mode === "signup" && !fullName.trim()) {
      setError("Enter your name or storefront handle.");
      return false;
    }
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!validate()) return;

    setLoading(true);
    try {
      if (mode === "login") {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        const u = data.user;
        onSuccess?.({
          id: u.id,
          name: u.user_metadata?.full_name || u.email?.split("@")[0],
          email: u.email,
          role: u.user_metadata?.role || "seller",
        });
      } else {
        const cleanHandle = fullName.trim().startsWith("@")
          ? fullName.trim()
          : fullName.trim();
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: cleanHandle,
              role: "seller",
            },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          const u = data.user;
          onSuccess?.({
            id: u.id,
            name: u.user_metadata?.full_name || u.email?.split("@")[0],
            email: u.email,
            role: u.user_metadata?.role || "seller",
          });
        } else {
          setInfo(
            "Account created! Check your email to confirm, then log in below."
          );
          setMode("login");
        }
      }
    } catch (err) {
      setError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setInfo("");
    setGoogleLoading(true);
    try {
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch (err) {
      setError(err?.message || "Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setInfo("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter your email above first, then tap Forgot Password.");
      return;
    }
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${window.location.origin}` }
      );
      if (resetErr) throw resetErr;
      setInfo("Password reset link sent. Check your inbox.");
    } catch (err) {
      setError(err?.message || "Could not send reset email.");
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col antialiased">
      {/* Top bar with back to home */}
      <div className="px-5 py-4 flex items-center justify-between max-w-6xl w-full mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
        >
          <i className="fa-solid fa-arrow-left text-[11px]" /> Back to home
        </button>
        <Brand />
      </div>

      {/* Centered Login Card matching screenshot */}
      <main className="flex-1 flex items-start sm:items-center justify-center px-5 pt-6 pb-16">
        <div className="w-full max-w-[380px] text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
            {mode === "login" ? "Log in" : "Create your account"}
          </h1>
          <p className="text-sm text-slate-400 mb-8">
            {mode === "login"
              ? "Welcome back to SmartPick"
              : "Start earning 80% on every sale today"}
          </p>

          {/* Continue with Google pill */}
          <button
            type="button"
            onClick={handleGoogle}
            disabled={googleLoading}
            className="w-full h-12 rounded-full border border-white/20 bg-transparent hover:bg-white/[0.05] active:scale-[0.99] transition flex items-center justify-center gap-3 text-sm font-medium text-white mb-7 disabled:opacity-60"
          >
            <GoogleIcon />
            <span>
              {googleLoading ? "Redirecting..." : "Continue with Google"}
            </span>
          </button>

          {/* Divider */}
          <div className="text-xs font-medium text-slate-300 mb-5">
            Or email and password
          </div>

          {/* Feedback banners */}
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 text-left"
            >
              {error}
            </div>
          )}
          {info && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-[#16a34a]/40 bg-[#16a34a]/10 px-4 py-2.5 text-xs font-semibold text-[#4ade80] text-left"
            >
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
            {mode === "signup" && (
              <div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name or @handle"
                  autoComplete="name"
                  className="w-full h-12 px-4 rounded-xl bg-[#262626] border border-white/[0.06] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ff7a00] focus:ring-2 focus:ring-[#ff7a00]/20 transition"
                />
              </div>
            )}

            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                autoComplete="email"
                required
                className="w-full h-12 px-4 rounded-xl bg-[#262626] border border-white/[0.06] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ff7a00] focus:ring-2 focus:ring-[#ff7a00]/20 transition"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
                className="w-full h-12 px-4 pr-11 rounded-xl bg-[#262626] border border-white/[0.06] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#ff7a00] focus:ring-2 focus:ring-[#ff7a00]/20 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                <i
                  className={`fa-solid ${
                    showPassword ? "fa-eye-slash" : "fa-eye"
                  }`}
                />
              </button>
            </div>

            {mode === "login" && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-[#38bdf8] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-full bg-[#0b63e5] hover:bg-[#0a56c7] active:scale-[0.99] text-white font-bold text-sm transition shadow-md disabled:opacity-60 mt-2"
            >
              {loading
                ? mode === "login"
                  ? "Logging in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Log in"
                  : "Sign up"}
            </button>
          </form>

          {/* Bottom switch link */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() =>
                switchMode(mode === "login" ? "signup" : "login")
              }
              className="text-xs font-bold text-[#38bdf8] hover:underline"
            >
              {mode === "login" ? "Sign up" : "Back to Log in"}
            </button>
          </div>

          <p className="mt-8 text-[11px] text-slate-500 leading-relaxed">
            By continuing you agree to SmartPick's Terms & Privacy Policy.
            Sellers keep 80% of every sale.
          </p>
        </div>
      </main>
    </div>
  );
}
