import Link from "next/link";

const modules = [
  {
    num: "01",
    title: "Point of Sale",
    desc: "Walk-in, table and tab orders with offline resilience. Fast product selection, clear cart hierarchy and reliable checkout.",
  },
  {
    num: "02",
    title: "Stock & recipes",
    desc: "Recipe-backed inventory that deducts on sale. Live visibility of levels, low-stock alerts and stock-taking workflows.",
  },
  {
    num: "03",
    title: "Procurement",
    desc: "Suppliers, purchase orders, receiving and payables in one flow. Three-way matching and clear cost control.",
  },
  {
    num: "04",
    title: "Cash & insight",
    desc: "Shifts, expenses, reports and full audit trails. Know what you sold, what you stock and where the money went.",
  },
];

const capabilities = [
  { title: "Multi-branch control", body: "Operate multiple locations under one organisation with branch-scoped access and shared visibility where needed." },
  { title: "Role-based access", body: "Owners, managers and staff see only what their permissions allow. No accidental exposure of sensitive actions." },
  { title: "Offline-first POS", body: "Continue taking orders when the network drops. Drafts sync when connectivity returns with clear status and recovery." },
  { title: "Recipe costing", body: "Link products to recipes so stock moves automatically on sale and you understand true cost of goods." },
  { title: "Supplier payables", body: "Track invoices, approvals and payments against purchase orders and receipts." },
  { title: "Operational audit", body: "Every critical action is recorded. Trace who did what and when across sales, stock and cash." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--bg-paper)]">
      {/* Navigation */}
      <header className="landing-nav">
        <div className="meku-container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold tracking-tight text-[var(--brand-ink)]">
              MEKU<span className="text-[var(--brand-amber)]">-In</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)] sm:inline">
              by MEKU SOLUTIONS
            </span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <a href="#platform" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              Platform
            </a>
            <a href="#capabilities" className="btn btn-ghost btn-sm hidden md:inline-flex">
              Capabilities
            </a>
            <Link href="/login" className="btn btn-secondary btn-sm">
              Sign in
            </Link>
            <Link href="/register" className="btn btn-primary btn-sm">
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="meku-container grid gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        <div className="flex flex-col justify-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-amber-muted)]">
            Hospitality operations platform
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.25rem]">
            Know what you sell.
            <br />
            Know what you stock.
            <br />
            Know your numbers.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[var(--text-secondary)] sm:text-lg sm:leading-8">
            MEKU-In brings point of sale, recipe-based stock control, procurement and cash operations into one workspace built for bars, lounges and nightclubs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-accent btn-lg">
              Open workspace
            </Link>
            <a href="#platform" className="btn btn-secondary btn-lg">
              Explore platform
            </a>
          </div>
          <p className="mt-6 text-sm text-[var(--text-muted)]">
            Built for Kenyan hospitality operators who need control, not complexity.
          </p>
        </div>

        {/* Product preview card */}
        <div className="relative">
          <div className="card card-elevated overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--brand-amber)]" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">Operations overview</span>
              </div>
              <span className="badge badge-amber">Illustrative</span>
            </div>
            <div className="grid grid-cols-2 gap-3 p-5">
              {[
                ["Today's sales", "KES —"],
                ["Orders", "—"],
                ["Low stock", "—"],
                ["Open shifts", "—"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[var(--bg-muted)] p-4">
                  <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
                  <p className="mt-2 text-xl font-semibold tabular-nums tracking-tight text-[var(--text-primary)]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <div className="mx-5 mb-5 rounded-xl bg-[var(--brand-ink)] p-5 text-white">
              <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-stone-400">
                Control your operation
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-700">
                <div className="h-full w-[68%] rounded-full bg-[var(--brand-amber)]" />
              </div>
              <div className="mt-2 flex justify-between text-xs text-stone-400">
                <span>Stock visibility</span>
                <span>Live in workspace</span>
              </div>
            </div>
            <p className="border-t border-[var(--border-default)] px-5 py-3 text-center text-xs text-[var(--text-muted)]">
              Preview only — figures appear when you sign in to your workspace
            </p>
          </div>
        </div>
      </section>

      {/* Platform modules */}
      <section id="platform" className="border-y border-[var(--border-default)] bg-white">
        <div className="meku-container py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              One connected operation
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Everything your floor and back office need
            </h2>
            <p className="mt-3 text-[var(--text-secondary)]">
              From the bar to the stock room and the supplier ledger — designed as one system, not four disconnected tools.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((m) => (
              <article
                key={m.num}
                className="group border-t-2 border-[var(--brand-amber)] pt-5 transition-colors"
              >
                <p className="text-xs font-medium text-[var(--text-muted)]">{m.num}</p>
                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">{m.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{m.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="meku-container py-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Built for real operations
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Clarity where it matters
          </h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((c) => (
            <div key={c.title} className="card p-6">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{c.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[var(--border-default)] bg-[var(--brand-ink)]">
        <div className="meku-container flex flex-col items-start justify-between gap-8 py-14 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              Ready to take control of your operation?
            </h2>
            <p className="mt-2 max-w-lg text-stone-400">
              Sign in to your workspace or create a new organisation. Your data stays isolated and permissioned.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-accent btn-lg">
              Create workspace
            </Link>
            <Link href="/login" className="btn btn-secondary btn-lg border-stone-600 bg-transparent text-white hover:bg-stone-800">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-default)] bg-white">
        <div className="meku-container flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
          <div className="flex items-baseline gap-2">
            <span className="font-bold tracking-tight">
              MEKU<span className="text-[var(--brand-amber)]">-In</span>
            </span>
            <span className="text-xs text-[var(--text-muted)]">A MEKU SOLUTIONS product</span>
          </div>
          <div className="flex gap-6 text-sm text-[var(--text-muted)]">
            <Link href="/login" className="hover:text-[var(--text-primary)]">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-[var(--text-primary)]">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
