import { ArrowRight, Building2, Clock3, QrCode, ShieldCheck, Users } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";

import KpiCard from "../components/KpiCard";
import SectionCard from "../components/SectionCard";
import StatusPill from "../components/StatusPill";
import { useQueueStore } from "../store/queueStore";

const highlights = [
  {
    icon: Building2,
    title: "Register a business",
    body: "Hospitals, banks, salons, offices, and service desks can create their own queue space in minutes.",
    target: "/register-business",
    type: "route",
  },
  {
    icon: ShieldCheck,
    title: "Platform admin control",
    body: "A super admin can review, approve, suspend, and monitor every registered business from one dashboard.",
    target: "/login",
    type: "route",
  },
  {
    icon: QrCode,
    title: "QR-based walk-in joining",
    body: "Customers can visit a business, scan a QR code, and join the queue instantly without creating an account.",
    target: "#business-directory",
    type: "anchor",
  },
  {
    icon: Users,
    title: "No-login customer flow",
    body: "Customers only need their name and phone number to join, track, and receive turn updates.",
    target: "#business-directory",
    type: "anchor",
  },
];

export default function HomePage() {
  const { publicBusinesses, fetchPublicBusinesses, loading, error } = useQueueStore();

  useEffect(() => {
    fetchPublicBusinesses();
  }, [fetchPublicBusinesses]);

  const totalWaiting = publicBusinesses.reduce((sum, business) => sum + (business.metrics?.waitingCustomers || 0), 0);
  const totalServices = publicBusinesses.reduce((sum, business) => sum + (business.metrics?.activeServices || 0), 0);
  const totalCounters = publicBusinesses.reduce((sum, business) => sum + (business.metrics?.openCounters || 0), 0);
  const firstBusinessSlug = publicBusinesses[0]?.business?.slug;
  const browseTarget = firstBusinessSlug ? `/business/${firstBusinessSlug}` : "#business-directory";

  return (
    <div className="space-y-8">
      <section className="surface overflow-hidden bg-hero p-6 sm:p-8 lg:p-12">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.95fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-orange-700">
              Multi-Business Queue Platform
            </p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-blue-900 sm:text-5xl">
              Browse a business, join its queue in seconds, and wait smarter instead of standing in line.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Customers join with just a name and phone number, businesses manage counters in real time,
              and the platform admin keeps every registered business organized in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#business-directory" className="btn-primary">
                Browse Businesses
              </a>
              <Link to="/register-business" className="btn-secondary">
                Register Your Business
              </Link>
              <Link to="/history" className="btn-secondary">
                Track My Token
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-soft">
              <p className="text-sm font-semibold text-slate-500">Quick platform snapshot</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <KpiCard label="Live businesses" value={publicBusinesses.length} tone="blue" to={browseTarget} hint="Browse now" />
                <KpiCard label="Counters running" value={totalCounters} tone="orange" href="#business-directory" hint="See activity" />
                <KpiCard label="People waiting" value={totalWaiting} tone="ink" href="#business-directory" hint="View queues" />
                <KpiCard
                  label="Queues open"
                  value={totalServices}
                  tone="blue"
                  to={firstBusinessSlug ? browseTarget : "/register-business"}
                  hint={firstBusinessSlug ? "Explore business" : "Create first one"}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {highlights.map((item) =>
          item.type === "anchor" ? (
            <a
              key={item.title}
              href={item.target}
              className="surface group block p-5 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <item.icon className="h-10 w-10 rounded-2xl bg-blue-50 p-2 text-blue-700" />
              <h2 className="mt-5 text-xl font-bold text-blue-900">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
              <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 transition group-hover:text-blue-700">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </a>
          ) : (
            <Link
              key={item.title}
              to={item.target}
              className="surface group block p-5 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <item.icon className="h-10 w-10 rounded-2xl bg-blue-50 p-2 text-blue-700" />
              <h2 className="mt-5 text-xl font-bold text-blue-900">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
              <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 transition group-hover:text-blue-700">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          )
        )}
      </section>

      <SectionCard
        id="business-directory"
        title="Browse Businesses"
        eyebrow="Public Directory"
        action={
          <Link to="/register-business" className="btn-secondary">
            Add Your Business
          </Link>
        }
      >
        {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
        {loading && !publicBusinesses.length ? <p className="text-sm text-slate-500">Loading businesses...</p> : null}
        <div className="grid gap-4 lg:grid-cols-2">
          {publicBusinesses.map((entry) => (
            <Link
              key={entry.business._id}
              to={`/business/${entry.business.slug}`}
              className="group block rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">{entry.business.slug}</p>
                  <h3 className="mt-2 text-2xl font-bold text-blue-900">{entry.business.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {entry.business.description || "Open this business to see live queues, join links, and current wait activity."}
                  </p>
                </div>
                <StatusPill value={entry.business.status} />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-blue-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">In Queue</p>
                  <p className="mt-2 text-2xl font-bold text-blue-900">{entry.metrics.waitingCustomers}</p>
                </div>
                <div className="rounded-2xl bg-orange-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Counters Live</p>
                  <p className="mt-2 text-2xl font-bold text-orange-700">{entry.metrics.openCounters}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Services Open</p>
                  <p className="mt-2 text-2xl font-bold text-slate-800">{entry.metrics.activeServices}</p>
                </div>
              </div>

              <div className="mt-5 rounded-3xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <Clock3 className="h-5 w-5 text-orange-700" />
                  <p className="text-sm text-slate-600">
                    {entry.metrics.waitingCustomers} customers are waiting and {entry.metrics.servingCustomers} are being served right now.
                  </p>
                </div>
              </div>

              <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition group-hover:gap-3">
                <span>Open business queues</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
          {!loading && !publicBusinesses.length ? (
            <p className="text-sm text-slate-500">No approved businesses are live yet. Register one to get started.</p>
          ) : null}
        </div>
      </SectionCard>

      <section className="surface p-6 sm:p-8">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">Customer Experience</p>
            <h2 className="mt-3 text-3xl font-bold text-blue-900">Join from home or after scanning at the counter</h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              Once a business marks the current customer as serving, the next customer receives a live browser notification
              on the tracking page so they can stay ready without standing in line.
            </p>
          </div>
          <Link to="/history" className="btn-accent">
            Track a Token
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
