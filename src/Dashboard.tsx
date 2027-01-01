// ==================== Dashboard.tsx ====================
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import type {
  ChangeEvent,
  FormEvent,
  ReactNode,
  RefObject,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { supabase } from "./supabaseClient";
import { normalizeHandle } from "./utils/handle";

/* ================= TYPES ================= */
export type DashboardUser = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
};

export type DashboardProps = {
  user: DashboardUser;
  onBack: () => void;
  onLogout: () => void;
};

type Product = {
  id: string;
  store_id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  stock: number | null;
  image_url: string | null;
  status: string;
  likes?: number | null;
  created_at: string;
};

type OrderStatus = "paid" | "pending" | "failed" | "refunded";

type Order = {
  id: string;
  store_id: string;
  buyer_email: string | null;
  product_id: string | null;
  product_title: string | null;
  amount: number;
  seller_payout: number | null;
  platform_fee: number | null;
  status: OrderStatus | null;
  created_at: string;
};

type LeadStatus = "new" | "warm" | "closed";

type Lead = {
  id: string;
  store_id: string;
  visitor_email: string | null;
  status: LeadStatus | null;
  created_at: string;
};

type PayoutStatus = "requested" | "processing" | "paid" | "failed";

type Payout = {
  id: string;
  store_id: string;
  amount: number;
  status: PayoutStatus;
  created_at: string;
  paid_at: string | null;
};

type Store = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  created_at: string;
};

type SidebarItem = { id: string; label: string; icon: string };

type Kpi = {
  label: string;
  value: string | number;
  spark: number[];
  delta: number | null;
};

type ChartKey = [string, string];
type ChartDatum = { label: string; [key: string]: number | string };

type Analytics = {
  paidOrders: Order[];
  pendingOrders: Order[];
  failedOrders: Order[];
  refundedOrders: Order[];
  totalEarnings: number;
  totalProfit: number;
  affiliateCommission: number;
  availableBalance: number;
  paidOut: number;
  totalProductLikes: number;
  totalLikes: number;
  newLeadsCount: number;
  leadStats: { total: number; new: number; warm: number; closed: number };
  conversionRate: number | null;
  failedRate: number;
  series: Array<{
    label: string;
    sales: number;
    fee: number;
    profit: number;
    leads: number;
  }>;
  displayMonthly: Array<{ label: string; value: number }>;
  displayTopProducts: Array<{
    id: string;
    title: string;
    category: string;
    sold: number;
    price: number;
    perSale: number;
    image: string | undefined;
  }>;
  change: { sales: number | null; fee: number | null; leads: number | null };
  kpis: Kpi[];
};

type AggregatedUser = {
  email: string;
  name: string;
  orders: number;
  spent: number;
  pending: number;
  last: string;
  isVip: boolean;
};

type AiInsight = {
  level: "ok" | "warn" | "alert";
  title: string;
  body: string;
  action?: string;
  tab?: string;
};

type MonthlySummary = {
  monthKey: string; // e.g. "2026-01"
  monthLabel: string; // e.g. "January 2026"
  grade: "excellent" | "good" | "steady" | "weak" | "empty";
  headline: string;
  sales: number;
  prevSales: number;
  profit: number;
  orders: number;
  leads: number;
  failed: number;
  changePct: number | null;
  bullets: string[];
  nextStep: string;
};

/* ================= CONSTANTS ================= */
const LOCALE = "en-NG";
const ORIGIN =
  typeof window !== "undefined" && window.location?.origin
    ? window.location.origin
    : "http://localhost:5173";

const money = (n: number | string | null | undefined): string =>
  "₦" + Number(n || 0).toLocaleString(LOCALE, { maximumFractionDigits: 0 });

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: "summary", label: "Summary", icon: "fa-chart-pie" },
  { id: "users", label: "All Users", icon: "fa-users" },
  { id: "pending", label: "Pending Transactions", icon: "fa-clock" },
  { id: "vip", label: "VIP Customers", icon: "fa-crown" },
  { id: "likes", label: "Likes & Leads", icon: "fa-heart" },
  { id: "products", label: "My Products", icon: "fa-cube" },
  { id: "orders", label: "All Orders", icon: "fa-file-invoice" },
];

const CATEGORY_OPTIONS = [
  { value: "digital", label: "Digital course" },
  { value: "ebook", label: "E-book" },
  { value: "template", label: "Template" },
  { value: "physical", label: "Physical product" },
  { value: "service", label: "Service" },
];

const AVATAR_COLORS = [
  "bg-[#ff7a00]",
  "bg-[#10b981]",
  "bg-[#0ea5e9]",
  "bg-[#f43f5e]",
  "bg-[#eab308]",
  "bg-[#14b8a6]",
];

const STATUS_TONES: Record<string, string> = {
  paid: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  completed: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  pending: "bg-amber-400/15 text-amber-300 border border-amber-400/30",
  failed: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
  refunded: "bg-slate-500/20 text-slate-300 border border-white/10",
};

const cardCls =
  "min-w-0 bg-[#0f141d] border border-white/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(0,0,0,0.25)]";

/* Optional free AI endpoint (Hugging Face Inference API or local Ollama). Leave unset to use built-in analyzer. */
const AI_ENDPOINT =
  (import.meta.env?.VITE_AI_ENDPOINT as string | undefined) || "";
const AI_MODEL =
  (import.meta.env?.VITE_AI_MODEL as string | undefined) ||
  "meta-llama/Meta-Llama-3-8B-Instruct";
const AI_TOKEN =
  (import.meta.env?.VITE_AI_TOKEN as string | undefined) || "";

/* ================= HELPERS ================= */
function timeAgo(dateStr: string | null | undefined): string {
  if (!dateStr) return "just now";
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const diff = Date.now() - new Date(dateStr).getTime();
  const abs = Math.abs(diff);
  const mins = Math.round(diff / 60000);
  if (abs < 60000) return "just now";
  if (abs < 3600000) return rtf.format(mins, "minute");
  if (abs < 86400000) return rtf.format(Math.round(diff / 3600000), "hour");
  if (abs < 2592000000) return rtf.format(Math.round(diff / 86400000), "day");
  return rtf.format(Math.round(diff / 2592000000), "month");
}

function initialsOf(nameOrEmail = ""): string {
  const base = nameOrEmail.split("@")[0].replace(/[^a-zA-Z0-9 ]/g, " ");
  const parts = base.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "SP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function buildSmoothPath(
  values: number[],
  width: number,
  height: number,
  padX = 12,
  padY = 16
): { d: string; coords: [number, number][] } | null {
  if (!values || !values.length) return null;
  const max = Math.max(...values, 1);
  const step = (width - padX * 2) / Math.max(values.length - 1, 1);
  const coords: [number, number][] = values.map((v, i) => [
    padX + i * step,
    height - padY - (v / max) * (height - padY * 2),
  ]);
  let d = `M ${coords[0][0]} ${coords[0][1]}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const [x0, y0] = coords[i];
    const [x1, y1] = coords[i + 1];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return { d, coords };
}

function pct(a: number, b: number): number | null {
  if (!b) return a ? null : 0;
  return Math.max(-999, Math.min(999, Math.round(((a - b) / b) * 100)));
}

function csvCell(v: unknown): string {
  const t = String(v ?? "");
  return `"${(/^[=+@-]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`;
}

function storefrontUrl(slug: string | undefined | null): string {
  const clean = normalizeHandle(slug || "");
  return clean ? `${ORIGIN}/@${clean}` : `${ORIGIN}/@yourhandle`;
}

function monthKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/* ================= BUILT-IN FREE AI ANALYZER ================= */
function buildAiInsights(
  analytics: Analytics,
  orders: Order[],
  products: Product[],
  payouts: Payout[],
  store: Store | null
): AiInsight[] {
  const out: AiInsight[] = [];
  const failed = analytics.failedOrders.length;
  const refunded = analytics.refundedOrders.length;
  const pending = analytics.pendingOrders.length;
  const paid = analytics.paidOrders.length;
  const inFlightPayouts = payouts.filter(
    (p) => p.status === "requested" || p.status === "processing"
  ).length;

  if (!store?.slug) {
    out.push({
      level: "warn",
      title: "Finish setting up your store link",
      body: "Your storefront slug isn't ready yet. Publish your handle so buyers can open /@yourname.",
      action: "Open Summary",
      tab: "summary",
    });
  }

  if (failed + refunded > 0 && orders.length > 0) {
    const pctBad = Math.round(((failed + refunded) / orders.length) * 100);
    out.push({
      level: pctBad >= 20 ? "alert" : "warn",
      title: `Bad sales rate: ${pctBad}% failed/refunded`,
      body: `${failed} failed and ${refunded} refunded out of ${orders.length} orders. Check payment links, price mismatch, or buyers abandoning before payment.`,
      action: "Review failed orders",
      tab: "orders",
    });
  }

  if (pending > 0) {
    out.push({
      level: pending >= 3 ? "alert" : "warn",
      title: `${pending} pending order${pending > 1 ? "s" : ""} awaiting payment`,
      body: `Recorded pending value: ${money(
        analytics.pendingOrders.reduce((s, o) => s + Number(o.amount || 0), 0)
      )}. Follow up with buyers or mark failed if abandoned.`,
      action: "Open Pending",
      tab: "pending",
    });
  }

  if (paid > 0 && analytics.leadStats.total === 0) {
    out.push({
      level: "ok",
      title: "You have sales but no leads tracked",
      body: `${paid} paid orders are recorded, but 0 leads/likes. Add the Log Like button to your bio flow so you can retarget warm visitors.`,
      action: "Log a lead",
      tab: "likes",
    });
  }

  if (analytics.leadStats.total > 0 && paid === 0) {
    out.push({
      level: "warn",
      title: "Leads exist, but no paid orders yet",
      body: `You have ${analytics.leadStats.total} lead(s) and 0 paid orders. Message your warm leads on WhatsApp and include your storefront link.`,
      action: "View leads",
      tab: "likes",
    });
  }

  if (inFlightPayouts > 0) {
    out.push({
      level: "ok",
      title: `${inFlightPayouts} payout${inFlightPayouts > 1 ? "s" : ""} in progress`,
      body: `Those amounts are already subtracted from available balance (${money(
        analytics.availableBalance
      )}), so you can't double-request them.`,
      action: "Request payout",
      tab: "summary",
    });
  }

  if (products.length === 0) {
    out.push({
      level: "warn",
      title: "No products published",
      body: "Add at least one course, template or e-book so visitors have something to buy when they open your link.",
      action: "Add product",
      tab: "products",
    });
  }

  if (analytics.change.sales !== null && analytics.change.sales <= -20) {
    out.push({
      level: "warn",
      title: `Sales down ${Math.abs(analytics.change.sales)}% vs last month`,
      body: "Share your storefront link on WhatsApp status/TikTok today, and follow up with your warm leads to recover momentum.",
      action: "View sales",
      tab: "summary",
    });
  }

  if (!out.length) {
    out.push({
      level: "ok",
      title: "Store health looks good",
      body:
        paid > 0
          ? `${paid} paid orders, ${products.length} product(s), conversion ${
              analytics.conversionRate ?? 0
            }%. Keep sharing your link.`
          : "No urgent issues detected. Share your storefront link to start getting orders.",
    });
  }

  return out.slice(0, 5);
}

