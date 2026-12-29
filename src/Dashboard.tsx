import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import type {
  ChangeEvent,
  FormEvent,
  ReactNode,
  RefObject,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { supabase } from "./supabaseClient";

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

type SidebarItem = {
  id: string;
  label: string;
  icon: string;
};

type Kpi = {
  label: string;
  value: string | number;
  spark: number[];
  delta: number | null;
};

type ChartKey = [string, string];

type ChartDatum = {
  label: string;
  [key: string]: number | string;
};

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

/* ================= CONSTANTS ================= */
const LOCALE = "en-NG";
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
  "bg-[#ff7a00]", "bg-[#16a34a]", "bg-[#7c3aed]",
  "bg-[#e11d48]", "bg-[#0284c7]", "bg-[#d97706]",
];

const STATUS_TONES: Record<string, string> = {
  paid: "bg-[#16a34a]/20 text-[#4ade80]",
  completed: "bg-[#16a34a]/20 text-[#4ade80]",
  pending: "bg-amber-400/20 text-amber-300",
  failed: "bg-rose-500/20 text-rose-300",
  refunded: "bg-slate-500/20 text-slate-300",
};

const cardCls =
  "min-w-0 bg-gradient-to-b from-[#0f1c34] to-[#0b1528] border border-white/[0.08] rounded-2xl p-4 sm:p-5";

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

