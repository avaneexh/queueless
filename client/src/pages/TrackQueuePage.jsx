import { BellRing, Clock3, MapPinned, TicketCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import SectionCard from "../components/SectionCard";
import StatusPill from "../components/StatusPill";
import { formatDateTime, formatMinutes, toTitleCase } from "../lib/formatters";
import { socket } from "../lib/socket";
import { useQueueStore } from "../store/queueStore";

export default function TrackQueuePage() {
  const { tokenId } = useParams();
  const { trackedToken, fetchToken, setTrackedToken, loading, error } = useQueueStore();
  const previousState = useRef({ status: "", peopleAhead: null });
  const [liveAlert, setLiveAlert] = useState("");

  useEffect(() => {
    fetchToken(tokenId);
  }, [fetchToken, tokenId]);

  useEffect(() => {
    if (!trackedToken) {
      return;
    }

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("join:token", tokenId);
    socket.emit("join:service", trackedToken.service._id);

    const onTokenUpdate = (token) => {
      setTrackedToken(token);
    };

    const onServiceUpdate = () => {
      fetchToken(tokenId);
    };

    const onTokenAlert = (payload) => {
      setLiveAlert(payload.message);

      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("QueueLess update", {
          body: payload.message,
        });
      }
    };

    socket.on("token:update", onTokenUpdate);
    socket.on("service:update", onServiceUpdate);
    socket.on("token:alert", onTokenAlert);

    return () => {
      socket.off("token:update", onTokenUpdate);
      socket.off("service:update", onServiceUpdate);
      socket.off("token:alert", onTokenAlert);
    };
  }, [fetchToken, setTrackedToken, tokenId, trackedToken]);

  useEffect(() => {
    if (!trackedToken) {
      return;
    }

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const previous = previousState.current;
    const becameServing = previous.status && previous.status !== "serving" && trackedToken.status === "serving";
    const nearingTurn =
      trackedToken.peopleAhead !== null &&
      trackedToken.peopleAhead <= 1 &&
      previous.peopleAhead !== trackedToken.peopleAhead &&
      trackedToken.status !== "serving";

    if ("Notification" in window && Notification.permission === "granted") {
      if (becameServing) {
        new Notification(`It's your turn at ${trackedToken.business.name}`, {
          body: `${trackedToken.displayCode} is now being served at ${trackedToken.counter?.name || "the counter"}.`,
        });
      } else if (nearingTurn) {
        new Notification(`QueueLess update for ${trackedToken.displayCode}`, {
          body: `You are almost there. Only ${trackedToken.peopleAhead} customer ahead now.`,
        });
      }
    }

    previousState.current = {
      status: trackedToken.status,
      peopleAhead: trackedToken.peopleAhead,
    };
  }, [trackedToken]);

  if (loading && !trackedToken) {
    return <p className="text-sm text-slate-500">Loading token details...</p>;
  }

  if (error && !trackedToken) {
    return <p className="rounded-3xl bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</p>;
  }

  if (!trackedToken) {
    return null;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
      <SectionCard title={`Token ${trackedToken.displayCode}`} eyebrow={trackedToken.business.name}>
        {liveAlert ? <p className="mb-5 rounded-3xl bg-orange-50 px-5 py-4 text-sm text-orange-700">{liveAlert}</p> : null}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-blue-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Queue Position</p>
            <p className="mt-3 text-4xl font-bold text-blue-900">{trackedToken.queuePosition ?? "-"}</p>
          </div>
          <div className="rounded-3xl bg-orange-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">People Ahead</p>
            <p className="mt-3 text-4xl font-bold text-orange-700">{trackedToken.peopleAhead ?? 0}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Estimated Wait</p>
            <p className="mt-3 text-4xl font-bold text-slate-800">{formatMinutes(trackedToken.estimatedWaitMinutes)}</p>
          </div>
        </div>

        <div className="mt-6 rounded-[2rem] border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-500">Current status</p>
              <div className="mt-2">
                <StatusPill value={trackedToken.status} />
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              <BellRing className="h-4 w-4" />
              Browser notifications ready
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Business</p>
              <p className="mt-2 text-lg font-bold text-blue-900">{trackedToken.business.name}</p>
              <p className="mt-1 text-sm text-slate-500">{trackedToken.business.phone}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Counter</p>
              <p className="mt-2 text-lg font-bold text-blue-900">{trackedToken.counter?.name || "Not assigned yet"}</p>
              <p className="mt-1 text-sm text-slate-500">{trackedToken.counter?.code || "Waiting in line"}</p>
            </div>
          </div>
        </div>
      </SectionCard>

      <div className="space-y-6">
        <SectionCard title="Token Details" eyebrow="Customer Snapshot">
          <div className="space-y-4 text-sm text-slate-600">
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <TicketCheck className="mt-0.5 h-5 w-5 text-blue-700" />
              <div>
                <p className="font-semibold text-slate-800">Service</p>
                <p>{trackedToken.service.name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <Clock3 className="mt-0.5 h-5 w-5 text-orange-700" />
              <div>
                <p className="font-semibold text-slate-800">Joined</p>
                <p>{formatDateTime(trackedToken.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
              <MapPinned className="mt-0.5 h-5 w-5 text-blue-700" />
              <div>
                <p className="font-semibold text-slate-800">Joined Via</p>
                <p>{toTitleCase(trackedToken.joinedVia)}</p>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Status Timeline" eyebrow="History">
          <div className="space-y-4">
            {trackedToken.history?.map((entry) => (
              <div key={`${entry.type}-${entry.createdAt}`} className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-blue-900">{toTitleCase(entry.type)}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(entry.createdAt)}</p>
                </div>
                <p className="mt-2 text-sm text-slate-600">{entry.note}</p>
                <p className="mt-1 text-xs text-slate-400">By {entry.actorName}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <Link to="/history" className="btn-secondary w-full justify-center">
          Track another token
        </Link>
      </div>
    </div>
  );
}