/* ================= END-OF-MONTH AI SUMMARY ================= */
function buildLastMonthSummary(orders: Order[], leads: Lead[]): MonthlySummary | null {
  const now = new Date();
  // Only show during the first 7 days of a month (the "review" window)
  if (now.getDate() > 7) return null;

  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);

  const inRange = (list: Order[], from: Date, to: Date) =>
    list.filter((o) => {
      const d = new Date(o.created_at);
      return d >= from && d < to;
    });

  const paid = (list: Order[]) => list.filter((o) => (o.status || "paid") === "paid");

  const lastOrders = inRange(orders, lastMonthStart, lastMonthEnd);
  const lastPaid = paid(lastOrders);
  const prevPaid = paid(inRange(orders, prevMonthStart, lastMonthStart));

  const sales = lastPaid.reduce((s, o) => s + Number(o.amount || 0), 0);
  const prevSales = prevPaid.reduce((s, o) => s + Number(o.amount || 0), 0);
  const profit = lastPaid.reduce(
    (s, o) => s + Number(o.seller_payout ?? Math.round(Number(o.amount || 0) * 0.8)),
    0
  );
  const lastLeads = leads.filter((l) => {
    const d = new Date(l.created_at);
    return d >= lastMonthStart && d < lastMonthEnd;
  }).length;
  const failed = lastOrders.filter(
    (o) => o.status === "failed" || o.status === "refunded"
  ).length;

  const monthLabel = lastMonthStart.toLocaleString("en", {
    month: "long",
    year: "numeric",
  });
  const monthKey = monthKeyOf(lastMonthStart);
  const changePct = pct(sales, prevSales);

  let grade: MonthlySummary["grade"] = "empty";
  let headline = "";
  const bullets: string[] = [];

  if (lastPaid.length === 0) {
    grade = "empty";
    headline = `No paid orders recorded in ${monthLabel}.`;
    bullets.push(
      lastLeads > 0
        ? `You had ${lastLeads} lead(s) but 0 paid orders — follow up on WhatsApp.`
        : "No leads or orders yet. Share your storefront link to get started."
    );
  } else {
    if (sales >= 100000 && (changePct === null || changePct >= 0)) {
      grade = "excellent";
      headline = `Strong month! You made ${money(sales)} in ${monthLabel}.`;
    } else if (sales >= 30000 && (changePct === null || changePct >= -15)) {
      grade = "good";
      headline = `Good month — ${money(sales)} in ${monthLabel}.`;
    } else if (sales > 0 && (changePct === null || changePct >= -30)) {
      grade = "steady";
      headline = `Steady month — ${money(sales)} in ${monthLabel}.`;
    } else {
      grade = "weak";
      headline = `Sales dipped in ${monthLabel} (${money(sales)}).`;
    }

    bullets.push(
      `${lastPaid.length} paid order(s), ${money(profit)} profit, ${lastLeads} new lead(s).`
    );
    if (prevSales > 0 && changePct !== null) {
      bullets.push(
        changePct >= 0
          ? `Up ${changePct}% vs the month before.`
          : `Down ${Math.abs(changePct)}% vs the month before.`
      );
    }
    if (failed > 0) {
      bullets.push(
        `${failed} failed/refunded order(s) — check payment flow.`
      );
    }
  }

  const nextStep =
    grade === "excellent"
      ? "Keep the momentum: double down on your best-selling product and ask happy buyers for referrals."
      : grade === "good"
      ? "Push one more promotion this week to lock in repeat buyers and reach the next tier."
      : grade === "steady"
      ? "Follow up with warm leads and share your link in WhatsApp status/TikTok."
      : grade === "weak"
      ? "Review failed/pending orders, message warm leads directly, and refresh your top product image."
      : "Add a product and share your storefront link to start getting orders.";

  return {
    monthKey,
    monthLabel,
    grade,
    headline,
    sales,
    prevSales,
    profit,
    orders: lastPaid.length,
    leads: lastLeads,
    failed,
    changePct,
    bullets,
    nextStep,
  };
}

/* ================= OPTIONAL REMOTE AI ================= */
async function askRemoteAi(prompt: string): Promise<string | null> {
  if (!AI_ENDPOINT) return null;
  try {
    const isOllama = AI_ENDPOINT.includes("/api/generate");
    const res = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(AI_TOKEN ? { Authorization: `Bearer ${AI_TOKEN}` } : {}),
      },
      body: JSON.stringify(
        isOllama
          ? { model: AI_MODEL, prompt, stream: false }
          : {
              inputs: prompt,
              parameters: { max_new_tokens: 220, temperature: 0.4 },
            }
      ),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data === "string") return data;
    if (Array.isArray(data) && data[0]?.generated_text)
      return String(data[0].generated_text);
    if (data?.response) return String(data.response);
    return null;
  } catch {
    return null;
  }
}

/* ================= HOOKS ================= */
function useToast(): [string, (msg: string) => void] {
  const [toast, setToast] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fire = useCallback((msg: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast(msg);
    timerRef.current = setTimeout(() => setToast(""), 2800);
  }, []);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );
  return [toast, fire];
}

function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function useEscape(onEscape: () => void, active = true): void {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onEscape, active]);
}

function useFocusTrap(ref: RefObject<HTMLElement | null>, active = true): void {
  useEffect(() => {
    if (!active || !ref.current) return;
    const el = ref.current;
    const prev = document.activeElement as HTMLElement | null;
    const focusables = () =>
      el.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
    const first = focusables()[0];
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = Array.from(focusables()).filter((n) => !n.disabled);
      if (!list.length) return;
      const idx = list.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && idx <= 0) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && idx === list.length - 1) {
        e.preventDefault();
        list[0].focus();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [ref, active]);
}

