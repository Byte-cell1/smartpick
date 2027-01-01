// ==================== Storefront.jsx ====================
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

const LOCALE = "en-NG";
const money = (n) =>
  "₦" + Number(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: 0 });

const ORIGIN =
  typeof window !== "undefined" && window.location?.origin
    ? window.location.origin
    : "http://localhost:5173";

function normalizeHandle(input = "") {
  return String(input)
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
}

export default function Storefront() {
  const { handle } = useParams();
  const cleanHandle = normalizeHandle(handle || "");

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;

    async function load() {
      if (!cleanHandle) {
        setStatus("notfound");
        return;
      }
      setStatus("loading");

      // 1) Primary: stores.slug (what Dashboard writes)
      let storeRow = null;
      let storeErr = null;
      {
        const res = await supabase
          .from("stores")
          .select("id, owner_id, name, slug, created_at")
          .eq("slug", cleanHandle)
          .maybeSingle();
        storeRow = res.data;
        storeErr = res.error;
      }

      // 2) Fallback: profiles.handle -> stores.owner_id (legacy accounts)
      if (!storeRow && !storeErr) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("id")
          .eq("handle", cleanHandle)
          .maybeSingle();
        if (prof?.id) {
          const res = await supabase
            .from("stores")
            .select("id, owner_id, name, slug, created_at")
            .eq("owner_id", prof.id)
            .limit(1)
            .maybeSingle();
          storeRow = res.data;
          storeErr = res.error;
        }
      }

      if (!alive) return;
      if (storeErr) {
        console.error("Storefront store lookup failed:", storeErr);
        setStatus("error");
        return;
      }
      if (!storeRow) {
        setStatus("notfound");
        return;
      }

      // 3) Products
      const { data: rows, error: prodErr } = await supabase
        .from("products")
        .select(
          "id, title, description, price, category, image_url, status, created_at"
        )
        .eq("store_id", storeRow.id)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (!alive) return;
      if (prodErr) {
        console.error("Storefront product lookup failed:", prodErr);
        setStatus("error");
        return;
      }

      setStore(storeRow);
      setProducts(rows || []);
      setStatus("ready");

      // Optional visit tracking (ignored if table doesn't exist)
      try {
        const ref = new URLSearchParams(window.location.search).get("ref");
        await supabase.from("visits").insert({
          store_id: storeRow.id,
          ref: ref || null,
        });
      } catch {
        /* visits table optional */
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [cleanHandle]);

  const shareUrl = store?.slug
    ? `${ORIGIN}/@${normalizeHandle(store.slug)}`
    : `${ORIGIN}/@${cleanHandle}`;

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: store?.name || `@${cleanHandle} on SmartPick`,
          text: "Check out this store on SmartPick",
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user cancelled */
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#070b12] grid place-items-center text-slate-100">
        <div className="text-sm font-semibold text-slate-400 animate-pulse">
          Loading store…
        </div>
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="min-h-screen bg-[#070b12] grid place-items-center px-6 text-slate-100">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-bold text-white mb-2">Store not found</h1>
          <p className="text-sm text-slate-400 mb-6">
            No SmartPick store exists at{" "}
            <span className="font-mono text-[#ff7a00]">
              /@{cleanHandle || "…"}
            </span>
            .
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/10 text-sm font-bold text-white hover:border-[#ff7a00]/50 hover:text-[#ff7a00] transition"
          >
            ← Back to SmartPick
          </Link>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-[#070b12] grid place-items-center px-6 text-slate-100">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-bold text-white mb-2">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-400 mb-6">
            We couldn&apos;t load this store right now. Please try again shortly.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/10 text-sm font-bold text-white hover:border-[#ff7a00]/50 hover:text-[#ff7a00] transition"
          >
            ← Back to SmartPick
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100">
      <header className="bg-[#0b1018] border-b border-white/[0.06] sticky top-0 z-20">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-white"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff7a00] to-[#10b981] grid place-items-center text-white text-sm">
              <i className="fa-solid fa-bolt" />
            </span>
            <span>
              Smart<span className="text-[#ff7a00]">Pick</span>
            </span>
          </Link>
          <Link
            to="/"
            className="text-xs font-bold text-slate-400 hover:text-[#ff7a00] transition"
          >
            Create your own store →
          </Link>
        </div>
      </header>

      <main className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#ff7a00] to-[#10b981] text-white grid place-items-center font-extrabold text-lg flex-shrink-0">
            {(store.name || cleanHandle).slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
              {store.name || `@${cleanHandle}`}
            </h1>
            <p className="text-sm text-slate-400">@{store.slug || cleanHandle}</p>
          </div>
          <button
            type="button"
            onClick={share}
            className="px-4 py-2.5 rounded-full bg-[#ff7a00] hover:bg-[#ff8a1f] text-white text-xs font-extrabold inline-flex items-center gap-2 transition flex-shrink-0"
          >
            <i className="fa-solid fa-share-nodes" />{" "}
            <span className="hidden sm:inline">{copied ? "Copied" : "Share"}</span>
          </button>
        </div>

        {products.length === 0 ? (
          <div className="bg-[#0f141d] rounded-2xl border border-white/[0.07] p-10 text-center">
            <p className="text-sm font-semibold text-slate-400">
              This store hasn&apos;t published any products yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-[#0f141d] rounded-2xl border border-white/[0.07] overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.25)]"
              >
                {p.image_url && (
                  <img
                    src={p.image_url}
                    alt={p.title}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-4">
                  <span className="text-[10px] font-extrabold uppercase text-[#ff7a00]">
                    {p.category}
                  </span>
                  <h2 className="text-sm font-extrabold text-white mb-1 mt-0.5">
                    {p.title}
                  </h2>
                  {p.description && (
                    <p className="text-xs text-slate-400 leading-relaxed mb-3 line-clamp-2">
                      {p.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-emerald-300">
                      {money(p.price)}
                    </span>
                    <button
                      type="button"
                      className="px-4 py-2 rounded-full bg-[#ff7a00] text-white text-xs font-bold hover:bg-[#ff8a1f] transition"
                    >
                      Buy
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
