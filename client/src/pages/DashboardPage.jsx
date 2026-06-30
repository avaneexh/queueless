import { ChevronRight, Clock3, QrCode, Users } from "lucide-react";
import { useEffect, useState } from "react";

import CounterForm from "../components/CounterForm";
import KpiCard from "../components/KpiCard";
import QRCodeCard from "../components/QRCodeCard";
import QueueTable from "../components/QueueTable";
import SectionCard from "../components/SectionCard";
import ServiceForm from "../components/ServiceForm";
import StatusPill from "../components/StatusPill";
import { socket } from "../lib/socket";
import { useAuthStore } from "../store/authStore";
import { useQueueStore } from "../store/queueStore";

function SuperAdminDashboard({ dashboard, tokens, actionLoading, updateBusiness }) {
  return (
    <div className="space-y-6">
      <section className="surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">Super Admin</p>
            <h1 className="mt-3 text-4xl font-bold text-blue-900">Manage all businesses and customer queues</h1>
            <p className="mt-3 max-w-3xl text-base leading-8 text-slate-600">
              Review newly registered businesses, approve or suspend them, and monitor all customer tokens across the platform.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="Total businesses" value={dashboard?.metrics?.totalBusinesses ?? 0} />
          <KpiCard label="Approved" value={dashboard?.metrics?.approvedBusinesses ?? 0} tone="orange" />
          <KpiCard label="Pending" value={dashboard?.metrics?.pendingBusinesses ?? 0} tone="ink" />
          <KpiCard label="Suspended" value={dashboard?.metrics?.suspendedBusinesses ?? 0} tone="orange" />
          <KpiCard label="Active customers" value={dashboard?.metrics?.activeCustomers ?? 0} />
        </div>
      </section>

      <SectionCard title="Registered Businesses" eyebrow="Admin Management">
        <div className="grid gap-4 xl:grid-cols-2">
          {dashboard?.businesses?.map((entry) => (
            <article key={entry.business._id} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">{entry.business.slug}</p>
                  <h2 className="mt-2 text-2xl font-bold text-blue-900">{entry.business.name}</h2>
                  <p className="mt-2 text-sm text-slate-500">{entry.business.email} - {entry.business.phone}</p>
                </div>
                <StatusPill value={entry.business.status} />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-blue-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Waiting</p>
                  <p className="mt-2 text-2xl font-bold text-blue-900">{entry.metrics.waitingCustomers}</p>
                </div>
                <div className="rounded-2xl bg-orange-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Counters Open</p>
                  <p className="mt-2 text-2xl font-bold text-orange-700">{entry.metrics.openCounters}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Services</p>
                  <p className="mt-2 text-2xl font-bold text-slate-800">{entry.metrics.activeServices}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {entry.business.status === "pending" ? (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => updateBusiness(entry.business._id, { status: "approved" })}
                    className="btn-primary"
                  >
                    Approve Business
                  </button>
                ) : null}
                {entry.business.status === "approved" || entry.business.status === "pending" ? (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => updateBusiness(entry.business._id, { status: "suspended" })}
                    className="btn-secondary"
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => updateBusiness(entry.business._id, { status: "approved" })}
                    className="btn-secondary"
                  >
                    Reactivate
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Customer Queue Activity" eyebrow="Read-Only Visibility">
        <QueueTable tokens={tokens} busy={actionLoading} showBusiness readOnly onAction={() => {}} />
      </SectionCard>
    </div>
  );
}

function BusinessAdminDashboard({
  dashboard,
  tokens,
  actionLoading,
  error,
  createService,
  updateService,
  createCounter,
  updateCounter,
  serveNext,
  updateTokenStatus,
}) {
  const [editingService, setEditingService] = useState(null);
  const [editingCounter, setEditingCounter] = useState(null);
  const [selectedCounterService, setSelectedCounterService] = useState({});

  const services = dashboard?.services?.map((entry) => entry.service) || [];
  const counters = dashboard?.counters || [];

  return (
    <div className="space-y-6">
      <section className="surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">Business Dashboard</p>
            <h1 className="mt-3 text-4xl font-bold text-blue-900">{dashboard?.business?.name}</h1>
            <p className="mt-3 max-w-3xl text-base leading-8 text-slate-600">
              Manage your services, counters, and customers. When you mark the next token as serving, the following customer gets a live notification.
            </p>
          </div>
          <StatusPill value={dashboard?.business?.status || "pending"} />
        </div>

        {dashboard?.business?.status !== "approved" ? (
          <div className="mt-6 rounded-3xl bg-orange-50 px-5 py-4 text-sm text-orange-700">
            Your business is not approved yet. You can still configure services and counters, but public customers should only see the business after admin approval.
          </div>
        ) : null}

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="Waiting" value={dashboard?.metrics?.waitingCustomers ?? 0} />
          <KpiCard label="Serving" value={dashboard?.metrics?.servingCustomers ?? 0} tone="orange" />
          <KpiCard label="Open counters" value={dashboard?.metrics?.openCounters ?? 0} tone="ink" />
          <KpiCard label="Services" value={dashboard?.metrics?.activeServices ?? 0} />
          <KpiCard label="Completed today" value={dashboard?.metrics?.completedToday ?? 0} tone="orange" />
        </div>
      </section>

      {error ? <p className="rounded-3xl bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</p> : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SectionCard
          title={editingService ? "Edit Service" : "Create Service"}
          eyebrow="Service Setup"
          action={
            editingService ? (
              <button type="button" className="btn-secondary" onClick={() => setEditingService(null)}>
                Clear
              </button>
            ) : null
          }
        >
          <ServiceForm
            initialValues={editingService}
            loading={actionLoading}
            onSubmit={(values) => (editingService ? updateService(editingService._id, values) : createService(values))}
          />

          <div className="mt-6 grid gap-4">
            {services.map((service) => (
              <button
                key={service._id}
                type="button"
                onClick={() => setEditingService(service)}
                className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white px-5 py-4 text-left transition hover:border-blue-200"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">{service.code}</p>
                  <p className="mt-2 text-lg font-bold text-blue-900">{service.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{service.averageServiceTime} min average service time</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-300" />
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title={editingCounter ? "Edit Counter" : "Create Counter"}
          eyebrow="Counter Setup"
          action={
            editingCounter ? (
              <button type="button" className="btn-secondary" onClick={() => setEditingCounter(null)}>
                Clear
              </button>
            ) : null
          }
        >
          <CounterForm
            services={services}
            initialValues={editingCounter}
            loading={actionLoading}
            onSubmit={(values) =>
              editingCounter
                ? updateCounter(editingCounter._id, {
                    ...values,
                    assignedServices: Array.isArray(values.assignedServices)
                      ? values.assignedServices
                      : [values.assignedServices].filter(Boolean),
                  })
                : createCounter({
                    ...values,
                    assignedServices: Array.isArray(values.assignedServices)
                      ? values.assignedServices
                      : [values.assignedServices].filter(Boolean),
                  })
            }
          />

          <div className="mt-6 grid gap-4">
            {counters.map((counter) => (
              <div key={counter._id} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">{counter.code}</p>
                    <h3 className="mt-2 text-xl font-bold text-blue-900">{counter.name}</h3>
                  </div>
                  <StatusPill value={counter.status} />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {counter.assignedServices?.map((service) => (
                    <span key={service._id} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {service.name}
                    </span>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Current token</p>
                  <p className="mt-2 text-lg font-bold text-slate-800">{counter.currentToken?.displayCode || "Idle"}</p>
                  <p className="mt-1 text-sm text-slate-500">{counter.currentToken?.customerName || "Ready for next customer"}</p>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                  <select
                    className="field"
                    value={selectedCounterService[counter._id] || counter.assignedServices?.[0]?._id || ""}
                    onChange={(event) =>
                      setSelectedCounterService((current) => ({
                        ...current,
                        [counter._id]: event.target.value,
                      }))
                    }
                  >
                    {counter.assignedServices?.map((service) => (
                      <option key={service._id} value={service._id}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => serveNext(counter._id, selectedCounterService[counter._id] || counter.assignedServices?.[0]?._id)}
                    className="btn-primary"
                  >
                    Serve Next
                  </button>
                  <button type="button" onClick={() => setEditingCounter(counter)} className="btn-secondary">
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Customer Queue Board" eyebrow="Live Customer Data">
        <QueueTable tokens={tokens} busy={actionLoading} onAction={(token, action) => updateTokenStatus(token._id, action)} />
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard title="Service Queues" eyebrow="Live Queue Status">
          <div className="space-y-4">
            {dashboard?.services?.map((entry) => (
              <div key={entry.service._id} className="rounded-[2rem] border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">{entry.service.code}</p>
                    <h3 className="mt-2 text-xl font-bold text-blue-900">{entry.service.name}</h3>
                  </div>
                  <div className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                    {entry.stats.waiting} waiting
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  {entry.activeQueue.length ? (
                    entry.activeQueue.slice(0, 5).map((token) => (
                      <div key={token._id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                        <div>
                          <p className="font-semibold text-slate-800">{token.displayCode}</p>
                          <p className="text-xs text-slate-500">{token.customerName} - {token.customerPhone}</p>
                        </div>
                        <div className="text-right">
                          <StatusPill value={token.status} />
                          <p className="mt-2 text-xs text-slate-500">
                            {token.status === "serving" ? "Serving now" : `${token.peopleAhead} ahead`}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">No active queue right now.</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Customer Join QRs" eyebrow="Walk-In Queue Access">
          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((service) => (
              <QRCodeCard key={service._id} service={{ ...service, joinUrl: dashboard.services.find((entry) => entry.service._id === service._id)?.service.joinUrl }} />
            ))}
          </div>
        </SectionCard>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="surface p-5">
          <Users className="h-10 w-10 rounded-2xl bg-blue-50 p-2 text-blue-700" />
          <h2 className="mt-4 text-xl font-bold text-blue-900">Customer details visible</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Every queue join shows customer name and phone number to both the business and the super admin.</p>
        </div>
        <div className="surface p-5">
          <QrCode className="h-10 w-10 rounded-2xl bg-orange-50 p-2 text-orange-700" />
          <h2 className="mt-4 text-xl font-bold text-blue-900">QR + home joining</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Customers can join after visiting physically or directly from the public business page.</p>
        </div>
        <div className="surface p-5">
          <Clock3 className="h-10 w-10 rounded-2xl bg-blue-50 p-2 text-blue-700" />
          <h2 className="mt-4 text-xl font-bold text-blue-900">Next-turn alerts</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">When you start serving one customer, the next token receives a browser notification on the live tracking page.</p>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  const { user, loadCurrentUser } = useAuthStore();
  const {
    dashboard,
    tokens,
    fetchDashboard,
    setDashboard,
    actionLoading,
    error,
    createService,
    updateService,
    createCounter,
    updateCounter,
    serveNext,
    updateTokenStatus,
    updateBusiness,
  } = useQueueStore();

  useEffect(() => {
    loadCurrentUser();
    fetchDashboard();
  }, [fetchDashboard, loadCurrentUser]);

  useEffect(() => {
    if (!user) {
      return;
    }

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("join:dashboard", {
      role: user.role,
      businessId: user.business?._id,
    });

    const onDashboardUpdate = (snapshot) => {
      setDashboard(snapshot);
    };

    socket.on("dashboard:update", onDashboardUpdate);

    return () => {
      socket.off("dashboard:update", onDashboardUpdate);
    };
  }, [setDashboard, user]);

  if (!user || !dashboard) {
    if (error) {
      return <p className="rounded-3xl bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</p>;
    }

    return <p className="text-sm text-slate-500">Loading dashboard...</p>;
  }

  if (user.role === "super_admin") {
    return (
      <SuperAdminDashboard
        dashboard={dashboard}
        tokens={tokens}
        actionLoading={actionLoading}
        updateBusiness={updateBusiness}
      />
    );
  }

  return (
    <BusinessAdminDashboard
      dashboard={dashboard}
      tokens={tokens}
      actionLoading={actionLoading}
      error={error}
      createService={createService}
      updateService={updateService}
      createCounter={createCounter}
      updateCounter={updateCounter}
      serveNext={serveNext}
      updateTokenStatus={updateTokenStatus}
    />
  );
}