/* ================= SUB-COMPONENTS ================= */
function Delta({ value }: { value: number | null }) {
  const text =
    value === null ? "—" : `${value >= 0 ? "▲" : "▼"} ${Math.abs(value)}%`;
  const tone =
    value === null
      ? "bg-white/10 text-slate-400"
      : value >= 0
      ? "bg-emerald-500/15 text-emerald-300"
      : "bg-rose-500/15 text-rose-300";
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${tone}`}
      aria-label={value === null ? "No prior data" : `${value}% change`}
    >
      {text}
    </span>
  );
}

function AreaChart({
  data,
  keys = [["value", "#ff7a00"]] as ChartKey[],
  format = money,
  height = 140,
  ariaLabel = "Trend chart",
}: {
  data: ChartDatum[];
  keys?: ChartKey[];
  format?: (v: number | string) => string;
  height?: number;
  ariaLabel?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const n = data.length;
  const allEmpty = !n || data.every((d) => keys.every(([k]) => !d[k]));
  if (allEmpty)
    return (
      <div
        className="grid place-items-center text-xs text-slate-500"
        style={{ height }}
      >
        No data for this period yet
      </div>
    );

  const every = Math.max(1, Math.ceil(n / 6));

  return (
    <div className="mt-3">
      <div
        className="relative"
        style={{ height }}
        onPointerLeave={() => setHover(null)}
      >
        {[0.25, 0.5, 0.75].map((f) => (
          <div
            key={f}
            className="absolute left-0 right-0 border-t border-white/5 pointer-events-none"
            style={{ top: `${f * 100}%` }}
          />
        ))}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
          role="img"
          aria-label={ariaLabel}
        >
          {keys.map(([k, color], s) => {
            const values = data.map((d) => Number(d[k]) || 0);
            const c = buildSmoothPath(values, 100, 100, 50 / n, 6);
            if (!c) return null;
            const last = c.coords[n - 1][0];
            return (
              <g key={k}>
                {s === 0 && (
                  <path
                    d={`${c.d} L ${last} 100 L ${50 / n} 100 Z`}
                    fill={color}
                    opacity="0.16"
                  />
                )}
                <path
                  d={c.d}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex">
          {data.map((d, i) => (
            <div
              key={i}
              tabIndex={0}
              role="button"
              aria-label={`${d.label}: ${keys
                .map(([k]) => format(d[k] ?? 0))
                .join(", ")}`}
              className={`flex-1 outline-none ${
                hover === i ? "bg-white/[0.04]" : ""
              }`}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => setHover(i)}
              onKeyDown={(e: ReactKeyboardEvent<HTMLDivElement>) => {
                if (e.key === "Enter" || e.key === " ") setHover(i);
              }}
            />
          ))}
        </div>
        {hover !== null && data[hover] && (
          <div
            className="absolute top-0 z-10 bg-white text-[#070b12] rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold whitespace-nowrap pointer-events-none shadow-lg"
            style={{
              left: `${((hover + 0.5) / n) * 100}%`,
              transform: `translateX(${
                hover < n / 4 ? "0" : hover > (3 * n) / 4 ? "-100%" : "-50%"
              })`,
            }}
          >
            <div className="text-[10px] opacity-70">{data[hover].label}</div>
            {keys.map(([k, color]) => (
              <div key={k} className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: color }}
                />
                <span>{format(data[hover][k] ?? 0)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="flex text-[9px] font-bold text-slate-500 mt-1">
        {data.map((d, i) => (
          <span key={i} className="flex-1 text-center whitespace-nowrap">
            {i % every === 0 || i === n - 1 ? d.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function Sparkline({
  values,
  color = "#ff7a00",
  height = 28,
}: {
  values: number[];
  color?: string;
  height?: number;
}) {
  const c = buildSmoothPath(values, 100, 100, 4, 10);
  if (!c) return null;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="w-full"
      style={{ height }}
      aria-hidden="true"
    >
      <path
        d={c.d}
        fill="none"
        stroke={color}
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const Sk = ({ className = "" }: { className?: string }) => (
  <div
    className={`rounded-2xl bg-white/[0.06] motion-safe:animate-pulse ${className}`}
  />
);

function TopBar({ active }: { active: boolean }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!active) {
      setWidth((w) => (w ? 100 : 0));
      const t = setTimeout(() => setWidth(0), 400);
      return () => clearTimeout(t);
    }
    setWidth(15);
    const t = setInterval(() => setWidth((w) => w + (90 - w) * 0.12), 300);
    return () => clearInterval(t);
  }, [active]);
  return (
    <div
      className="fixed top-0 left-0 h-[3px] bg-[#ff7a00] z-[300] transition-all duration-300"
      style={{ width: `${width}%`, opacity: width ? 1 : 0 }}
      aria-hidden="true"
    />
  );
}

function SlowNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, []);
  return slow ? (
    <div
      role="status"
      className="rounded-2xl border border-[#ff7a00]/40 bg-[#ff7a00]/10 px-4 py-3 text-sm text-orange-200"
    >
      Waking up your dashboard, this can take up to 30 seconds on first load...
    </div>
  ) : null;
}

function SkeletonView({ tab }: { tab: string }) {
  if (tab !== "summary")
    return (
      <div className="space-y-4" aria-busy="true">
        <Sk className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Sk key={n} className={tab === "products" ? "h-64" : "h-24"} />
          ))}
        </div>
      </div>
    );
  return (
    <div className="space-y-5" aria-busy="true">
      <Sk className="h-9 w-56" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((n) => (
          <Sk key={n} className="h-[96px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <Sk key={n} className="h-[230px]" />
        ))}
      </div>
    </div>
  );
}

function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxW = "max-w-md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  maxW?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEscape(onClose, open);
  useFocusTrap(ref, open);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100] grid items-end sm:items-center justify-items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxW} rounded-3xl p-5 sm:p-6 bg-[#0f141d] border border-white/10 shadow-2xl relative max-h-[92vh] overflow-y-auto text-white`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/[0.06] text-slate-400 grid place-items-center hover:text-white text-base"
        >
          <i className="fa-solid fa-xmark" />
        </button>
        <h3 className="text-lg font-extrabold">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mb-4">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}

/* ================= MAIN DASHBOARD ================= */
export default function Dashboard({
  user,
  onBack,
  onLogout,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("summary");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [salesRange, setSalesRange] = useState("Last 6 Months");
  const [profitMode, setProfitMode] = useState("Yearly");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 200);

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, fireToast] = useToast();
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [productModal, setProductModal] = useState(false);
  const [orderModal, setOrderModal] = useState(false);
  const [likeModal, setLikeModal] = useState(false);
  const [payoutModal, setPayoutModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCategory, setNewCategory] = useState("digital");
  const [newStock, setNewStock] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [saving, setSaving] = useState(false);

  const [ordCustomer, setOrdCustomer] = useState("");
  const [ordProduct, setOrdProduct] = useState("");
  const [ordProductId, setOrdProductId] = useState("");
  const [ordAmount, setOrdAmount] = useState("");
  const [ordStatus, setOrdStatus] = useState<OrderStatus>("pending");

  const [likeEmail, setLikeEmail] = useState("");
  const [likeStatus, setLikeStatus] = useState<LeadStatus>("warm");

  const [payoutAmount, setPayoutAmount] = useState("");
  const [payingOut, setPayingOut] = useState(false);

  /* ---------- AI state ---------- */
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiAsking, setAiAsking] = useState(false);
  const [dismissedMonthlyKey, setDismissedMonthlyKey] = useState<string>("");

  const storeRef = useRef<{
    userId: string | undefined;
    promise: Promise<Store>;
  } | null>(null);
  const [live, setLive] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);

  const userId = user?.id;
  const storeUrl = storefrontUrl(store?.slug);
  const displayName =
    user?.name || user?.email?.split("@")[0] || "My Account";

  // Persist sidebar mode
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sp_sidebar_collapsed");
      if (saved === "1") setSidebarCollapsed(true);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("sp_sidebar_collapsed", sidebarCollapsed ? "1" : "0");
    } catch {}
  }, [sidebarCollapsed]);

  // Lock body scroll while mobile drawer open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [mobileMenuOpen]);

  // Read dismissed monthly summary key
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sp_dismissed_monthly_summary");
      if (saved) setDismissedMonthlyKey(saved);
    } catch {}
  }, []);

  const copyStoreLink = useCallback(async () => {
    if (!store?.slug) {
      fireToast("Store handle is still setting up…");
      return;
    }
    const url = storefrontUrl(store.slug);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      fireToast("Store link copied");
    } catch {
      fireToast("Could not copy — long-press the link to copy");
    }
  }, [store?.slug, fireToast]);

  const shareStore = useCallback(async () => {
    if (!store?.slug) {
      fireToast("Your store is still setting up");
      return;
    }
    const url = storefrontUrl(store.slug);
    try {
      if (navigator.share) {
        await navigator.share({
          title: store.name || `@${store.slug} on SmartPick`,
          text: "Check out my store on SmartPick",
          url,
        });
      } else {
        await copyStoreLink();
      }
    } catch {
      // user cancelled share
    }
  }, [store, copyStoreLink, fireToast]);

  const safeQuery = useCallback(
    async <T,>(
      fn: () => PromiseLike<{ data: T | null; error: { message: string } | null }>
    ): Promise<{ data: T | null; error: { message: string } | null }> => {
      let res = await fn();
      const msg = res?.error?.message?.toLowerCase() || "";
      if (msg.includes("jwt")) {
        const { error: refErr } = await supabase.auth.refreshSession();
        if (!refErr) res = await fn();
      }
      return res;
    },
    []
  );

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") onLogout?.();
    });
    return () => sub.subscription.unsubscribe();
  }, [onLogout]);

  /* ================= STORE + DATA ================= */
  const createOrGetStore = useCallback(async (): Promise<Store> => {
    const { data } = await supabase.auth.getSession();
    const authUser = data?.session?.user;
    if (!authUser)
      throw new Error("You are not signed in. Please log in again.");

    const found = await safeQuery(() =>
      supabase.from("stores").select("*").eq("owner_id", authUser.id).limit(1)
    );
    if (found.error) throw new Error(found.error.message);
    if (found.data && found.data[0]) return found.data[0] as Store;

    const name = user?.name || authUser.email?.split("@")[0] || "My";

    const metaStoreName = authUser.user_metadata?.store_name as
      | string
      | undefined;
    const metaFullName = authUser.user_metadata?.full_name as
      | string
      | undefined;
    const emailPrefix = authUser.email?.split("@")[0] || "";

    const slug =
      normalizeHandle(metaStoreName || "") ||
      normalizeHandle(metaFullName || "") ||
      normalizeHandle(emailPrefix) ||
      normalizeHandle(name) ||
      "store";

    if (import.meta.env?.DEV) {
      // eslint-disable-next-line no-console
      console.log("[createOrGetStore] handle source", {
        metaStoreName,
        metaFullName,
        emailPrefix,
        slug,
      });
    }

    await safeQuery(() =>
      supabase.from("profiles").upsert(
        {
          id: authUser.id,
          full_name: name,
          role: user?.role || "seller",
        },
        { onConflict: "id", ignoreDuplicates: true }
      )
    );
    await safeQuery(() =>
      supabase
        .from("profiles")
        .update({ handle: slug })
        .eq("id", authUser.id)
        .or("handle.is.null,handle.eq.")
    );

    let made = await safeQuery(() =>
      supabase
        .from("stores")
        .insert({ owner_id: authUser.id, name: `${name} Store`, slug })
        .select("*")
        .single()
    );

    if (made.error && /duplicate|unique/i.test(made.error.message)) {
      const alt = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      made = await safeQuery(() =>
        supabase
          .from("stores")
          .insert({ owner_id: authUser.id, name: `${name} Store`, slug: alt })
          .select("*")
          .single()
      );
    }
    if (made.error) throw new Error(made.error.message);
    if (!made.data) throw new Error("Could not create store");
    return made.data as Store;
  }, [user?.name, user?.role, safeQuery]);

  const ensureStore = useCallback((): Promise<Store> => {
    if (!storeRef.current || storeRef.current.userId !== userId) {
      const promise = createOrGetStore().catch((err) => {
        storeRef.current = null;
        throw err;
      });
      storeRef.current = { userId, promise };
    }
    return storeRef.current.promise;
  }, [userId, createOrGetStore]);

  const fetchData = useCallback(
    async (storeId: string): Promise<void> => {
      const query = <T,>(table: string) =>
        safeQuery(() =>
          supabase
            .from(table)
            .select("*")
            .eq("store_id", storeId)
            .order("created_at", { ascending: false })
            .limit(1000)
        );

      const [p, o, l, po] = await Promise.all([
        query<Product>("products"),
        query<Order>("orders"),
        query<Lead>("leads"),
        safeQuery(() =>
          supabase
            .from("payouts")
            .select("*")
            .eq("store_id", storeId)
            .order("created_at", { ascending: false })
            .limit(200)
        ),
      ]);
      if (!p.error) setProducts((p.data as Product[] | null) || []);
      if (!o.error) setOrders((o.data as Order[] | null) || []);
      if (!l.error) setLeads((l.data as Lead[] | null) || []);
      if (!po.error) setPayouts((po.data as Payout[] | null) || []);
      const errs = [p.error, o.error, l.error].filter(
        (e): e is { message: string } => Boolean(e)
      );
      setError(errs.length ? errs.map((e) => e.message).join(" • ") : "");
      if (!errs.length) setUpdatedAt(new Date());
    },
    [safeQuery]
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    ensureStore()
      .then(async (row) => {
        if (!alive) return;
        setStore(row);
        await fetchData(row.id);
      })
      .catch(
        (err: Error) =>
          alive && setError(err.message || "Could not set up your store")
      )
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [ensureStore, fetchData]);

  useEffect(() => {
    if (!store?.id) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const storeId = store.id;
    const refresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => fetchData(storeId), 300);
    };
    const channel = supabase.channel(`dash-${storeId}`);
    ["orders", "products", "leads"].forEach((table) =>
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `store_id=eq.${storeId}` },
        refresh
      )
    );
    channel.subscribe((status) => setLive(status === "SUBSCRIBED"));
    const poll = setInterval(refresh, 30000);
    return () => {
      if (timer) clearTimeout(timer);
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [store?.id, fetchData]);

  useEffect(() => {
    if (activeTab === "summary" || !store?.id) {
      setBusy(false);
      return;
    }
    let alive = true;
    setBusy(true);
    fetchData(store.id).finally(() => alive && setBusy(false));
    return () => {
      alive = false;
    };
  }, [activeTab, store?.id, fetchData]);

  const pending = loading || busy;

  const shownOrders = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return orders.filter((o) =>
      `${o.buyer_email ?? ""} ${o.product_title ?? ""} ${o.status ?? ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [orders, debouncedSearch]);

  const searchMatchesProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) =>
      `${p.title} ${p.description ?? ""} ${p.category}`
        .toLowerCase()
        .includes(q)
    );
  }, [products, debouncedSearch]);

  function exportCsv(): void {
    const rows: Array<Array<string | number | null | undefined>> = [
      ["Date", "Buyer", "Product", "Amount", "Status"],
      ...shownOrders.map((o) => [
        o.created_at,
        o.buyer_email,
        o.product_title,
        o.amount,
        o.status,
      ]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function requireStore(): Promise<Store | null> {
    try {
      const row = store || (await ensureStore());
      setStore(row);
      return row;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
      fireToast(msg);
      return null;
    }
  }

  /* ================= ANALYTICS ================= */
  const analytics = useMemo<Analytics>(() => {
    const paidOrders = orders.filter((o) => (o.status || "paid") === "paid");
    const pendingOrders = orders.filter((o) => o.status === "pending");
    const failedOrders = orders.filter((o) => o.status === "failed");
    const refundedOrders = orders.filter((o) => o.status === "refunded");

    const payoutOf = (o: Order) =>
      Number(o.seller_payout ?? Math.round(Number(o.amount || 0) * 0.8));
    const feeOf = (o: Order) =>
      Number(o.platform_fee ?? Math.round(Number(o.amount || 0) * 0.2));
    const amountOf = (o: Order) => Number(o.amount || 0);
    const total = <T,>(list: T[], fn: (x: T) => number) =>
      list.reduce((s, x) => s + fn(x), 0);

    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const within = (list: Order[], from: Date, to: Date) =>
      list.filter((x) => {
        const d = new Date(x.created_at);
        return d >= from && d < to;
      });
    const leadsWithin = (from: Date, to: Date) =>
      leads.filter((x) => {
        const d = new Date(x.created_at);
        return d >= from && d < to;
      });
    const bucket = (from: Date, to: Date, label: string) => {
      const os = within(paidOrders, from, to);
      return {
        label,
        sales: total(os, amountOf),
        fee: total(os, feeOf),
        profit: total(os, payoutOf),
        leads: leadsWithin(from, to).length,
      };
    };
    const month = (yr: number, mo: number) =>
      bucket(
        new Date(yr, mo, 1),
        new Date(yr, mo + 1, 1),
        new Date(yr, mo, 1).toLocaleString("en", { month: "short" })
      );

    const count = salesRange === "Last 12 Months" ? 12 : 6;
    const series = Array.from({ length: count }, (_, i) =>
      month(y, m - count + 1 + i)
    );
    const cur = series[count - 1];
    const prev = series[count - 2];

    const displayMonthly = (
      profitMode === "Yearly"
        ? Array.from({ length: 12 }, (_, i) => month(y, i))
        : Array.from(
            { length: new Date(y, m + 1, 0).getDate() },
            (_, i) =>
              bucket(new Date(y, m, i + 1), new Date(y, m, i + 2), String(i + 1))
          )
    ).map((b) => ({ label: b.label, value: b.profit }));

    const byTitle: Record<
      string,
      {
        title: string;
        productId: string | null;
        revenue: number;
        sold: number;
        earned: number;
      }
    > = {};
    paidOrders.forEach((o) => {
      const title = o.product_title || "Product";
      const t = (byTitle[title] ||= {
        title,
        productId: o.product_id || null,
        revenue: 0,
        sold: 0,
        earned: 0,
      });
      t.revenue += amountOf(o);
      t.earned += payoutOf(o);
      t.sold += 1;
      if (!t.productId && o.product_id) t.productId = o.product_id;
    });
    const displayTopProducts = Object.values(byTitle)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4)
      .map((t) => {
        const p =
          (t.productId && products.find((x) => x.id === t.productId)) ||
          products.find(
            (x) => x.title?.toLowerCase() === t.title.toLowerCase()
          );
        return {
          id: p?.id || t.title,
          title: t.title,
          category: p?.category || "Other",
          sold: t.sold,
          price: t.revenue,
          perSale: Math.round(t.earned / t.sold),
          image: p?.image_url ?? undefined,
        };
      });

    const totalEarnings = total(paidOrders, amountOf);
    const totalProfit = total(paidOrders, payoutOf);
    const affiliateCommission = total(paidOrders, feeOf);

    // Available = profit minus paid + in-flight payouts (fixes double-request)
    const lockedPayouts = payouts
      .filter(
        (p) =>
          p.status === "paid" ||
          p.status === "requested" ||
          p.status === "processing"
      )
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const paidOut = payouts
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const availableBalance = Math.max(0, totalProfit - lockedPayouts);

    const leadStats = {
      total: leads.length,
      new: leads.filter((l) => l.status === "new").length,
      warm: leads.filter((l) => l.status === "warm").length,
      closed: leads.filter((l) => l.status === "closed").length,
    };
    const conversionRate = leads.length
      ? Math.round((paidOrders.length / leads.length) * 100)
      : null;
    const failedRate =
      orders.length > 0
        ? Math.round(
            ((failedOrders.length + refundedOrders.length) / orders.length) * 100
          )
        : 0;

    return {
      paidOrders,
      pendingOrders,
      failedOrders,
      refundedOrders,
      totalEarnings,
      totalProfit,
      affiliateCommission,
      availableBalance,
      paidOut,
      totalProductLikes: total(products, (p) => Number(p.likes || 0)),
      totalLikes: leads.length,
      newLeadsCount: leadStats.new + leadStats.warm,
      leadStats,
      conversionRate,
      failedRate,
      series,
      displayMonthly,
      displayTopProducts,
      change: {
        sales: pct(cur.sales, prev.sales),
        fee: pct(cur.fee, prev.fee),
        leads: pct(cur.leads, prev.leads),
      },
      kpis: [
        {
          label: "Sales this month",
          value: money(cur.sales),
          spark: series.map((d) => d.sales),
          delta: pct(cur.sales, prev.sales),
        },
        {
          label: "Paid orders",
          value: paidOrders.length,
          spark: series.map((d) => d.sales),
          delta: pct(cur.sales, prev.sales),
        },
        {
          label: "Average order",
          value: money(
            paidOrders.length
              ? Math.round(totalEarnings / paidOrders.length)
              : 0
          ),
          spark: series.map((d) => d.sales),
          delta: null,
        },
        {
          label: "Available",
          value: money(availableBalance),
          spark: series.map((d) => d.leads),
          delta: null,
        },
      ],
    };
  }, [orders, leads, products, payouts, salesRange, profitMode]);

  /* ---------- AI insights memo ---------- */
  const aiInsights = useMemo<AiInsight[]>(
    () => buildAiInsights(analytics, orders, products, payouts, store),
    [analytics, orders, products, payouts, store]
  );

  /* ---------- End-of-month summary ---------- */
  const monthlySummary = useMemo<MonthlySummary | null>(
    () => buildLastMonthSummary(orders, leads),
    [orders, leads]
  );

  const showMonthlySummary =
    !!monthlySummary && monthlySummary.monthKey !== dismissedMonthlyKey;

  function dismissMonthlySummary(): void {
    if (!monthlySummary) return;
    setDismissedMonthlyKey(monthlySummary.monthKey);
    try {
      localStorage.setItem(
        "sp_dismissed_monthly_summary",
        monthlySummary.monthKey
      );
    } catch {}
  }

  /* ================= USERS / VIP ================= */
  const allUsers = useMemo<AggregatedUser[]>(() => {
    const map = new Map<string, Omit<AggregatedUser, "isVip">>();
    const ensure = (email: string, when: string) => {
      const prev = map.get(email) || {
        email,
        name: email.split("@")[0].replace(/[._-]/g, " "),
        orders: 0,
        spent: 0,
        pending: 0,
        last: when,
      };
      if (new Date(when) > new Date(prev.last)) prev.last = when;
      map.set(email, prev);
      return prev;
    };
    orders.forEach((o) => {
      const email = (o.buyer_email || "customer@guest").toLowerCase();
      const u = ensure(email, o.created_at);
      u.orders += 1;
      if ((o.status || "paid") === "paid") u.spent += Number(o.amount || 0);
      if (o.status === "pending") u.pending += 1;
    });
    leads.forEach((l) => {
      const email = (l.visitor_email || "visitor@guest").toLowerCase();
      ensure(email, l.created_at);
    });
    return Array.from(map.values())
      .map((u) => ({ ...u, isVip: u.spent >= 15000 || u.orders >= 2 }))
      .sort((a, b) => b.spent - a.spent);
  }, [orders, leads]);

  const vipUsers = useMemo(
    () => allUsers.filter((u) => u.isVip),
    [allUsers]
  );

  /* ================= ACTIVITY ================= */
  const liveActivity = useMemo(() => {
    const list: Array<{
      id: string;
      icon: string;
      color: string;
      title: string;
      subject: string;
      right: string;
    }> = [];
    orders.slice(0, 4).forEach((o) => {
      list.push({
        id: `o-${o.id}`,
        icon: "fa-cart-shopping",
        color: "bg-emerald-500",
        title: "New sale",
        subject: o.product_title || "Product",
        right: `${money(o.amount)} • ${
          o.buyer_email?.split("@")[0] || "Customer"
        } • ${timeAgo(o.created_at)}`,
      });
    });
    leads.slice(0, 3).forEach((l) => {
      list.push({
        id: `l-${l.id}`,
        icon: "fa-heart",
        color: "bg-rose-500",
        title: "New like / lead",
        subject: l.visitor_email || "Visitor",
        right: timeAgo(l.created_at),
      });
    });
    products.slice(0, 2).forEach((p) => {
      list.push({
        id: `p-${p.id}`,
        icon: "fa-box",
        color: "bg-[#ff7a00]",
        title: "Product published",
        subject: p.title,
        right: timeAgo(p.created_at),
      });
    });
    return list.slice(0, 4);
  }, [orders, leads, products]);

  const communityMessages = useMemo(() => {
    return leads.slice(0, 3).map((l, idx) => ({
      name: (l.visitor_email || "Visitor").split("@")[0],
      role:
        l.status === "warm"
          ? "VIP"
          : l.status === "closed"
          ? "Customer"
          : "Affiliate",
      time: timeAgo(l.created_at),
      text:
        l.status === "closed"
          ? "Converted to a customer"
          : "Showed interest in your store",
      color: AVATAR_COLORS[idx % AVATAR_COLORS.length],
    }));
  }, [leads]);

  /* ================= AI ASK (unified search bar) ================= */
  async function handleAskAi(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    setAiAsking(true);
    setAiAnswer("");
    try {
      const contextPrompt = `You are SmartPick dashboard assistant. Here is store data: totalEarnings=${analytics.totalEarnings}, paidOrders=${analytics.paidOrders.length}, pendingOrders=${analytics.pendingOrders.length}, failedOrders=${analytics.failedOrders.length}, leads=${analytics.leadStats.total}, availableBalance=${analytics.availableBalance}, conversionRate=${analytics.conversionRate ?? 0}%, failedRate=${analytics.failedRate}%, products=${products.length}. User question: ${q}. Answer with 2-4 concise sentences and 1 actionable fix.`;
      const remote = await askRemoteAi(contextPrompt);
      if (remote) {
        setAiAnswer(remote.trim());
        return;
      }
      const lower = q.toLowerCase();
      if (
        lower.includes("sale") ||
        lower.includes("revenue") ||
        lower.includes("failed")
      ) {
        setAiAnswer(
          `You have ${analytics.paidOrders.length} paid, ${analytics.pendingOrders.length} pending, and ${analytics.failedOrders.length} failed orders (${analytics.failedRate}% bad rate). Fix: open All Orders, filter failed, and follow up with buyers before marking them paid.`
        );
      } else if (lower.includes("lead") || lower.includes("convert")) {
        setAiAnswer(
          `You have ${analytics.leadStats.total} leads (${
            analytics.leadStats.warm
          } warm) and ${analytics.conversionRate ?? 0}% lead→paid conversion. Fix: send your storefront link ${storeUrl} to warm leads on WhatsApp.`
        );
      } else if (
        lower.includes("payout") ||
        lower.includes("money") ||
        lower.includes("balance")
      ) {
        setAiAnswer(
          `Available balance is ${money(
            analytics.availableBalance
          )} after subtracting paid/requested payouts. Fix: request payout from the orange Total Earnings card when above ₦100.`
        );
      } else {
        const top = aiInsights[0];
        setAiAnswer(
          `${top.title}. ${top.body}${
            top.action ? ` Next: ${top.action}.` : ""
          }`
        );
      }
    } finally {
      setAiAsking(false);
    }
  }

  /* ================= ACTIONS ================= */
  function resetProductForm(): void {
    setNewTitle("");
    setNewDesc("");
    setNewPrice("");
    setNewCategory("digital");
    setNewStock("");
    setImageFile(null);
    setImageUrlInput("");
  }

  async function handleAddProduct(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const shop = await requireStore();
    if (!shop) return;
    if (!newTitle.trim() || Number(newPrice) < 100) {
      fireToast("Enter title and valid price (min ₦100)");
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl: string | null = imageUrlInput.trim() || null;
      if (imageFile) {
        const ext = imageFile.name.split(".").pop() || "jpg";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("product-images")
          .upload(path, imageFile, { upsert: true });
        if (upErr) {
          throw new Error(
            `Image upload failed: ${upErr.message}. Make sure the "product-images" bucket exists and is public.`
          );
        }
        const { data: pub } = supabase.storage
          .from("product-images")
          .getPublicUrl(path);
        finalImageUrl = pub.publicUrl;
      }

      const { data: inserted, error: insErr } = await safeQuery(() =>
        supabase
          .from("products")
          .insert({
            store_id: shop.id,
            title: newTitle.trim(),
            description: newDesc.trim(),
            price: Number(newPrice),
            category: newCategory,
            stock: newStock ? Number(newStock) : null,
            image_url: finalImageUrl,
            status: "active",
          })
          .select()
          .single()
      );
      if (insErr) throw new Error(insErr.message);
      if (!inserted) throw new Error("No product returned");

      setProducts((p) => [inserted as Product, ...p]);
      setProductModal(false);
      resetProductForm();
      fireToast("Product published");
    } catch (err) {
      fireToast(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddOrder(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const shop = await requireStore();
    if (!shop) return;
    const amt = Number(ordAmount);
    if (!ordCustomer.trim()) {
      fireToast("Buyer email is required");
      return;
    }
    if (!amt || amt < 100) {
      fireToast("Enter valid amount (min ₦100)");
      return;
    }

    const payout = Math.round(amt * 0.8);
    const fee = amt - payout;

    try {
      const payload: Record<string, unknown> = {
        store_id: shop.id,
        buyer_email: ordCustomer.trim().toLowerCase(),
        product_title: ordProduct.trim() || "Order",
        amount: amt,
        seller_payout: payout,
        platform_fee: fee,
        status: ordStatus,
      };
      if (ordProductId) payload.product_id = ordProductId;

      const { data: inserted, error: insErr } = await safeQuery(() =>
        supabase.from("orders").insert(payload).select().single()
      );
      if (insErr) throw new Error(insErr.message);
      if (!inserted) throw new Error("No order returned");

      setOrders((o) => [inserted as Order, ...o]);
      setOrderModal(false);
      setOrdCustomer("");
      setOrdProduct("");
      setOrdProductId("");
      setOrdAmount("");
      setOrdStatus("pending");
      fireToast("Order recorded");
    } catch (err) {
      fireToast(err instanceof Error ? err.message : "Failed to save order");
    }
  }

  async function handleLogLike(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const shop = await requireStore();
    if (!shop) return;
    if (!likeEmail.trim()) {
      fireToast("Enter visitor email");
      return;
    }
    try {
      const { data: inserted, error: insErr } = await safeQuery(() =>
        supabase
          .from("leads")
          .insert({
            store_id: shop.id,
            visitor_email: likeEmail.trim().toLowerCase(),
            status: likeStatus,
          })
          .select()
          .single()
      );
      if (insErr) throw new Error(insErr.message);
      if (!inserted) throw new Error("No lead returned");
      setLeads((l) => [inserted as Lead, ...l]);
      setLikeModal(false);
      setLikeEmail("");
      fireToast("Like / Lead logged");
    } catch (err) {
      fireToast(err instanceof Error ? err.message : "Failed to save lead");
    }
  }

  async function updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Promise<void> {
    const { error: upErr } = await safeQuery(() =>
      supabase.from("orders").update({ status }).eq("id", orderId)
    );
    if (upErr) {
      fireToast(upErr.message);
      return;
    }
    setOrders((list) =>
      list.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    fireToast(`Order marked ${status}`);
  }

  async function deleteProduct(id: string): Promise<void> {
    const { error: delErr } = await safeQuery(() =>
      supabase.from("products").delete().eq("id", id)
    );
    if (delErr) {
      fireToast(delErr.message);
      return;
    }
    setProducts((list) => list.filter((x) => x.id !== id));
    setConfirmDelete(null);
    fireToast("Product deleted");
  }

  async function handlePayout(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const shop = await requireStore();
    if (!shop) return;
    const amt = Number(payoutAmount);
    if (!amt || amt < 100) {
      fireToast("Enter valid amount (min ₦100)");
      return;
    }
    if (amt > analytics.availableBalance) {
      fireToast(
        `Amount exceeds available balance (${money(
          analytics.availableBalance
        )})`
      );
      return;
    }

    setPayingOut(true);
    try {
      const { data: inserted, error: insErr } = await safeQuery(() =>
        supabase
          .from("payouts")
          .insert({ store_id: shop.id, amount: amt, status: "requested" })
          .select()
          .single()
      );
      if (insErr) throw new Error(insErr.message);
      if (!inserted) throw new Error("No payout returned");
      setPayouts((p) => [inserted as Payout, ...p]);
      setPayoutAmount("");
      setPayoutModal(false);
      fireToast("Payout requested — you'll be notified when processed");
    } catch (err) {
      fireToast(
        err instanceof Error
          ? err.message
          : "Payouts are not connected yet. Nothing was sent."
      );
    } finally {
      setPayingOut(false);
    }
  }

  /* ================= RENDER ================= */
  return (
    <div className="h-screen overflow-hidden bg-[#070b12] text-slate-100 font-sans flex">
      <TopBar active={pending} />
      <style>{`
        main > * { animation: spFade .3s ease-out; }
        @keyframes spFade { from { opacity: 0 } }
        main { font-variant-numeric: tabular-nums; }
        button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #ff7a00; outline-offset: 2px; }
        /* Keep the big search input clean: no orange border ring */
        .sp-search-input:focus,
        .sp-search-input:focus-visible {
          outline: none !important;
          box-shadow: none !important;
          border-color: transparent !important;
        }
        @media (max-width: 640px) { input, select, textarea { font-size: 16px !important; } }
        @media (prefers-reduced-motion: reduce) { main > * { animation: none; } }
        .sp-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .sp-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,.22); border-radius: 999px; }
        .sp-scroll::-webkit-scrollbar-track { background: transparent; }
      `}</style>

      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside
        className={`hidden md:flex flex-col h-screen sticky top-0 z-40 transition-all duration-300 flex-shrink-0 border-r border-white/[0.06] ${
          sidebarCollapsed
            ? "w-[76px] items-center bg-[#0b1018] px-2 py-4"
            : "w-[280px] bg-[#0b1018] px-4 py-4"
        }`}
      >
        {!sidebarCollapsed ? (
          <>
            {/* Brand + collapse */}
            <div className="w-full pb-4 border-b border-white/[0.06] flex items-center justify-between">
              <button
                type="button"
                onClick={onBack}
                className="font-extrabold text-lg tracking-tight text-white"
              >
                Smart<span className="text-[#ff7a00]">Pick</span>
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                title="Mini icon mode"
                aria-label="Mini icon mode"
                className="w-10 h-10 rounded-xl bg-white/[0.05] text-slate-300 grid place-items-center hover:text-white text-base"
              >
                <i className="fa-solid fa-angles-left" />
              </button>
            </div>

            {/* Account row */}
            <div className="w-full py-4 border-b border-white/[0.06] flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#ff7a00] to-[#10b981] text-white font-extrabold text-sm grid place-items-center flex-shrink-0">
                {initialsOf(displayName)}
              </div>
              <div className="min-w-0 flex-1">
                <b className="block text-sm font-extrabold text-white truncate capitalize">
                  {displayName}
                </b>
                <span className="block text-[11px] text-slate-400 truncate">
                  {store?.slug ? `@${store.slug}` : "My Account"}
                </span>
              </div>
              <i className="fa-solid fa-chevron-down text-xs text-slate-500" />
            </div>

            {/* Scrollable menu */}
            <div className="sp-scroll w-full overflow-y-auto flex-1 pt-4 pb-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 pb-3 px-1">
                Menu
              </div>
              <nav className="space-y-1.5">
                {SIDEBAR_ITEMS.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      title={item.label}
                      className={`w-full flex items-center gap-3.5 rounded-xl text-sm font-semibold transition px-3.5 py-3.5 ${
                        active
                          ? "bg-[#ff7a00]/15 text-white border border-[#ff7a00]/40"
                          : "text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent"
                      }`}
                    >
                      <i
                        className={`fa-solid ${item.icon} text-lg w-6 text-center ${
                          active ? "text-[#ff7a00]" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.id === "pending" &&
                        analytics.pendingOrders.length > 0 && (
                          <span className="ml-auto w-2.5 h-2.5 rounded-full bg-[#0ea5e9]" />
                        )}
                    </button>
                  );
                })}

                <div className="my-3 border-t border-white/[0.06]" />

                {[
                  {
                    label: "Add Product",
                    icon: "fa-plus",
                    onClick: () => setProductModal(true),
                  },
                  {
                    label: "Record Order",
                    icon: "fa-cart-plus",
                    onClick: () => setOrderModal(true),
                  },
                  {
                    label: "Log Like / Lead",
                    icon: "fa-heart",
                    onClick: () => setLikeModal(true),
                  },
                  {
                    label: "Share Store",
                    icon: "fa-share-nodes",
                    onClick: shareStore,
                  },
                ].map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={b.onClick}
                    className="w-full flex items-center gap-3.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/[0.06] hover:text-white transition px-3.5 py-3.5"
                  >
                    <i
                      className={`fa-solid ${b.icon} text-lg w-6 text-center text-slate-400`}
                    />
                    <span>{b.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="w-full pt-3 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/[0.06] hover:text-white transition px-3.5 py-3.5"
              >
                <i className="fa-solid fa-power-off text-lg w-6 text-center text-slate-400" />
                <span>Log Out</span>
              </button>
            </div>
          </>
        ) : (
          /* ---- Mini rail ---- */
          <>
            <div className="w-full flex flex-col items-center pb-4 border-b border-white/[0.06]">
              <button
                type="button"
                onClick={onBack}
                className="font-extrabold text-xl text-[#ff7a00]"
                title="SmartPick"
              >
                S
              </button>
            </div>
            <div
              className="w-11 h-11 rounded-full bg-gradient-to-br from-[#ff7a00] to-[#10b981] text-white font-extrabold text-sm grid place-items-center my-4"
              title={displayName}
            >
              {initialsOf(displayName)}
            </div>
            <div className="sp-scroll w-full overflow-y-auto flex-1 pt-2 pb-2">
              <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-500 text-center pb-2">
                Menu
              </div>
              <nav className="flex flex-col items-center gap-1.5">
                {SIDEBAR_ITEMS.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      title={item.label}
                      aria-label={item.label}
                      className={`relative w-12 h-12 rounded-xl grid place-items-center transition text-lg ${
                        active
                          ? "bg-[#ff7a00]/15 text-[#ff7a00] border border-[#ff7a00]/40"
                          : "text-slate-400 hover:bg-white/[0.06] hover:text-white border border-transparent"
                      }`}
                    >
                      <i className={`fa-solid ${item.icon}`} />
                      {item.id === "pending" &&
                        analytics.pendingOrders.length > 0 && (
                          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#0ea5e9]" />
                        )}
                    </button>
                  );
                })}

                <div className="w-8 my-3 border-t border-white/[0.06]" />

                {[
                  {
                    label: "Add Product",
                    icon: "fa-plus",
                    onClick: () => setProductModal(true),
                  },
                  {
                    label: "Record Order",
                    icon: "fa-cart-plus",
                    onClick: () => setOrderModal(true),
                  },
                  {
                    label: "Log Like / Lead",
                    icon: "fa-heart",
                    onClick: () => setLikeModal(true),
                  },
                  {
                    label: "Share Store",
                    icon: "fa-share-nodes",
                    onClick: shareStore,
                  },
                ].map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={b.onClick}
                    title={b.label}
                    aria-label={b.label}
                    className="w-12 h-12 rounded-xl grid place-items-center text-slate-400 hover:bg-white/[0.06] hover:text-white transition text-lg"
                  >
                    <i className={`fa-solid ${b.icon}`} />
                  </button>
                ))}
              </nav>
            </div>
            <div className="w-full pt-3 border-t border-white/[0.06] flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Full sidebar"
                aria-label="Full sidebar"
                className="w-12 h-12 rounded-xl grid place-items-center text-slate-300 hover:bg-white/[0.06] hover:text-white transition text-lg"
              >
                <i className="fa-solid fa-angles-right" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Log Out"
                aria-label="Log Out"
                className="w-12 h-12 rounded-xl grid place-items-center text-slate-300 hover:bg-white/[0.06] hover:text-white transition text-lg"
              >
                <i className="fa-solid fa-power-off" />
              </button>
            </div>
          </>
        )}
      </aside>

      {/* ================= MAIN COLUMN ================= */}
      <div className="flex-1 min-w-0 h-screen overflow-y-auto sp-scroll">
        <header className="sticky top-0 z-30 bg-[#070b12]/90 backdrop-blur-md border-b border-white/[0.06] px-4 sm:px-6 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="md:hidden w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 grid place-items-center text-slate-200"
          >
            <i className="fa-solid fa-bars text-base" />
          </button>

          {/* ---------- UNIFIED SEARCH + AI BAR (no orange border) ---------- */}
          <form
            onSubmit={handleAskAi}
            className="flex-1 min-w-0 max-w-2xl"
            role="search"
          >
            <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-xl px-4 h-12">
              <i className="fa-solid fa-magnifying-glass text-slate-500 text-sm" />
              <input
                value={search}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setSearch(e.target.value)
                }
                placeholder="Search products, orders, buyers… or ask AI a question"
                aria-label="Search or ask AI"
                className="sp-search-input flex-1 min-w-0 bg-transparent border-0 text-sm outline-none text-slate-200 placeholder:text-slate-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setAiAnswer("");
                  }}
                  aria-label="Clear search"
                  className="w-7 h-7 rounded-full bg-white/[0.06] text-slate-400 grid place-items-center hover:text-white text-xs"
                >
                  <i className="fa-solid fa-xmark" />
                </button>
              )}
              <button
                type="submit"
                disabled={aiAsking || !search.trim()}
                aria-label="Ask AI"
                title="Ask AI"
                className="h-9 px-3 rounded-lg bg-[#ff7a00] hover:bg-[#ff8a1f] text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-40 transition flex-shrink-0"
              >
                <i className="fa-solid fa-wand-magic-sparkles text-[0.7rem]" />
                <span className="hidden sm:inline">
                  {aiAsking ? "Thinking…" : "Ask AI"}
                </span>
              </button>
            </div>
          </form>

          <button
            type="button"
            onClick={copyStoreLink}
            title={storeUrl}
            aria-label={`Copy public store link ${storeUrl}`}
            className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-bold text-slate-300 hover:border-[#ff7a00]/50 hover:text-white transition max-w-[260px]"
          >
            <i className="fa-solid fa-store text-[#ff7a00] text-[0.75rem]" />
            <span className="truncate">
              {store?.slug
                ? `${ORIGIN.replace(/^https?:\/\//, "")}/@${store.slug}`
                : "Public store"}
            </span>
            <i className="fa-regular fa-copy text-[0.75rem] text-slate-500" />
          </button>

          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff7a00] to-[#10b981] text-white font-extrabold text-xs grid place-items-center flex-shrink-0">
            {initialsOf(displayName)}
          </div>
        </header>

        {/* AI answer banner (appears under header when there is an answer) */}
        {aiAnswer && (
          <div className="px-4 sm:px-6 pt-4">
            <div className="max-w-2xl ml-auto rounded-2xl bg-[#ff7a00]/10 border border-[#ff7a00]/40 px-4 py-3 text-sm text-orange-100 relative">
              <button
                type="button"
                onClick={() => setAiAnswer("")}
                aria-label="Dismiss AI answer"
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/[0.06] text-slate-300 grid place-items-center hover:text-white text-[10px]"
              >
                <i className="fa-solid fa-xmark" />
              </button>
              <div className="flex items-start gap-2 pr-6">
                <i className="fa-solid fa-wand-magic-sparkles text-[#ff7a00] mt-0.5" />
                <p className="leading-relaxed">{aiAnswer}</p>
              </div>
            </div>
          </div>
        )}

        {/* ================= MAIN CONTENT ================= */}
        <main className="p-4 sm:p-6 space-y-5 max-w-[1600px] w-full mx-auto pb-10">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold px-4 py-3 rounded-2xl flex justify-between items-center gap-2">
              <span className="truncate">{error}</span>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-3 py-1 rounded-full bg-rose-600 text-white text-[0.7rem] flex-shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* ================= SUMMARY ================= */}
          {!pending && activeTab === "summary" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-[28px] font-extrabold tracking-tight text-white truncate">
                    Good morning, {displayName.split(" ")[0]}! 👋
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Here&apos;s your store overview for today
                  </p>
                </div>
                {/* Desktop actions — hidden on mobile, in sidebar there */}
                <div className="hidden sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={shareStore}
                    className="px-4 py-2 rounded-full bg-white/[0.05] border border-white/10 text-xs font-bold text-slate-200 hover:text-white inline-flex items-center gap-2"
                  >
                    <i className="fa-solid fa-share-nodes text-[#ff7a00]" /> Share
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayoutModal(true)}
                    className="px-4 py-2 rounded-full bg-[#ff7a00] hover:bg-[#ff8a1f] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md shadow-orange-950/30 transition"
                  >
                    <i className="fa-solid fa-wallet text-[0.75rem]" /> View
                    Payout
                  </button>
                </div>
              </div>

              {/* ================= END-OF-MONTH AI SUMMARY ================= */}
              {showMonthlySummary && monthlySummary && (
                <div
                  className={`relative rounded-2xl p-4 sm:p-5 border shadow-[0_2px_10px_rgba(0,0,0,0.25)] ${
                    monthlySummary.grade === "excellent"
                      ? "bg-emerald-500/[0.08] border-emerald-500/40"
                      : monthlySummary.grade === "good"
                      ? "bg-emerald-500/[0.06] border-emerald-500/30"
                      : monthlySummary.grade === "steady"
                      ? "bg-amber-400/[0.07] border-amber-400/40"
                      : monthlySummary.grade === "weak"
                      ? "bg-rose-500/[0.08] border-rose-500/40"
                      : "bg-white/[0.03] border-white/10"
                  }`}
                >
                  <button
                    type="button"
                    onClick={dismissMonthlySummary}
                    aria-label="Dismiss monthly summary"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/[0.06] text-slate-300 grid place-items-center hover:text-white text-xs"
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                  <div className="flex items-start gap-3 pr-8">
                    <span
                      className={`w-11 h-11 rounded-xl grid place-items-center flex-shrink-0 text-lg ${
                        monthlySummary.grade === "excellent"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : monthlySummary.grade === "good"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : monthlySummary.grade === "steady"
                          ? "bg-amber-400/15 text-amber-300"
                          : monthlySummary.grade === "weak"
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-white/[0.06] text-slate-300"
                      }`}
                    >
                      <i
                        className={`fa-solid ${
                          monthlySummary.grade === "excellent"
                            ? "fa-trophy"
                            : monthlySummary.grade === "good"
                            ? "fa-thumbs-up"
                            : monthlySummary.grade === "steady"
                            ? "fa-chart-line"
                            : monthlySummary.grade === "weak"
                            ? "fa-triangle-exclamation"
                            : "fa-circle-info"
                        }`}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/10">
                          End-of-Month AI Summary
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">
                          {monthlySummary.monthLabel}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-white mt-1.5">
                        {monthlySummary.headline}
                      </h3>
                      <ul className="mt-2 space-y-1 text-[12px] text-slate-300">
                        {monthlySummary.bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <i className="fa-solid fa-circle text-[4px] mt-1.5 text-slate-500" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 text-[12px] text-slate-200 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 flex items-start gap-2">
                        <i className="fa-solid fa-lightbulb text-[#ff7a00] mt-0.5" />
                        <span>
                          <b className="text-white">Next step: </b>
                          {monthlySummary.nextStep}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= AI INSIGHTS PANEL ================= */}
              <div className={cardCls}>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#ff7a00]/15 text-[#ff7a00] grid place-items-center flex-shrink-0">
                      <i className="fa-solid fa-wand-magic-sparkles text-base" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-white">
                        AI Insights
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Free, offline analysis of your live store data
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Free
                  </span>
                </div>
                <div className="space-y-2">
                  {aiInsights.map((ins, idx) => {
                    const tone =
                      ins.level === "alert"
                        ? "border-rose-500/40 bg-rose-500/[0.08]"
                        : ins.level === "warn"
                        ? "border-amber-400/40 bg-amber-400/[0.08]"
                        : "border-emerald-500/40 bg-emerald-500/[0.08]";
                    const icon =
                      ins.level === "alert"
                        ? "fa-triangle-exclamation text-rose-300"
                        : ins.level === "warn"
                        ? "fa-circle-exclamation text-amber-300"
                        : "fa-circle-check text-emerald-300";
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border ${tone} px-3.5 py-3 flex items-start gap-2.5`}
                      >
                        <i className={`fa-solid ${icon} mt-0.5 text-sm`} />
                        <div className="min-w-0 flex-1">
                          <b className="block text-xs font-extrabold text-white">
                            {ins.title}
                          </b>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                            {ins.body}
                          </p>
                        </div>
                        {ins.action && ins.tab && (
                          <button
                            type="button"
                            onClick={() => setActiveTab(ins.tab as string)}
                            className="px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-extrabold text-slate-200 hover:text-white hover:border-[#ff7a00]/50 transition flex-shrink-0"
                          >
                            {ins.action}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {analytics.kpis.map((k, i) => {
                  const chip =
                    i === 0
                      ? "bg-[#ff7a00]/15 text-[#ff7a00]"
                      : i === 1
                      ? "bg-emerald-500/15 text-emerald-300"
                      : i === 2
                      ? "bg-sky-500/15 text-sky-300"
                      : "bg-rose-500/15 text-rose-300";
                  const icon =
                    i === 0
                      ? "fa-chart-column"
                      : i === 1
                      ? "fa-bag-shopping"
                      : i === 2
                      ? "fa-calculator"
                      : "fa-wallet";
                  return (
                    <div key={k.label} className={cardCls}>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-10 h-10 rounded-xl ${chip} grid place-items-center`}
                        >
                          <i className={`fa-solid ${icon} text-base`} />
                        </span>
                        {k.delta !== null && <Delta value={k.delta} />}
                      </div>
                      <span className="block text-xs text-slate-400 mt-3">
                        {k.label}
                      </span>
                      <b className="block text-lg sm:text-2xl font-extrabold text-white mt-0.5 truncate">
                        {k.value}
                      </b>
                      <div className="mt-1 -mb-1 opacity-80">
                        <Sparkline values={k.spark} height={22} color="#ff7a00" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Storefront link — kept on mobile because it's the main thing to copy */}
              <div className={cardCls}>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#ff7a00]/15 text-[#ff7a00] grid place-items-center flex-shrink-0">
                      <i className="fa-solid fa-store text-base" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-white">
                        Storefront link
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Share on WhatsApp, TikTok, X or your bio.
                      </p>
                    </div>
                  </div>
                  <a
                    href={store?.slug ? `/@${store.slug}` : "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 flex-shrink-0"
                  >
                    Open{" "}
                    <i className="fa-solid fa-arrow-up-right-from-square text-[0.6rem]" />
                  </a>
                </div>
                <div className="flex items-stretch gap-2">
                  <div className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#070b12] border border-white/10 text-xs sm:text-sm font-mono text-slate-300 truncate">
                    {storeUrl}
                  </div>
                  <button
                    type="button"
                    onClick={copyStoreLink}
                    disabled={!store?.slug}
                    className="px-4 rounded-xl bg-[#ff7a00] hover:bg-[#ff8a1f] text-white text-xs font-extrabold inline-flex items-center gap-2 disabled:opacity-50 transition flex-shrink-0"
                  >
                    <i className="fa-regular fa-copy" /> Copy
                  </button>
                </div>
              </div>

              {/* Performance + Online */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className={`${cardCls} lg:col-span-8`}>
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-1">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">
                        Performance
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Sales growth &amp; leads
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-bold">
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <span className="w-2 h-2 rounded-full bg-[#ff7a00]" />
                        Sales
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        Leads
                      </span>
                      <select
                        value={salesRange}
                        onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                          setSalesRange(e.target.value)
                        }
                        aria-label="Sales range"
                        className="px-2.5 py-1 rounded-full bg-[#0b1018] border border-white/10 text-[10px] font-bold text-slate-300 outline-none"
                      >
                        <option value="Last 6 Months">Last 6 Months</option>
                        <option value="Last 12 Months">Last 12 Months</option>
                      </select>
                    </div>
                  </div>
                  <AreaChart
                    ariaLabel="Sales and leads trend"
                    height={180}
                    data={analytics.series as unknown as ChartDatum[]}
                    keys={[
                      ["sales", "#ff7a00"],
                      ["leads", "#10b981"],
                    ]}
                  />
                </div>

                <div className="lg:col-span-4 flex flex-col gap-4">
                  <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-[#0f3d2e] via-[#0c2a23] to-[#0b1018] border border-emerald-500/30 shadow-lg">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      Online Now
                    </div>
                    <div className="flex items-end justify-between mt-2">
                      <b className="text-4xl font-black leading-none">
                        {analytics.newLeadsCount + analytics.paidOrders.length}
                      </b>
                      <div className="flex -space-x-2">
                        {[0, 1, 2, 3].map((n) => (
                          <span
                            key={n}
                            className={`w-7 h-7 rounded-full ${
                              AVATAR_COLORS[n]
                            } border-2 border-[#0b1018] text-[10px] font-extrabold grid place-items-center text-white`}
                          >
                            {String.fromCharCode(65 + n)}
                          </span>
                        ))}
                        <span className="w-7 h-7 rounded-full bg-[#ff7a00] border-2 border-[#0b1018] text-[10px] font-extrabold grid place-items-center text-white">
                          +
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-emerald-200/80 mt-2">
                      Active leads &amp; orders
                    </p>
                  </div>

                  <div className={cardCls}>
                    <h3 className="text-sm font-extrabold text-white mb-3">
                      Funnel
                    </h3>
                    <div className="space-y-3 text-xs">
                      {[
                        {
                          label: "Leads",
                          value: analytics.totalLikes,
                          pct: 100,
                          bar: "bg-[#ff7a00]",
                          chip: "bg-[#ff7a00]/15 text-[#ff7a00]",
                          icon: "fa-users",
                        },
                        {
                          label: "Warm",
                          value:
                            analytics.leadStats.warm + analytics.leadStats.new,
                          pct: analytics.totalLikes
                            ? Math.round(
                                ((analytics.leadStats.warm +
                                  analytics.leadStats.new) /
                                  analytics.totalLikes) *
                                  100
                              )
                            : 0,
                          bar: "bg-emerald-400",
                          chip: "bg-emerald-500/15 text-emerald-300",
                          icon: "fa-heart",
                        },
                        {
                          label: "Paid",
                          value: analytics.paidOrders.length,
                          pct: analytics.totalLikes
                            ? Math.min(
                                100,
                                Math.round(
                                  (analytics.paidOrders.length /
                                    analytics.totalLikes) *
                                    100
                                )
                              )
                            : analytics.paidOrders.length > 0
                            ? 100
                            : 0,
                          bar: "bg-sky-400",
                          chip: "bg-sky-500/15 text-sky-300",
                          icon: "fa-circle-check",
                        },
                      ].map((row) => (
                        <div key={row.label} className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 rounded-lg ${row.chip} grid place-items-center flex-shrink-0`}
                          >
                            <i className={`fa-solid ${row.icon} text-sm`} />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-300 font-semibold">
                                {row.label}
                              </span>
                              <b className="text-slate-100">
                                {row.value}
                                <span className="text-slate-500 font-semibold">
                                  {" "}
                                  · {row.pct}%
                                </span>
                              </b>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/[0.06] mt-1 overflow-hidden">
                              <div
                                className={`h-full ${row.bar}`}
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Earnings orange card + charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 relative bg-gradient-to-br from-[#ff8a1f] via-[#ff7a00] to-[#e06500] text-white rounded-[22px] p-5 overflow-hidden shadow-xl shadow-orange-950/30 flex flex-col justify-between min-h-[220px]">
                  <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full border border-white/15 pointer-events-none" />
                  <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full border border-white/15 pointer-events-none" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-white/20 font-extrabold">
                        ▲ {Math.max(0, analytics.change.sales ?? 0)}%
                      </span>
                      <span className="text-white/85">vs last month</span>
                    </div>
                    <div className="mt-4 text-3xl sm:text-[2.25rem] font-black tracking-tight leading-none break-words">
                      {money(analytics.totalEarnings)}
                    </div>
                    <p className="text-[11px] text-white/80 mt-1">
                      Total Earnings
                    </p>
                  </div>

                  <div className="relative z-10 pt-3 border-t border-white/20 flex items-center justify-between gap-2 text-[0.72rem] font-extrabold">
                    <span>Available: {money(analytics.availableBalance)}</span>
                    <button
                      type="button"
                      onClick={() => setPayoutModal(true)}
                      className="px-3 py-1.5 rounded-full bg-[#0b1018] text-white text-[0.7rem] inline-flex items-center gap-1.5 hover:bg-[#111827] transition"
                    >
                      View Payout{" "}
                      <i className="fa-solid fa-arrow-right text-[0.6rem]" />
                    </button>
                  </div>
                </div>

                <div
                  className={`${cardCls} lg:col-span-5 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">
                        Affiliate Commission
                      </h3>
                      <p className="text-[11px] text-slate-400">All time</p>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <b className="text-2xl font-extrabold text-white">
                        {money(analytics.affiliateCommission)}
                      </b>
                      <Delta value={analytics.change.fee} />
                    </div>
                  </div>
                  <AreaChart
                    ariaLabel="Affiliate commission trend"
                    height={150}
                    data={analytics.series.map((d) => ({
                      label: d.label,
                      value: d.fee,
                    }))}
                    keys={[["value", "#0ea5e9"]]}
                  />
                </div>

                <div
                  className={`${cardCls} lg:col-span-3 flex flex-col justify-between`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold mr-auto text-white">
                      Monthly Profit
                    </h3>
                    <select
                      value={profitMode}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                        setProfitMode(e.target.value)
                      }
                      aria-label="Profit mode"
                      className="px-3 py-1 rounded-full bg-[#ff7a00] text-white text-[10px] font-extrabold outline-none"
                    >
                      <option value="Yearly">Yearly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                  <AreaChart
                    ariaLabel="Monthly profit"
                    height={150}
                    data={analytics.displayMonthly}
                    keys={[["value", "#10b981"]]}
                  />
                </div>
              </div>

              {/* Conversion + Quality */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className={`${cardCls} md:col-span-8`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold text-white">
                      Conversion Funnel
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      {analytics.conversionRate !== null
                        ? `${analytics.conversionRate}% lead→paid`
                        : "No leads yet"}
                    </span>
                  </div>
                  {(() => {
                    const stages = [
                      {
                        label: "New leads",
                        value: analytics.leadStats.new,
                        color: "bg-slate-500",
                      },
                      {
                        label: "Warm leads",
                        value: analytics.leadStats.warm,
                        color: "bg-amber-400",
                      },
                      {
                        label: "Converted",
                        value: analytics.leadStats.closed,
                        color: "bg-emerald-500",
                      },
                      {
                        label: "Paid orders",
                        value: analytics.paidOrders.length,
                        color: "bg-[#ff7a00]",
                      },
                    ];
                    const max = Math.max(...stages.map((s) => s.value), 1);
                    return (
                      <div className="space-y-3">
                        {stages.map((s) => (
                          <div
                            key={s.label}
                            className="flex items-center gap-3 text-xs"
                          >
                            <span className="w-24 text-slate-400 font-semibold">
                              {s.label}
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-white/[0.06] overflow-hidden">
                              <div
                                className={`h-full ${s.color}`}
                                style={{ width: `${(s.value / max) * 100}%` }}
                              />
                            </div>
                            <b className="w-10 text-right text-slate-200">
                              {s.value}
                            </b>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                <div className={`${cardCls} md:col-span-4`}>
                  <h3 className="text-sm font-extrabold mb-3 text-white">
                    Quality
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Conversion rate</span>
                        <b className="text-slate-200">
                          {analytics.conversionRate === null
                            ? "—"
                            : `${analytics.conversionRate}%`}
                        </b>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Paid orders ÷ leads
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">
                          Failed / refunded
                        </span>
                        <b className="text-slate-200">{analytics.failedRate}%</b>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Of all {orders.length} orders
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Product likes</span>
                        <b className="text-slate-200">
                          {analytics.totalProductLikes}
                        </b>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Separate from leads
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop-only detail panels */}
              <div className="hidden md:grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
                <div className={`${cardCls} xl:col-span-5`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold text-white">
                      Top Selling Products
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("products")}
                      className="text-[11px] font-bold text-[#ff7a00] hover:text-[#ff8a1f] inline-flex items-center gap-1"
                    >
                      View All{" "}
                      <i className="fa-solid fa-arrow-right text-[0.6rem]" />
                    </button>
                  </div>
                  {analytics.displayTopProducts.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-xs text-slate-500 mb-3">
                        Add products or orders to see top sellers.
                      </p>
                      <button
                        type="button"
                        onClick={() => setProductModal(true)}
                        className="px-3 py-1.5 rounded-full bg-[#ff7a00] text-white text-[11px] font-bold"
                      >
                        Add Product
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {analytics.displayTopProducts.map((p, idx) => (
                        <div
                          key={p.id || idx}
                          className="flex items-center gap-3"
                        >
                          {p.image && !brokenImages[p.id] ? (
                            <img
                              src={p.image}
                              alt={p.title}
                              onError={() =>
                                setBrokenImages((b) => ({
                                  ...b,
                                  [p.id]: true,
                                }))
                              }
                              className="w-11 h-11 rounded-xl object-cover flex-shrink-0 bg-white/[0.05]"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-[#ff7a00]/15 text-[#ff7a00] grid place-items-center flex-shrink-0">
                              <i className="fa-solid fa-box text-sm" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <b className="block text-xs text-white truncate">
                              {p.title}
                            </b>
                            <span className="text-[10px] text-slate-400">
                              {p.category} • {p.sold} sold
                            </span>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <b className="block text-xs text-white">
                              {money(p.price)}
                            </b>
                            <span className="text-[10px] font-bold text-emerald-300">
                              You earn {money(p.perSale)}/sale
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`${cardCls} xl:col-span-4`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold text-white">
                      Recent Orders
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-[11px] font-bold text-[#ff7a00] hover:text-[#ff8a1f] inline-flex items-center gap-1"
                    >
                      View All{" "}
                      <i className="fa-solid fa-arrow-right text-[0.6rem]" />
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-xs text-slate-500 mb-3">
                        No orders yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => setOrderModal(true)}
                        className="px-3 py-1.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold"
                      >
                        Record Order
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 4).map((o, idx) => {
                        const status = o.status || "paid";
                        return (
                          <div key={o.id} className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full ${
                                AVATAR_COLORS[idx % AVATAR_COLORS.length]
                              } text-white font-extrabold text-xs grid place-items-center flex-shrink-0`}
                            >
                              {initialsOf(o.buyer_email || "Customer")}
                            </div>
                            <div className="min-w-0 flex-1">
                              <b className="block text-xs text-white truncate">
                                {(o.buyer_email || "Customer").split("@")[0]}
                              </b>
                              <span className="text-[10px] text-slate-400 block truncate">
                                {o.product_title || "Order"} •{" "}
                                {timeAgo(o.created_at)}
                              </span>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <b className="block text-xs text-white">
                                {money(o.amount)}
                              </b>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                                  STATUS_TONES[status] ||
                                  "bg-white/10 text-slate-300"
                                }`}
                              >
                                {status === "paid" ? "Completed" : status}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div
                  className={`${cardCls} xl:col-span-3 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold flex items-center gap-1.5 text-white">
                      <i className="fa-solid fa-heart text-rose-400" /> Likes
                      &amp; Leads
                    </span>
                    <button
                      type="button"
                      onClick={() => setLikeModal(true)}
                      className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 text-[10px] font-bold hover:bg-rose-500/25"
                    >
                      Log Like
                    </button>
                  </div>
                  <div className="text-center my-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-white/[0.05] grid place-items-center mb-1">
                      <i className="fa-solid fa-heart text-rose-400 text-xl" />
                    </div>
                    <b className="text-2xl font-extrabold block text-white">
                      {analytics.totalLikes}
                    </b>
                    <span className="text-[10px] text-slate-400">
                      Leads, all time
                    </span>
                    <div>
                      <Delta value={analytics.change.leads} />
                    </div>
                  </div>
                  <AreaChart
                    ariaLabel="Leads trend"
                    height={56}
                    format={(v) => `${v} leads`}
                    data={analytics.series.map((d) => ({
                      label: d.label,
                      value: d.leads,
                    }))}
                    keys={[["value", "#10b981"]]}
                  />
                </div>
              </div>
            </>
          )}

          {/* ================= USERS ================= */}
          {!pending && activeTab === "users" && (
            <div className={cardCls}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    All Users
                  </h2>
                  <p className="text-xs text-slate-400">
                    Buyers and visitors ({allUsers.length})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderModal(true)}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-[#ff7a00] text-white text-xs font-bold items-center gap-1.5"
                >
                  <i className="fa-solid fa-plus text-[0.7rem]" /> Record Order
                </button>
              </div>
              {allUsers.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No users yet. Record an order or log a like to populate users.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allUsers.map((u, i) => (
                    <div
                      key={u.email}
                      className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`w-10 h-10 rounded-full ${
                            AVATAR_COLORS[i % AVATAR_COLORS.length]
                          } text-white font-extrabold text-sm grid place-items-center`}
                        >
                          {initialsOf(u.name || u.email)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <b className="block text-sm truncate capitalize text-white">
                            {u.name}
                          </b>
                          <span className="text-[11px] text-slate-400 truncate block">
                            {u.email}
                          </span>
                        </div>
                        {u.isVip && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[10px] font-extrabold inline-flex items-center gap-1">
                            <i className="fa-solid fa-crown text-[0.6rem]" /> VIP
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-white/[0.06] text-xs">
                        <div>
                          <b className="block text-emerald-300">{u.orders}</b>
                          <span className="text-[10px] text-slate-500">
                            Orders
                          </span>
                        </div>
                        <div>
                          <b className="block text-[#ff7a00]">
                            {money(u.spent)}
                          </b>
                          <span className="text-[10px] text-slate-500">
                            Spent
                          </span>
                        </div>
                        <div>
                          <b className="block text-amber-300">{u.pending}</b>
                          <span className="text-[10px] text-slate-500">
                            Pending
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= PENDING ================= */}
          {!pending && activeTab === "pending" && (
            <div className={cardCls}>
              <h2 className="text-lg font-extrabold mb-1 text-white">
                Pending Transactions
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Orders awaiting confirmation ({analytics.pendingOrders.length})
              </p>
              {analytics.pendingOrders.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No pending transactions.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {analytics.pendingOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <b className="block text-sm truncate text-white">
                          {o.buyer_email || "Customer"}
                        </b>
                        <span className="text-xs text-slate-400">
                          {o.product_title || "Order"} • {timeAgo(o.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <b className="text-sm text-white">{money(o.amount)}</b>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, "paid")}
                          className="px-3 py-1.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold"
                        >
                          Mark Paid
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, "failed")}
                          className="px-3 py-1.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[11px] font-bold"
                        >
                          Failed
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= VIP ================= */}
          {!pending && activeTab === "vip" && (
            <div className={cardCls}>
              <h2 className="text-lg font-extrabold mb-1 text-white">
                VIP Customers
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Customers with ₦15,000+ spent or 2+ orders ({vipUsers.length})
              </p>
              {vipUsers.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No VIP customers yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {vipUsers.map((u) => (
                    <div
                      key={u.email}
                      className="p-4 rounded-2xl bg-amber-400/[0.06] border border-amber-400/25 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-amber-400/15 text-amber-300 grid place-items-center">
                          <i className="fa-solid fa-crown" />
                        </div>
                        <div className="min-w-0">
                          <b className="block text-sm capitalize truncate text-white">
                            {u.name}
                          </b>
                          <span className="text-xs text-slate-400 truncate block">
                            {u.email}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <b className="block text-sm text-[#ff7a00]">
                          {money(u.spent)}
                        </b>
                        <span className="text-[11px] text-slate-400">
                          {u.orders} orders
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= LIKES ================= */}
          {!pending && activeTab === "likes" && (
            <div className={cardCls}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Likes &amp; Leads
                  </h2>
                  <p className="text-xs text-slate-400">
                    {analytics.totalLikes} total leads
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLikeModal(true)}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-rose-500 text-white text-xs font-bold items-center gap-1.5"
                >
                  <i className="fa-solid fa-heart text-[0.7rem]" /> Log Like
                </button>
              </div>
              {leads.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No likes or leads yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {leads.map((l) => (
                    <div
                      key={l.id}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <i className="fa-solid fa-heart text-rose-400" />
                        <div className="min-w-0">
                          <b className="block truncate text-white">
                            {l.visitor_email || "Anonymous visitor"}
                          </b>
                          <span className="text-[10px] text-slate-500">
                            {timeAgo(l.created_at)}
                          </span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-bold uppercase text-slate-300">
                        {l.status || "new"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= PRODUCTS ================= */}
          {!pending && activeTab === "products" && (
            <div className={cardCls}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-white">
                  My Products ({products.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setProductModal(true)}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-[#ff7a00] text-white text-xs font-bold items-center gap-1.5"
                >
                  <i className="fa-solid fa-plus text-[0.7rem]" /> Add Product
                </button>
              </div>
              {searchMatchesProducts.length > 0 && (
                <div className="mb-3 text-[11px] text-slate-400">
                  {searchMatchesProducts.length} product(s) match &quot;
                  {debouncedSearch}&quot;
                </div>
              )}
              {products.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No products yet. Open the menu → Add Product to publish one.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(searchMatchesProducts.length > 0
                    ? searchMatchesProducts
                    : products
                  ).map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl overflow-hidden bg-white/[0.03] border border-white/[0.06] flex flex-col"
                    >
                      {p.image_url && !brokenImages[p.id] ? (
                        <img
                          src={p.image_url}
                          alt={p.title}
                          onError={() =>
                            setBrokenImages((b) => ({ ...b, [p.id]: true }))
                          }
                          className="w-full h-36 object-cover"
                        />
                      ) : (
                        <div className="w-full h-36 bg-[#ff7a00]/10 text-[#ff7a00] grid place-items-center">
                          <i className="fa-solid fa-image text-2xl" />
                        </div>
                      )}
                      <div className="p-3.5 flex flex-col flex-1">
                        <span className="text-[10px] font-extrabold uppercase text-[#ff7a00]">
                          {p.category}
                        </span>
                        <b className="text-sm font-extrabold mt-0.5 text-white">
                          {p.title}
                        </b>
                        <p className="text-xs text-slate-400 mt-1 flex-1 line-clamp-2">
                          {p.description || "No description"}
                        </p>
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/[0.06]">
                          <b className="text-sm text-emerald-300">
                            {money(p.price)}
                          </b>
                          {confirmDelete === p.id ? (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(null)}
                                className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-bold text-slate-300"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(p.id)}
                                className="px-2 py-1 rounded-lg bg-rose-500 text-white text-[10px] font-bold"
                              >
                                Delete
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(p.id)}
                              aria-label={`Delete ${p.title}`}
                              className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-300 grid place-items-center"
                            >
                              <i className="fa-solid fa-trash text-xs" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= ORDERS ================= */}
          {!pending && activeTab === "orders" && (
            <div className={cardCls}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-white">
                  All Orders ({orders.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setOrderModal(true)}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-emerald-500 text-white text-xs font-bold items-center gap-1.5"
                >
                  <i className="fa-solid fa-plus text-[0.7rem]" /> Record Order
                </button>
              </div>
              <div className="flex gap-2 mb-3">
                <input
                  value={search}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setSearch(e.target.value)
                  }
                  placeholder="Search buyer, product or status"
                  aria-label="Search orders"
                  className="sp-search-input flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#070b12] border border-white/10 text-sm text-slate-200 outline-none"
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className="px-3.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-bold text-slate-300 hover:text-white"
                >
                  Export
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No orders yet.
                </p>
              ) : shownOrders.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No orders match &quot;{debouncedSearch}&quot;.
                </p>
              ) : (
                <div className="space-y-2">
                  {shownOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <b className="block truncate text-white">
                          {o.buyer_email || "Customer"}
                        </b>
                        <span className="text-[10px] text-slate-400">
                          {o.product_title || "Order"} • {timeAgo(o.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <b className="text-white">{money(o.amount)}</b>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            STATUS_TONES[o.status || "paid"] ||
                            "bg-white/10 text-slate-300"
                          }`}
                        >
                          {o.status || "paid"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {pending && (
            <>
              <SlowNotice />
              <SkeletonView tab={activeTab} />
            </>
          )}
        </main>
      </div>

      {/* ================= MOBILE DRAWER ================= */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/75 z-[80] md:hidden flex"
          onClick={(e) =>
            e.target === e.currentTarget && setMobileMenuOpen(false)
          }
        >
          <div className="w-[82%] max-w-[320px] bg-[#0b1018] text-white h-full p-5 flex flex-col overflow-hidden border-r border-white/10">
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <span className="font-extrabold text-xl">
                Smart<span className="text-[#ff7a00]">Pick</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-full bg-white/[0.06] text-slate-300 grid place-items-center text-base"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="flex items-center gap-3 pb-4 mb-3 border-b border-white/10 flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff7a00] to-[#10b981] text-white font-extrabold text-sm grid place-items-center">
                {initialsOf(displayName)}
              </div>
              <div className="min-w-0 flex-1">
                <b className="block text-sm font-extrabold truncate text-white capitalize">
                  {displayName}
                </b>
                <span className="block text-[11px] text-slate-400 truncate">
                  {store?.slug ? `@${store.slug}` : "My Account"}
                </span>
              </div>
            </div>

            <div className="sp-scroll flex-1 overflow-y-auto -mx-1 px-1">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 mb-2">
                Menu
              </div>
              <div className="space-y-1.5">
                {SIDEBAR_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl text-sm font-semibold ${
                      activeTab === item.id
                        ? "bg-[#ff7a00]/15 text-white border border-[#ff7a00]/40"
                        : "text-slate-300 hover:bg-white/[0.05] hover:text-white border border-transparent"
                    }`}
                  >
                    <i
                      className={`fa-solid ${item.icon} text-lg w-6 text-center ${
                        activeTab === item.id
                          ? "text-[#ff7a00]"
                          : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                    {item.id === "pending" &&
                      analytics.pendingOrders.length > 0 && (
                        <span className="ml-auto px-2 py-0.5 rounded-full bg-rose-500 text-white text-[0.65rem] font-bold">
                          {analytics.pendingOrders.length}
                        </span>
                      )}
                  </button>
                ))}

                <div className="my-3 border-t border-white/10" />

                {[
                  {
                    label: "Add Product",
                    icon: "fa-plus",
                    onClick: () => setProductModal(true),
                  },
                  {
                    label: "Record Order",
                    icon: "fa-cart-plus",
                    onClick: () => setOrderModal(true),
                  },
                  {
                    label: "Log Like / Lead",
                    icon: "fa-heart",
                    onClick: () => setLikeModal(true),
                  },
                  {
                    label: "Share Store",
                    icon: "fa-share-nodes",
                    onClick: shareStore,
                  },
                ].map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      b.onClick();
                    }}
                    className="w-full flex items-center gap-3.5 px-3.5 py-3.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/[0.05] hover:text-white"
                  >
                    <i
                      className={`fa-solid ${b.icon} text-lg w-6 text-center text-slate-400`}
                    />
                    <span>{b.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-2 border-t border-white/10 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 text-sm font-extrabold"
              >
                <i className="fa-solid fa-power-off text-base" /> Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADD PRODUCT MODAL ================= */}
      <Modal
        open={productModal}
        onClose={() => {
          setProductModal(false);
          resetProductForm();
        }}
        title="Add New Product / Course"
        subtitle={
          <>
            You keep <strong className="text-emerald-300">80%</strong> of every
            sale.
          </>
        }
      >
        <form onSubmit={handleAddProduct} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Title
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewTitle(e.target.value)
              }
              placeholder="Digital Marketing Mastery"
              required
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Description
            </label>
            <textarea
              value={newDesc}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                setNewDesc(e.target.value)
              }
              rows={2}
              placeholder="What buyers get..."
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Price (₦)
              </label>
              <input
                type="number"
                min="100"
                value={newPrice}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setNewPrice(e.target.value)
                }
                placeholder="28500"
                required
                className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setNewCategory(e.target.value)
                }
                className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Stock (optional)
            </label>
            <input
              type="number"
              min="0"
              value={newStock}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setNewStock(e.target.value)
              }
              placeholder="Leave empty for unlimited"
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Product image (upload or paste URL)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setImageFile(e.target.files?.[0] || null)
              }
              className="w-full text-xs text-slate-400"
            />
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setImageUrlInput(e.target.value)
              }
              placeholder="https://..."
              className="mt-2 w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
            {(imageUrlInput || imageFile) && (
              <div className="mt-2 w-full h-28 rounded-xl overflow-hidden bg-white/[0.04] grid place-items-center">
                {imageUrlInput ? (
                  <img
                    src={imageUrlInput}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="text-[10px] text-slate-400">
                    {imageFile?.name}
                  </span>
                )}
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-full bg-[#ff7a00] text-white font-extrabold text-sm disabled:opacity-60"
          >
            {saving ? "Publishing..." : "Publish Product"}
          </button>
        </form>
      </Modal>

      {/* ================= RECORD ORDER MODAL ================= */}
      <Modal
        open={orderModal}
        onClose={() => setOrderModal(false)}
        title="Record New Order"
        maxW="max-w-sm"
      >
        <form onSubmit={handleAddOrder} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Buyer email
            </label>
            <input
              type="email"
              value={ordCustomer}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setOrdCustomer(e.target.value)
              }
              placeholder="adaeze@example.com"
              required
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
          </div>
          {products.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Product (optional)
              </label>
              <select
                value={ordProductId}
                onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                  setOrdProductId(e.target.value);
                  const p = products.find((x) => x.id === e.target.value);
                  if (p) {
                    setOrdProduct(p.title);
                    setOrdAmount(String(p.price));
                  }
                }}
                className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
              >
                <option value="">— Custom / no product —</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {money(p.price)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Product title
            </label>
            <input
              type="text"
              value={ordProduct}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setOrdProduct(e.target.value)
              }
              placeholder="Order description"
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Amount (₦)
              </label>
              <input
                type="number"
                min="100"
                value={ordAmount}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setOrdAmount(e.target.value)
                }
                placeholder="7500"
                required
                className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Status
              </label>
              <select
                value={ordStatus}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setOrdStatus(e.target.value as OrderStatus)
                }
                className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-emerald-500 text-white font-extrabold text-sm"
          >
            Save Order
          </button>
        </form>
      </Modal>

      {/* ================= LOG LIKE / LEAD MODAL ================= */}
      <Modal
        open={likeModal}
        onClose={() => setLikeModal(false)}
        title="Log Like / Lead"
        maxW="max-w-sm"
      >
        <form onSubmit={handleLogLike} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Visitor email
            </label>
            <input
              type="email"
              value={likeEmail}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setLikeEmail(e.target.value)
              }
              placeholder="visitor@example.com"
              required
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Status
            </label>
            <select
              value={likeStatus}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setLikeStatus(e.target.value as LeadStatus)
              }
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            >
              <option value="new">New</option>
              <option value="warm">Warm</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-rose-500 text-white font-extrabold text-sm"
          >
            Save Lead
          </button>
        </form>
      </Modal>

      {/* ================= PAYOUT MODAL ================= */}
      <Modal
        open={payoutModal}
        onClose={() => setPayoutModal(false)}
        title="Request Payout"
        subtitle={
          <>
            Available:{" "}
            <strong className="text-emerald-300">
              {money(analytics.availableBalance)}
            </strong>
          </>
        }
        maxW="max-w-sm"
      >
        <form onSubmit={handlePayout} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Amount (₦)
            </label>
            <input
              type="number"
              min="100"
              max={analytics.availableBalance}
              value={payoutAmount}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setPayoutAmount(e.target.value)
              }
              placeholder="5000"
              required
              className="w-full px-3.5 py-3 rounded-xl bg-[#070b12] border border-white/10 text-sm text-white"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Min ₦100. Payouts are processed to your bank once approved.
            </p>
          </div>
          <button
            type="submit"
            disabled={payingOut}
            className="w-full py-3.5 rounded-full bg-[#ff7a00] text-white font-extrabold text-sm disabled:opacity-60"
          >
            {payingOut ? "Requesting..." : "Request Payout"}
          </button>
        </form>
      </Modal>

      {/* ================= TOAST ================= */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] bg-[#0f141d] border border-white/15 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-2xl"
        >
          <i className="fa-solid fa-circle-check text-emerald-400 mr-2" />
          {toast}
        </div>
      )}
    </div>
  );
}
