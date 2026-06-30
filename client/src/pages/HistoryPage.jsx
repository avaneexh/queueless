import { Search, TimerReset } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import SectionCard from "../components/SectionCard";
import StatusPill from "../components/StatusPill";
import { formatDateTime, formatMinutes } from "../lib/formatters";
import { api } from "../lib/api";
import { getRecentTokenIds, useQueueStore } from "../store/queueStore";

export default function HistoryPage() {
  const { history, fetchHistory, loading, error } = useQueueStore();
  const [recentTokens, setRecentTokens] = useState([]);
  const { register, handleSubmit } = useForm({
    defaultValues: {
      phone: "",
    },
  });

  useEffect(() => {
    const loadRecent = async () => {
      const ids = getRecentTokenIds();

      if (!ids.length) {
        setRecentTokens([]);
        return;
      }

      const responses = await Promise.all(
        ids.map((id) =>
          api
            .get(`/public/tokens/${id}`)
            .then(({ data }) => data.token)
            .catch(() => null)
        )
      );

      setRecentTokens(responses.filter(Boolean));
    };

    loadRecent();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <SectionCard title="Find Your Tokens" eyebrow="Search By Phone Number">
        <form className="space-y-4" onSubmit={handleSubmit(({ phone }) => fetchHistory(phone))}>
          <div>
            <label className="label">Phone Number</label>
            <input className="field" placeholder="Use the same number used while joining" {...register("phone", { required: true })} />
          </div>
          <button type="submit" className="btn-primary">
            Search Tokens
            <Search className="ml-2 h-4 w-4" />
          </button>
        </form>

        {error ? <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}

        <div className="mt-6 rounded-3xl bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <TimerReset className="h-5 w-5 text-orange-700" />
            <p className="text-sm text-slate-600">
              Search works without login and shows queue activity from any business where this phone number was used.
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="space-y-6">
        <SectionCard title="Recent Tokens On This Device" eyebrow="Quick Access">
          <div className="space-y-4">
            {recentTokens.length ? (
              recentTokens.map((token) => (
                <div key={token._id} className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-soft">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">{token.business.slug}</p>
                      <h3 className="mt-2 text-2xl font-bold text-blue-900">{token.displayCode}</h3>
                      <p className="mt-2 text-sm text-slate-500">
                        {token.business.name} - {token.service.name}
                      </p>
                    </div>
                    <StatusPill value={token.status} />
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-blue-50 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Position</p>
                      <p className="mt-2 text-2xl font-bold text-blue-900">{token.queuePosition ?? "-"}</p>
                    </div>
                    <div className="rounded-2xl bg-orange-50 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Ahead</p>
                      <p className="mt-2 text-2xl font-bold text-orange-700">{token.peopleAhead ?? 0}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">ETA</p>
                      <p className="mt-2 text-2xl font-bold text-slate-800">{formatMinutes(token.estimatedWaitMinutes)}</p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <Link to={`/track/${token._id}`} className="btn-secondary">
                      Open Live Tracking
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No recent tokens stored on this device yet.</p>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Search Results" eyebrow="History">
          {loading ? <p className="text-sm text-slate-500">Loading queue history...</p> : null}
          <div className="space-y-4">
            {history.map((token) => (
              <div key={token._id} className="rounded-3xl border border-slate-200 bg-white px-5 py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-blue-900">{token.displayCode}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {token.business.name} - {token.service.name}
                    </p>
                  </div>
                  <StatusPill value={token.status} />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-800">Joined</p>
                    <p className="mt-2">{formatDateTime(token.createdAt)}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-800">Last estimate</p>
                    <p className="mt-2">{formatMinutes(token.estimatedWaitMinutes)}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Link to={`/track/${token._id}`} className="btn-secondary">
                    View Token
                  </Link>
                </div>
              </div>
            ))}
            {!loading && !history.length ? <p className="text-sm text-slate-500">Search by phone number to see token history.</p> : null}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
