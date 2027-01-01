// ==================== Storefront.jsx ====================
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

const LOCALE = "en-NG";
const money = (n) =>
  "₦" + Number(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: 0 });

export default function Storefront() {
  const { handle } = useParams();
  const cleanHandle = (handle || "").replace(/^@+/, "").toLowerCase();

  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error

  useEffect(() => {
    let alive = true;

    async function load() {
      if (!cleanHandle) {
        setStatus("notfound");
        return;
      }
      setStatus("loading");

      // 1. Find the store by slug (what Dashboard writes into stores.slug)
      const { data: storeRow, error: storeErr } = await supabase
        .from("stores")
        .select("id, owner_id, name, slug, created_at")
        .eq("slug", cleanHandle)
        .maybeSingle();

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

      // 2. Load that store's products (products.store_id, matching Dashboard)
      const { data: rows, error: prodErr } = await supabase
        .from("products")
        .select("id, title, description, price, category, image_url, status, created_at")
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
    }

    load();
    return () => {
      alive = false;
    };
  }, [cleanHandle]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#f4f6f8] grid place-items-center">
        <div className="text-sm font-semibold text-slate-500 animate-pulse">
          Loading store…
        </div>
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="min-h-screen bg-[#f4f6f8] grid place-items-center px-6">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-bold text-[#0b1c30] mb-2">Store not found</h1>
          <p className="text-sm text-slate-500 mb-6">
            No SmartPick store exists at{" "}
            <span className="font-mono text-[#ff7a00]">/@{cleanHandle || "…"}</span>.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 rounded-full bg-white border border-slate-200 text-sm font-bold text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] transition"
          >
            ← Back to SmartPick
          </Link>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-[#f4f6f8] grid place-items-center px-6">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-bold text-[#0b1c30] mb-2">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            We couldn't load this store right now. Please try again shortly.
          </p>
          <Link
            to="/"
            className="inline-flex items-center px-5 py-2.5 rounded-full bg-white border border-slate-200 text-sm font-bold text-[#0b1c30] hover:border-[#ff7a00] hover:text-[#ff7a00] transition"
          >
            ← Back to SmartPick
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-[#001b44]">
            <img src="/favicon.png" alt="" className="w-10 h-10 object-contain" />
            <span>Smart<span className="text-[#ff5c00]">Pick</span></span>
          </Link>
          <Link to="/" className="text-xs font-bold text-slate-500 hover:text-[#ff7a00] transition">
            Create your own store →
          </Link>
        </div>
      </header>

      <main className="max-w-[1140px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-full bg-[#ff7a00] text-white grid place-items-center font-extrabold">
            {(store.name || cleanHandle).slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0b1c30]">
              {store.name || `@${cleanHandle}`}
            </h1>
            <p className="text-sm text-slate-500">@{store.slug}</p>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-sm font-semibold text-slate-500">
              This store hasn't published any products yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                {p.image_url && (
                  <img src={p.image_url} alt={p.title} className="w-full h-40 object-cover" />
                )}
                <div className="p-4">
                  <span className="text-[10px] font-extrabold uppercase text-[#ff7a00]">
                    {p.category}
                  </span>
                  <h2 className="text-sm font-extrabold text-[#0b1c30] mb-1">{p.title}</h2>
                  {p.description && (
                    <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-2">
                      {p.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#16a34a]">{money(p.price)}</span>
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-full bg-[#ff7a00] text-white text-xs font-bold hover:bg-[#e66a00] transition"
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