function useFocusTrap(
  ref: RefObject<HTMLElement | null>,
  active = true
): void {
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
      ? "bg-slate-700 text-slate-200"
      : value >= 0
      ? "bg-[#14532d] text-[#86efac]"
      : "bg-[#4c0519] text-[#fda4af]";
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
                    opacity="0.22"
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
                hover === i ? "bg-white/[0.06]" : ""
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
            className="absolute top-0 z-10 bg-white text-[#0b1c30] rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold whitespace-nowrap pointer-events-none shadow-lg"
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
    className={`rounded-2xl bg-white/[0.07] motion-safe:animate-pulse ${className}`}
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
      <Sk className="h-9 w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((n) => (
          <Sk key={n} className="h-[88px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <Sk key={n} className="h-[230px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-3 rounded-2xl border border-white/[0.08] p-4 space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <Sk key={n} className="h-11" />
          ))}
        </div>
        <Sk className="h-[270px] xl:col-span-4" />
        <Sk className="h-[270px] xl:col-span-3" />
        <Sk className="h-[270px] xl:col-span-2" />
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
        className={`w-full ${maxW} rounded-3xl p-5 sm:p-6 bg-[#0b1528] border border-white/10 shadow-2xl relative max-h-[92vh] overflow-y-auto text-white`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/[0.05] text-slate-400 grid place-items-center hover:text-white"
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

  const storeRef = useRef<{
    userId: string | undefined;
    promise: Promise<Store>;
  } | null>(null);
  const [live, setLive] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);

  const userId = user?.id;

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
    await safeQuery(() =>
      supabase
        .from("profiles")
        .upsert(
          {
            id: authUser.id,
            full_name: name,
            role: user?.role || "seller",
          },
          { onConflict: "id", ignoreDuplicates: true }
        )
    );
    const slug = `${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 6)}`;
    const made = await safeQuery(() =>
      supabase
        .from("stores")
        .insert({ owner_id: authUser.id, name: `${name} Store`, slug })
        .select("*")
        .single()
    );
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

    const today = within(
      paidOrders,
      new Date(y, m, now.getDate()),
      new Date(y, m, now.getDate() + 1)
    );
    const totalEarnings = total(paidOrders, amountOf);
    const totalProfit = total(paidOrders, payoutOf);
    const affiliateCommission = total(paidOrders, feeOf);

    const paidOut = payouts
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const availableBalance = Math.max(0, totalProfit - paidOut);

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
            ((failedOrders.length + refundedOrders.length) / orders.length) *
              100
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
          label: "Sales today",
          value: money(total(today, amountOf)),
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
          label: "Awaiting payment",
          value: money(total(pendingOrders, amountOf)),
          spark: series.map((d) => d.leads),
          delta: null,
        },
      ],
    };
  }, [orders, leads, products, payouts, salesRange, profitMode]);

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
        color: "bg-[#16a34a]",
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
        if (upErr) throw upErr;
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
      fireToast("Payout requested — you'll be notified when processed");
    } catch (err) {
      fireToast(
        err instanceof Error
          ? err.message
          : "Payouts are not connected yet. Nothing was sent. (Create a `payouts` table to enable requests.)"
      );
    } finally {
      setPayingOut(false);
    }
  }

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-[#060d19] text-white font-sans flex overflow-x-hidden">
      <TopBar active={pending} />
      <style>{`
        main > * { animation: spFade .35s ease-out; }
        @keyframes spFade { from { opacity: 0 } }
        main { font-variant-numeric: tabular-nums; }
        button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #ff7a00; outline-offset: 2px; }
        @media (max-width: 640px) { input, select, textarea { font-size: 16px !important; } }
        @media (prefers-reduced-motion: reduce) { main > * { animation: none; } }
      `}</style>

      {/* ================= SIDEBAR ================= */}
      <aside
        className={`hidden md:flex flex-col justify-between bg-[#08111f] border-r border-white/[0.06] sticky top-0 h-screen z-40 transition-all duration-300 flex-shrink-0 ${
          sidebarCollapsed ? "w-[76px] p-3 items-center" : "w-[230px] p-4"
        }`}
      >
        <div className="w-full space-y-5">
          <div className="flex items-center justify-between w-full">
            {!sidebarCollapsed ? (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-2.5 font-extrabold text-base tracking-tight"
              >
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#ff7a00] to-[#16a34a] grid place-items-center text-white text-sm shadow-md">
                  <i className="fa-solid fa-bolt" />
                </span>
                <span>SmartPick</span>
              </button>
            ) : (
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff7a00] to-[#16a34a] grid place-items-center text-white text-sm mx-auto">
                <i className="fa-solid fa-bolt" />
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-slate-400 grid place-items-center hover:text-white"
            >
              <i
                className={`fa-solid ${
                  sidebarCollapsed ? "fa-angles-right" : "fa-angles-left"
                } text-xs`}
              />
            </button>
          </div>

          <nav className="space-y-1 w-full">
            {SIDEBAR_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`w-full flex items-center gap-3 rounded-xl text-xs font-bold transition ${
                    sidebarCollapsed ? "justify-center p-3" : "px-3.5 py-2.5"
                  } ${
                    active
                      ? "bg-gradient-to-r from-[#ff7a00] to-[#ff8e24] text-white shadow-md shadow-orange-950/40"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <i
                    className={`fa-solid ${item.icon} text-xs w-4 text-center`}
                  />
                  {!sidebarCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                  {!sidebarCollapsed &&
                    item.id === "pending" &&
                    analytics.pendingOrders.length > 0 && (
                      <span className="ml-auto px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[0.6rem]">
                        {analytics.pendingOrders.length}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/[0.06] pt-3 space-y-1 w-full">
            {[
              {
                label: "Add Product",
                icon: "fa-plus",
                color: "text-[#16a34a]",
                onClick: () => setProductModal(true),
              },
              {
                label: "Record Order",
                icon: "fa-cart-plus",
                color: "text-[#ff7a00]",
                onClick: () => setOrderModal(true),
              },
              {
                label: "Log Like / Lead",
                icon: "fa-heart",
                color: "text-rose-400",
                onClick: () => setLikeModal(true),
              },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.onClick}
                className={`w-full flex items-center gap-3 rounded-xl text-xs font-bold text-slate-300 hover:bg-white/[0.04] transition ${
                  sidebarCollapsed ? "justify-center p-3" : "px-3.5 py-2.5"
                }`}
              >
                <i className={`fa-solid ${b.icon} ${b.color} w-4 text-center`} />
                {!sidebarCollapsed && <span>{b.label}</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full pt-3 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={onLogout}
            className={`w-full flex items-center gap-3 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition ${
              sidebarCollapsed ? "justify-center p-3" : "px-3.5 py-2.5"
            }`}
          >
            <i className="fa-solid fa-right-from-bracket w-4 text-center" />
            {!sidebarCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#060d19]/90 backdrop-blur-md border-b border-white/[0.06] px-4 sm:px-6 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="md:hidden w-9 h-9 rounded-xl bg-[#0b1528] border border-white/10 grid place-items-center"
          >
            <i className="fa-solid fa-bars text-xs" />
          </button>

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 font-extrabold text-sm sm:text-base"
          >
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#ff7a00] to-[#16a34a] grid place-items-center text-white text-xs">
              <i className="fa-solid fa-bolt" />
            </span>
            <span className="hidden sm:inline">SmartPick</span>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              disabled={!store}
              onClick={() => store && fetchData(store.id)}
              title={
                updatedAt
                  ? `Updated ${updatedAt.toLocaleTimeString()}. Tap to refresh.`
                  : "Refresh"
              }
              className="h-9 px-3 rounded-full bg-[#0b1528] border border-white/[0.08] text-[11px] font-bold flex items-center gap-1.5"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  live ? "bg-[#22c55e]" : "bg-amber-400"
                }`}
              />
              <span className="hidden sm:inline">
                {live ? "Live" : "Auto-refresh"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLikeModal(true)}
              className="w-9 h-9 rounded-full bg-[#0b1528] border border-white/[0.06] grid place-items-center text-rose-400 hover:text-white"
              title="Likes & Leads"
              aria-label="Likes and leads"
            >
              <i className="fa-solid fa-heart text-xs" />
            </button>
            <button
              type="button"
              onClick={() => fireToast(`${leads.length} leads recorded`)}
              className="w-9 h-9 rounded-full bg-[#0b1528] border border-white/[0.06] grid place-items-center text-slate-300 hover:text-white"
              title="Notifications"
              aria-label="Notifications"
            >
              <i className="fa-regular fa-bell text-xs" />
            </button>
            <div className="w-9 h-9 rounded-full bg-[#ff7a00] text-white font-extrabold text-xs grid place-items-center">
              {(user?.name || user?.email || "N")[0].toUpperCase()}
            </div>
          </div>
        </header>

        <div className="lg:hidden flex gap-2 overflow-x-auto px-4 py-2.5 border-b border-white/[0.06] bg-[#08111f]">
          {SIDEBAR_ITEMS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === t.id
                  ? "bg-[#ff7a00] text-white"
                  : "bg-[#0b1528] text-slate-400 border border-white/[0.06]"
              }`}
            >
              <i className={`fa-solid ${t.icon} text-[0.65rem]`} />
              {t.label}
            </button>
          ))}
        </div>

        <main className="p-4 sm:p-6 space-y-5 max-w-[1600px] w-full mx-auto pb-28 md:pb-8">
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
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Overview
                  </h1>
                  <button
                    type="button"
                    onClick={() =>
                      fireToast(
                        `Earnings ${money(
                          analytics.totalEarnings
                        )} | Commission ${money(
                          analytics.affiliateCommission
                        )} | Available ${money(analytics.availableBalance)}`
                      )
                    }
                    className="px-3.5 py-1.5 rounded-full bg-[#ff7a00] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md shadow-orange-950/30"
                  >
                    <i className="fa-solid fa-wand-magic-sparkles text-[0.7rem]" />{" "}
                    Quick stats
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setOrderModal(true)}
                  className="px-4 py-2 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md shadow-green-950/30 transition"
                >
                  <i className="fa-solid fa-plus text-[0.7rem]" /> Record Order
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {analytics.kpis.map((k) => (
                  <div key={k.label} className={cardCls}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">{k.label}</span>
                      {k.delta !== null && <Delta value={k.delta} />}
                    </div>
                    <b className="block text-xl sm:text-2xl font-extrabold mt-1 truncate">
                      {k.value}
                    </b>
                    <div className="mt-2 -mb-1">
                      <Sparkline values={k.spark} height={26} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 relative bg-gradient-to-br from-[#ff7a00] via-[#ff8a1f] to-[#ff6a00] text-[#0b1c30] rounded-[22px] p-5 overflow-hidden shadow-xl flex flex-col justify-between min-h-[230px]">
                  <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full border border-[#0b1c30]/10 pointer-events-none" />
                  <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full border border-[#0b1c30]/10 pointer-events-none" />

                  <div className="flex justify-between items-start relative z-10">
                    <span className="text-sm font-extrabold">
                      Total Earnings
                    </span>
                    <button
                      type="button"
                      onClick={() => setPayoutModal(true)}
                      aria-label="Open payout"
                      className="w-9 h-9 rounded-full bg-[#0b1c30] text-[#ff7a00] grid place-items-center text-xs shadow-md"
                    >
                      <i className="fa-solid fa-arrow-up-right-from-square" />
                    </button>
                  </div>

                  <div className="relative z-10 my-3">
                    <div className="text-3xl sm:text-[2.5rem] font-black tracking-tight leading-none break-words">
                      {money(analytics.totalEarnings)}
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs font-bold">
                      <Delta value={analytics.change.sales} />
                      <span className="text-[#0b1c30]/90">vs last month</span>
                    </div>
                  </div>

                  <div className="relative z-10 pt-3 border-t border-[#0b1c30]/15 flex items-center justify-between gap-2 text-[0.72rem] font-extrabold">
                    <span>
                      Available: {money(analytics.availableBalance)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPayoutModal(true)}
                      className="px-3 py-1.5 rounded-full bg-[#0b1c30] text-white text-[0.7rem] inline-flex items-center gap-1.5 hover:bg-[#132a47] transition"
                    >
                      View Payout{" "}
                      <i className="fa-solid fa-arrow-right text-[0.6rem]" />
                    </button>
                  </div>
                </div>

                <div
                  className={`${cardCls} lg:col-span-4 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-200">
                        Affiliate Commission
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="text-xs font-bold text-slate-400 hover:text-white underline"
                      >
                        View All
                      </button>
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <b className="text-2xl sm:text-3xl font-extrabold">
                        {money(analytics.affiliateCommission)}
                      </b>
                      <Delta value={analytics.change.fee} />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      All time. Badge compares this month to last.
                    </p>
                  </div>
                  <AreaChart
                    ariaLabel="Affiliate commission trend"
                    data={analytics.series.map((d) => ({
                      label: d.label,
                      value: d.fee,
                    }))}
                  />
                </div>

                <div
                  className={`${cardCls} lg:col-span-4 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-200">
                      Sales Overview
                    </span>
                    <select
                      value={salesRange}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                        setSalesRange(e.target.value)
                      }
                      aria-label="Sales range"
                      className="px-2.5 py-1 rounded-full bg-[#132238] border border-white/10 text-[11px] font-bold text-slate-200 outline-none"
                    >
                      <option value="Last 6 Months">Last 6 Months</option>
                      <option value="Last 12 Months">Last 12 Months</option>
                    </select>
                  </div>

                  <div className="mt-2 flex items-baseline gap-2">
                    <b className="text-2xl sm:text-3xl font-extrabold">
                      {money(analytics.totalEarnings)}
                    </b>
                    <Delta value={analytics.change.sales} />
                  </div>

                  <AreaChart
                    ariaLabel="Sales and leads trend"
                    data={analytics.series as unknown as ChartDatum[]}
                    keys={[
                      ["sales", "#ff7a00"],
                      ["leads", "#22c55e"],
                    ]}
                  />
                  <p className="text-[10px] text-slate-400">
                    Orange is sales, green is leads (own scale).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`${cardCls} md:col-span-2`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold">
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
                        color: "bg-[#16a34a]",
                      },
                      {
                        label: "Paid orders",
                        value: analytics.paidOrders.length,
                        color: "bg-[#ff7a00]",
                      },
                    ];
                    const max = Math.max(...stages.map((s) => s.value), 1);
                    return (
                      <div className="space-y-2.5">
                        {stages.map((s) => (
                          <div
                            key={s.label}
                            className="flex items-center gap-3 text-xs"
                          >
                            <span className="w-24 text-slate-400 font-bold">
                              {s.label}
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-white/[0.05] overflow-hidden">
                              <div
                                className={`h-full ${s.color}`}
                                style={{ width: `${(s.value / max) * 100}%` }}
                              />
                            </div>
                            <b className="w-10 text-right">{s.value}</b>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                <div className={cardCls}>
                  <h3 className="text-sm font-extrabold mb-3">Quality</h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Conversion rate</span>
                        <b>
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
                        <b>{analytics.failedRate}%</b>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Of all {orders.length} orders
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Product likes</span>
                        <b>{analytics.totalProductLikes}</b>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Separate from leads
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
                <div
                  className={`${cardCls} xl:col-span-3 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold">
                      Top Selling Products
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("products")}
                      className="text-[11px] font-bold text-slate-400 hover:text-white underline"
                    >
                      View All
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
                              className="w-11 h-11 rounded-xl object-cover flex-shrink-0 bg-[#132238]"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-[#132238] text-[#ff7a00] grid place-items-center flex-shrink-0">
                              <i className="fa-solid fa-box text-sm" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <b className="block text-xs truncate">{p.title}</b>
                            <span className="text-[10px] text-slate-400">
                              {p.category} • {p.sold} sold
                            </span>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <b className="block text-xs">{money(p.price)}</b>
                            <span className="text-[10px] font-bold text-[#4ade80]">
                              You earn {money(p.perSale)}/sale
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className={`${cardCls} xl:col-span-4 flex flex-col justify-between`}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <h3 className="text-sm font-extrabold mr-auto">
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
                    height={176}
                    data={analytics.displayMonthly}
                  />
                </div>

                <div
                  className={`${cardCls} xl:col-span-3 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold">Recent Orders</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-[11px] font-bold text-slate-400 hover:text-white underline"
                    >
                      View All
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
                        className="px-3 py-1.5 rounded-full bg-[#16a34a] text-white text-[11px] font-bold"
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
                              <b className="block text-xs truncate">
                                {(o.buyer_email || "Customer").split("@")[0]}
                              </b>
                              <span className="text-[10px] text-slate-400 block truncate">
                                {o.product_title || "Order"} •{" "}
                                {timeAgo(o.created_at)}
                              </span>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <b className="block text-xs">
                                {money(o.amount)}
                              </b>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                                  STATUS_TONES[status] ||
                                  "bg-slate-500/20 text-slate-300"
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
                  className={`${cardCls} xl:col-span-2 flex flex-col justify-between`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold flex items-center gap-1.5">
                      <i className="fa-solid fa-heart text-rose-400" /> Likes &
                      Leads
                    </span>
                    <button
                      type="button"
                      onClick={() => setLikeModal(true)}
                      className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 text-[10px] font-bold hover:bg-rose-500/25"
                    >
                      Log Like
                    </button>
                  </div>

                  <div className="text-center my-2">
                    <div className="w-12 h-12 mx-auto rounded-full bg-white/[0.04] grid place-items-center mb-1">
                      <i className="fa-solid fa-heart text-rose-400 text-xl" />
                    </div>
                    <b className="text-2xl font-extrabold block">
                      {analytics.totalLikes}
                    </b>
                    <span className="text-[10px] text-slate-400">
                      Leads, all time
                    </span>
                    <div>
                      <Delta value={analytics.change.leads} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map((n) => (
                          <span
                            key={n}
                            className={`w-5 h-5 rounded-full ${
                              AVATAR_COLORS[n]
                            } border-2 border-[#0b1528] text-[8px] font-extrabold grid place-items-center`}
                          >
                            {String.fromCharCode(64 + n)}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-slate-300">
                        {analytics.leadStats.new + analytics.leadStats.warm}{" "}
                        active
                      </span>
                    </div>
                    <AreaChart
                      ariaLabel="Leads trend"
                      height={56}
                      format={(v) => `${v} leads`}
                      data={analytics.series.map((d) => ({
                        label: d.label,
                        value: d.leads,
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className={cardCls}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold">Recent Visitors</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("likes")}
                      className="text-[11px] font-bold text-slate-400 hover:text-white underline"
                    >
                      View All
                    </button>
                  </div>
                  {communityMessages.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4">
                      No visitors yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {communityMessages.map((m, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div
                            className={`w-9 h-9 rounded-full ${m.color} text-white font-extrabold text-xs grid place-items-center flex-shrink-0`}
                          >
                            {initialsOf(m.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold truncate">
                                {m.name}{" "}
                                <span className="text-[10px] text-slate-400 font-semibold">
                                  • {m.role}
                                </span>
                              </span>
                              <span className="text-[10px] text-slate-500 flex-shrink-0">
                                {m.time}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-300 truncate mt-0.5">
                              {m.text}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => fireToast(`Replying to ${m.name}`)}
                            aria-label={`Reply to ${m.name}`}
                            className="w-7 h-7 rounded-lg bg-white/[0.04] text-slate-400 hover:text-white grid place-items-center flex-shrink-0"
                          >
                            <i className="fa-regular fa-comment text-xs" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={cardCls}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold">Live Activity</h3>
                    <span className="text-[11px] font-extrabold text-[#4ade80] inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#16a34a]" />{" "}
                      Live
                    </span>
                  </div>
                  {liveActivity.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4">
                      Activity appears as orders and leads come in.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {liveActivity.map((a) => (
                        <div key={a.id} className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full ${a.color} text-white grid place-items-center text-xs flex-shrink-0`}
                          >
                            <i className={`fa-solid ${a.icon}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <b className="block text-xs truncate">
                              {a.title} • {a.subject}
                            </b>
                            <span className="text-[10px] text-slate-400 truncate block">
                              {a.right}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={cardCls}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-extrabold">
                      My Products & Courses
                    </h3>
                    <button
                      type="button"
                      onClick={() => setLikeModal(true)}
                      className="px-2.5 py-1 rounded-full bg-[#132238] text-[10px] font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5"
                    >
                      <i className="fa-solid fa-heart text-rose-400" /> Log Like
                    </button>
                  </div>
                  {products.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4">
                      No products yet. Add your first course or product below.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {products.slice(0, 2).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-[#07101c] border border-white/[0.05]"
                        >
                          {p.image_url && !brokenImages[p.id] ? (
                            <img
                              src={p.image_url}
                              alt={p.title}
                              onError={() =>
                                setBrokenImages((b) => ({
                                  ...b,
                                  [p.id]: true,
                                }))
                              }
                              className="w-11 h-11 rounded-lg object-cover flex-shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-[#132238] text-[#ff7a00] grid place-items-center flex-shrink-0">
                              <i className="fa-solid fa-box text-sm" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <b className="block text-xs truncate">{p.title}</b>
                            <span className="text-[10px] text-slate-400">
                              {p.stock ? `${p.stock} active` : "Unlimited"} •{" "}
                              {money(p.price)}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-[#16a34a]/20 text-[#4ade80] text-[9px] font-extrabold flex-shrink-0">
                            Live
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setProductModal(true)}
                    className="w-full mt-3 py-2.5 rounded-xl border border-[#ff7a00]/50 text-[#ff7a00] hover:bg-[#ff7a00]/10 text-xs font-extrabold transition inline-flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-plus text-[0.7rem]" /> Add New
                    Product / Course
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ================= USERS ================= */}
          {!pending && activeTab === "users" && (
            <div className={cardCls}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-extrabold">All Users</h2>
                  <p className="text-xs text-slate-400">
                    Buyers and visitors ({allUsers.length})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderModal(true)}
                  className="px-3.5 py-2 rounded-full bg-[#ff7a00] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-plus text-[0.7rem]" /> Record Order
                </button>
              </div>
              {allUsers.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No users yet. Record an order or log a like to populate users.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allUsers.map((u, i) => (
                    <div
                      key={u.email}
                      className="p-4 rounded-2xl bg-[#07101c] border border-white/[0.06]"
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
                          <b className="block text-sm truncate capitalize">
                            {u.name}
                          </b>
                          <span className="text-[11px] text-slate-400 truncate block">
                            {u.email}
                          </span>
                        </div>
                        {u.isVip && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-extrabold inline-flex items-center gap-1">
                            <i className="fa-solid fa-crown text-[0.6rem]" />{" "}
                            VIP
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-white/[0.06] text-xs">
                        <div>
                          <b className="block text-[#4ade80]">{u.orders}</b>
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
              <h2 className="text-lg font-extrabold mb-1">
                Pending Transactions
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Orders awaiting confirmation ({analytics.pendingOrders.length})
              </p>
              {analytics.pendingOrders.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No pending transactions.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {analytics.pendingOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-2xl bg-[#07101c] border border-white/[0.06] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <b className="block text-sm truncate">
                          {o.buyer_email || "Customer"}
                        </b>
                        <span className="text-xs text-slate-400">
                          {o.product_title || "Order"} • {timeAgo(o.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <b className="text-sm">{money(o.amount)}</b>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, "paid")}
                          className="px-3 py-1.5 rounded-full bg-[#16a34a] text-white text-[11px] font-bold"
                        >
                          Mark Paid
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, "failed")}
                          className="px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold"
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
              <h2 className="text-lg font-extrabold mb-1">VIP Customers</h2>
              <p className="text-xs text-slate-400 mb-4">
                Customers with ₦15,000+ spent or 2+ orders ({vipUsers.length})
              </p>
              {vipUsers.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No VIP customers yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {vipUsers.map((u) => (
                    <div
                      key={u.email}
                      className="p-4 rounded-2xl bg-[#07101c] border border-amber-400/20 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-amber-400/15 text-amber-300 grid place-items-center">
                          <i className="fa-solid fa-crown" />
                        </div>
                        <div className="min-w-0">
                          <b className="block text-sm capitalize truncate">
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
                  <h2 className="text-lg font-extrabold">Likes & Leads</h2>
                  <p className="text-xs text-slate-400">
                    {analytics.totalLikes} total leads
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLikeModal(true)}
                  className="px-3.5 py-2 rounded-full bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-heart text-[0.7rem]" /> Log Like
                </button>
              </div>
              {leads.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No likes or leads yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {leads.map((l) => (
                    <div
                      key={l.id}
                      className="p-3 rounded-xl bg-[#07101c] border border-white/[0.06] flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <i className="fa-solid fa-heart text-rose-400" />
                        <div className="min-w-0">
                          <b className="block truncate">
                            {l.visitor_email || "Anonymous visitor"}
                          </b>
                          <span className="text-[10px] text-slate-500">
                            {timeAgo(l.created_at)}
                          </span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white/[0.05] text-[10px] font-bold uppercase text-slate-300">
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
                <h2 className="text-lg font-extrabold">
                  My Products ({products.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setProductModal(true)}
                  className="px-3.5 py-2 rounded-full bg-[#ff7a00] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-plus text-[0.7rem]" /> Add Product
                </button>
              </div>
              {products.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No products yet. Click Add Product to publish one.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl overflow-hidden bg-[#07101c] border border-white/[0.06] flex flex-col"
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
                        <div className="w-full h-36 bg-[#132238] text-[#ff7a00] grid place-items-center">
                          <i className="fa-solid fa-image text-2xl" />
                        </div>
                      )}
                      <div className="p-3.5 flex flex-col flex-1">
                        <span className="text-[10px] font-extrabold uppercase text-[#ff7a00]">
                          {p.category}
                        </span>
                        <b className="text-sm font-extrabold mt-0.5">
                          {p.title}
                        </b>
                        <p className="text-xs text-slate-400 mt-1 flex-1 line-clamp-2">
                          {p.description || "No description"}
                        </p>
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/[0.06]">
                          <b className="text-sm text-[#4ade80]">
                            {money(p.price)}
                          </b>
                          {confirmDelete === p.id ? (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(null)}
                                className="px-2 py-1 rounded-lg bg-white/[0.05] text-[10px] font-bold"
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
                              className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-300 grid place-items-center"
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
                <h2 className="text-lg font-extrabold">
                  All Orders ({orders.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setOrderModal(true)}
                  className="px-3.5 py-2 rounded-full bg-[#16a34a] text-white text-xs font-bold inline-flex items-center gap-1.5"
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
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#060d19] border border-white/10 text-sm"
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className="px-3.5 rounded-xl border border-white/10 text-xs font-bold"
                >
                  Export CSV
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No orders yet.
                </p>
              ) : shownOrders.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  No orders match "{debouncedSearch}".
                </p>
              ) : (
                <div className="space-y-2">
                  {shownOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl bg-[#07101c] border border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <b className="block truncate">
                          {o.buyer_email || "Customer"}
                        </b>
                        <span className="text-[10px] text-slate-400">
                          {o.product_title || "Order"} • {timeAgo(o.created_at)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <b>{money(o.amount)}</b>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            STATUS_TONES[o.status || "paid"] ||
                            "bg-slate-500/20 text-slate-300"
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

      {/* ================= MOBILE BOTTOM NAV ================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#08111f]/95 backdrop-blur-md border-t border-white/[0.08] px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center justify-around text-slate-400">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`flex flex-col items-center gap-0.5 text-[0.62rem] font-bold ${
            activeTab === "summary" ? "text-[#ff7a00]" : ""
          }`}
        >
          <i className="fa-solid fa-chart-pie text-base" /> Summary
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex flex-col items-center gap-0.5 text-[0.62rem] font-bold ${
            activeTab === "orders" ? "text-[#ff7a00]" : ""
          }`}
        >
          <i className="fa-solid fa-file-invoice text-base" /> Orders
        </button>
        <button
          type="button"
          onClick={() => setOrderModal(true)}
          aria-label="Record order"
          className="w-11 h-11 rounded-full bg-[#16a34a] text-white grid place-items-center -mt-5 shadow-lg shadow-green-500/40 border-4 border-[#060d19]"
        >
          <i className="fa-solid fa-cart-plus text-base" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("pending")}
          className={`flex flex-col items-center gap-0.5 text-[0.62rem] font-bold relative ${
            activeTab === "pending" ? "text-[#ff7a00]" : ""
          }`}
        >
          <i className="fa-solid fa-clock text-base" /> Pending
          {analytics.pendingOrders.length > 0 && (
            <span className="absolute -top-1 right-0 w-4 h-4 rounded-full bg-rose-500 text-white text-[0.55rem] grid place-items-center font-bold">
              {analytics.pendingOrders.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[0.62rem] font-bold"
        >
          <i className="fa-solid fa-table-columns text-base" /> Menu
        </button>
      </nav>

      {/* ================= MOBILE DRAWER ================= */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-[80] md:hidden flex"
          onClick={(e) =>
            e.target === e.currentTarget && setMobileMenuOpen(false)
          }
        >
          <div className="w-72 bg-[#08111f] text-white h-full p-5 flex flex-col justify-between overflow-y-auto border-r border-white/10">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="font-extrabold text-sm flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#ff7a00] to-[#16a34a] grid place-items-center text-xs">
                    <i className="fa-solid fa-bolt" />
                  </span>
                  SmartPick
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs text-[#ff7a00] font-bold"
                >
                  Close
                </button>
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
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold ${
                      activeTab === item.id
                        ? "bg-[#ff7a00] text-white"
                        : "text-slate-300 hover:bg-white/[0.05]"
                    }`}
                  >
                    <i className={`fa-solid ${item.icon} w-4 text-center`} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setProductModal(true);
                }}
                className="w-full py-2.5 rounded-full bg-[#16a34a] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-plus" /> Add Product
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full py-2.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-extrabold inline-flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-right-from-bracket" /> Logout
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
            You keep <strong className="text-[#4ade80]">80%</strong> of every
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
              className="mt-2 w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
            />
            {(imageUrlInput || imageFile) && (
              <div className="mt-2 w-full h-28 rounded-xl overflow-hidden bg-[#132238] grid place-items-center">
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
            className="w-full py-3 rounded-full bg-[#ff7a00] text-white font-extrabold text-sm disabled:opacity-60"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
              >
                <option value="">— Custom / other —</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({money(p.price)})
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
              placeholder="Digital Marketing Mastery"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
                placeholder="12000"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid / Completed</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#16a34a] text-white font-extrabold text-sm"
          >
            Save Order
          </button>
        </form>
      </Modal>

      {/* ================= LOG LIKE MODAL ================= */}
      <Modal
        open={likeModal}
        onClose={() => setLikeModal(false)}
        title="Log Visitor Like / Lead"
        subtitle="Saves to the leads table and updates Likes & Leads."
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
              placeholder="fatima@example.com"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
            >
              <option value="new">New View</option>
              <option value="warm">Warm Like</option>
              <option value="closed">Converted</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-rose-500 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-heart" /> Save Like / Lead
          </button>
        </form>
      </Modal>

      {/* ================= PAYOUT MODAL ================= */}
      <Modal
        open={payoutModal}
        onClose={() => setPayoutModal(false)}
        title="View Payout"
        subtitle={
          <>
            Available balance:{" "}
            <strong className="text-[#4ade80]">
              {money(analytics.availableBalance)}
            </strong>{" "}
            <span className="text-slate-500">
              (earned {money(analytics.totalProfit)} − paid out{" "}
              {money(analytics.paidOut)})
            </span>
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
              placeholder="10000"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060d19] border border-white/10 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={payingOut || analytics.availableBalance < 100}
            className="w-full py-3 rounded-full bg-[#ff7a00] text-white font-extrabold text-sm disabled:opacity-60"
          >
            {payingOut ? "Processing..." : "Request Payout"}
          </button>
          <p className="text-[10px] text-slate-500 text-center">
            Creates a payout request. A server-side function must actually
            transfer funds and mark it paid.
          </p>
        </form>

        {payouts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <h4 className="text-xs font-extrabold mb-2">Recent payouts</h4>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {payouts.slice(0, 8).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-[11px] py-1"
                >
                  <span className="text-slate-400">
                    {timeAgo(p.created_at)}
                  </span>
                  <b>{money(p.amount)}</b>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      p.status === "paid"
                        ? "bg-[#16a34a]/20 text-[#4ade80]"
                        : p.status === "failed"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-400/20 text-amber-300"
                    }`}
                  >
                    {p.status || "requested"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* ================= TOAST ================= */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 bg-[#0b1c30] border border-[#ff7a00]/40 text-white px-5 py-3 rounded-full text-xs font-extrabold shadow-2xl z-[200] transition-all duration-300 flex items-center gap-2 max-w-[90vw] ${
          toast
            ? "translate-y-0 opacity-100"
            : "translate-y-32 opacity-0 pointer-events-none"
        }`}
      >
        <i className="fa-solid fa-circle-check text-[#16a34a]" />{" "}
        <span className="truncate">{toast}</span>
      </div>
    </div>
  );
}
