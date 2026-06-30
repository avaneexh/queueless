import { Building2, MapPin, Phone, QrCode, Timer } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import QRCodeCard from "../components/QRCodeCard";
import SectionCard from "../components/SectionCard";
import StatusPill from "../components/StatusPill";
import { formatMinutes } from "../lib/formatters";
import { socket } from "../lib/socket";
import { useQueueStore } from "../store/queueStore";

export default function BusinessPage() {
  const { slug } = useParams();
  const { currentBusiness, fetchBusiness, setCurrentBusiness, loading, error } = useQueueStore();

  useEffect(() => {
    fetchBusiness(slug);
  }, [fetchBusiness, slug]);

  useEffect(() => {
    if (!currentBusiness?.services?.length) {
      return;
    }

    if (!socket.connected) {
      socket.connect();
    }

    const serviceIds = currentBusiness.services.map((item) => item.service._id);
    serviceIds.forEach((serviceId) => socket.emit("join:service", serviceId));

    const onServiceUpdate = async () => {
      const snapshot = await fetchBusiness(slug);
      if (snapshot) {
        setCurrentBusiness(snapshot);
      }
    };

    socket.on("service:update", onServiceUpdate);

    return () => {
      socket.off("service:update", onServiceUpdate);
    };
  }, [currentBusiness?.services, fetchBusiness, setCurrentBusiness, slug]);

  if (loading && !currentBusiness) {
    return <p className="text-sm text-slate-500">Loading business details...</p>;
  }

  if (error && !currentBusiness) {
    return <p className="rounded-3xl bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</p>;
  }

  if (!currentBusiness) {
    return null;
  }

  const services = currentBusiness.services.filter((entry) => entry.service.isActive);

  return (
    <div className="space-y-6">
      <section className="surface p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">{currentBusiness.business.slug}</p>
            <h1 className="mt-3 text-4xl font-bold text-blue-900">{currentBusiness.business.name}</h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              {currentBusiness.business.description || "Browse services and join any live queue without creating an account."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
              {currentBusiness.business.address ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2">
                  <MapPin className="h-4 w-4 text-orange-700" />
                  {currentBusiness.business.address}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2">
                <Phone className="h-4 w-4 text-blue-700" />
                {currentBusiness.business.phone}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl bg-blue-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Waiting</p>
              <p className="mt-2 text-3xl font-bold text-blue-900">{currentBusiness.metrics.waitingCustomers}</p>
            </div>
            <div className="rounded-3xl bg-orange-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Serving</p>
              <p className="mt-2 text-3xl font-bold text-orange-700">{currentBusiness.metrics.servingCustomers}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Open Counters</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">{currentBusiness.metrics.openCounters}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Active Services</p>
              <p className="mt-2 text-3xl font-bold text-slate-800">{currentBusiness.metrics.activeServices}</p>
            </div>
          </div>
        </div>
      </section>

      <SectionCard title="Join a Service Queue" eyebrow="Public Queue Access">
        <div className="grid gap-4 xl:grid-cols-2">
          {services.map((entry) => (
            <article key={entry.service._id} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">{entry.service.code}</p>
                  <h2 className="mt-2 text-2xl font-bold text-blue-900">{entry.service.name}</h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{entry.service.description}</p>
                </div>
                <StatusPill value="approved" />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-blue-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Waiting</p>
                  <p className="mt-2 text-2xl font-bold text-blue-900">{entry.stats.waiting}</p>
                </div>
                <div className="rounded-2xl bg-orange-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Serving</p>
                  <p className="mt-2 text-2xl font-bold text-orange-700">{entry.stats.serving}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Est. Wait</p>
                  <p className="mt-2 text-2xl font-bold text-slate-800">{formatMinutes(entry.stats.estimatedJoinWaitMinutes)}</p>
                </div>
              </div>

              <div className="mt-5 rounded-3xl bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <Timer className="h-5 w-5 text-orange-700" />
                  <p className="text-sm text-slate-600">
                    Average service time is {entry.service.averageServiceTime} minutes and customers can join from QR or home.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={`/business/${slug}/join/${entry.service._id}`} className="btn-primary">
                  Join Queue
                </Link>
                <a href={entry.service.joinUrl} className="btn-secondary">
                  Copy Join Link
                </a>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Scan & Join" eyebrow="QR Entry">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((entry) => (
            <QRCodeCard key={entry.service._id} service={entry.service} />
          ))}
        </div>
      </SectionCard>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="surface p-5">
          <Building2 className="h-10 w-10 rounded-2xl bg-blue-50 p-2 text-blue-700" />
          <h2 className="mt-4 text-xl font-bold text-blue-900">No customer login needed</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Customers just enter their name and phone number to receive a token.</p>
        </div>
        <div className="surface p-5">
          <QrCode className="h-10 w-10 rounded-2xl bg-orange-50 p-2 text-orange-700" />
          <h2 className="mt-4 text-xl font-bold text-blue-900">QR at physical visit</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Display service QR codes at reception, counters, or entry points for instant joining.</p>
        </div>
        <div className="surface p-5">
          <Timer className="h-10 w-10 rounded-2xl bg-blue-50 p-2 text-blue-700" />
          <h2 className="mt-4 text-xl font-bold text-blue-900">Live turn alerts</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">The next customer receives a live alert on the token tracking page when their turn is close.</p>
        </div>
      </section>
    </div>
  );
}
