import { useEffect, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { Package, Database, Server, Layers, ArrowRight, Github } from "lucide-react";

// ---------- types & helpers ----------
type Produk = { id: number; nama: string; deskripsi?: string; harga: number };
type User = { id: number; name: string; email: string } | null;

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" })
    .format(n)
    .replace(",00", "");

// ambil nilai cookie sederhana
const getCookie = (name: string) => {
  const m = document.cookie.split("; ").find((r) => r.startsWith(name + "="));
  return m ? decodeURIComponent(m.split("=")[1]) : "";
};

// ---------- UI ----------
export default function Landing() {
  const [items, setItems] = useState<Produk[]>([]);
  const [loading, setLoading] = useState(true);

  // user dari shared props inertia (HandleInertiaRequests@share)
  const { props } = usePage<{ auth: { user: User } }>();
  const user = props.auth?.user ?? null;

  useEffect(() => {
    fetch("/api/produk")
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : d.data ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  // ---- Logout tanpa axios (Sanctum cookie-based)
  const handleLogout = async () => {
    try {
      // seed XSRF cookie
      await fetch("/sanctum/csrf-cookie", { credentials: "include" });

      const xsrf = getCookie("XSRF-TOKEN");
      await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
        headers: { "X-XSRF-TOKEN": xsrf },
      });

      // kembalikan ke state non-auth
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert("Gagal logout. Coba lagi.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-800 dark:from-slate-900 dark:to-slate-950 dark:text-slate-100">
      {/* NAV */}
      <header className="sticky top-0 z-20 border-b border-slate-200/60 bg-white/70 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <a href="/" className="font-semibold tracking-tight">
            <span className="rounded-lg bg-slate-900 px-2 py-1 text-white dark:bg-white dark:text-slate-900">
              AR
            </span>{" "}
            Products
          </a>

          <nav className="hidden gap-6 sm:flex text-sm">
            <a href="/landing" className="opacity-80 hover:opacity-100">
              Beranda
            </a>
            {/* penting: ke /produk pakai <a>, bukan Inertia Link */}
            <a href="/produk" className="opacity-80 hover:opacity-100">
              CRUD Vue
            </a>
            <a href="/api/produk" className="opacity-80 hover:opacity-100">
              API
            </a>
          </nav>

          {/* auth actions + source */}
          <div className="flex items-center gap-2">
            {!user ? (
              <>
                <Link
                  href="/login"
                  className="rounded-xl px-3 py-1.5 border text-sm border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl px-3 py-1.5 text-sm bg-slate-900 text-white hover:opacity-90 dark:bg-white dark:text-slate-900"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <span className="hidden sm:inline text-sm opacity-80 mr-1">
                  Hi, {user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-xl px-3 py-1.5 text-sm border border-slate-300 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800/50"
                >
                  Logout
                </button>
              </>
            )}

            <a
              href="https://github.com/"
              target="_blank"
              rel="noreferrer"
              className="ml-1 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm opacity-90 hover:opacity-100 dark:border-slate-700"
              title="Source"
            >
              <Github size={16} /> Source
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative">
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-10">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
              Minimal Product App
            </h1>
            <p className="mt-3 max-w-xl text-slate-600 dark:text-slate-300">
              Stack: <b>Laravel API</b> + <b>React (Inertia)</b> untuk landing,
              dan <b>Vue 2</b> untuk CRUD. Disajikan dengan <b>Nginx</b> +
              <b> Docker</b> + <b>PostgreSQL</b>.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/produk"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2 text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900"
              >
                Buka CRUD
                <ArrowRight size={18} />
              </a>
              <a
                href="/api/produk"
                className="inline-flex items-center gap-2 rounded-2xl border px-4 py-2 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
              >
                Lihat API
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-8 sm:grid-cols-2 lg:grid-cols-4">
        <Feature
          icon={<Database className="h-5 w-5" />}
          title="PostgreSQL"
          desc="Relational database yang stabil, di-manage via Docker."
        />
        <Feature
          icon={<Package className="h-5 w-5" />}
          title="Vue 2 CRUD"
          desc="Form tambah/edit dan tabel produk di /produk."
        />
        <Feature
          icon={<Layers className="h-5 w-5" />}
          title="React + Inertia"
          desc="Landing cepat & interaktif, tanpa page reload."
        />
        <Feature
          icon={<Server className="h-5 w-5" />}
          title="Nginx + Docker"
          desc="Routing rapi: Laravel root, Vue di subpath, API tetap /api."
        />
      </section>

      {/* PREVIEW DATA */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-2xl border bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-medium">Data produk</h3>
            <a
              href="/produk"
              className="text-sm text-slate-600 underline underline-offset-4 hover:text-slate-900 dark:text-slate-300"
            >
              Kelola di /produk →
            </a>
          </div>

          {loading ? (
            <Skeleton />
          ) : items.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada data.</p>
          ) : (
            <ul className="divide-y text-sm dark:divide-slate-800">
              {items.slice(0, 5).map((p) => (
                <li key={p.id} className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12">
                  <span className="sm:col-span-5 font-medium">{p.nama}</span>
                  <span className="sm:col-span-5 opacity-80">{p.deskripsi || "—"}</span>
                  <span className="sm:col-span-2 text-right font-medium">
                    {rupiah(Number(p.harga))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/70 py-8 text-sm dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="opacity-75">© {new Date().getFullYear()} AR Products</p>
          <p className="opacity-75">
            Built with Laravel · React · Vue · Docker · Nginx · PostgreSQL
          </p>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-1 inline-flex items-center gap-2">
        <span className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">{icon}</span>
        <h3 className="font-medium">{title}</h3>
      </div>
      <p className="text-sm opacity-80">{desc}</p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-8 animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800" />
      ))}
    </div>
  );
}
