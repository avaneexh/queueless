import { formatDateTime, formatMinutes, toTitleCase } from "../lib/formatters";
import StatusPill from "./StatusPill";

const actionMap = {
  hold: "Hold",
  skip: "Skip",
  recall: "Recall",
  complete: "Complete",
};

export default function QueueTable({ tokens, onAction, busy, showBusiness = false, readOnly = false }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-4 font-semibold">Token</th>
              <th className="px-4 py-4 font-semibold">Customer</th>
              {showBusiness ? <th className="px-4 py-4 font-semibold">Business</th> : null}
              <th className="px-4 py-4 font-semibold">Service</th>
              <th className="px-4 py-4 font-semibold">Status</th>
              <th className="px-4 py-4 font-semibold">Priority</th>
              <th className="px-4 py-4 font-semibold">Queue Position</th>
              <th className="px-4 py-4 font-semibold">ETA</th>
              <th className="px-4 py-4 font-semibold">Joined</th>
              <th className="px-4 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tokens.map((token) => {
              const actions = [];

              if (!readOnly && token.status === "serving") {
                actions.push("complete", "hold", "skip");
              }

              if (!readOnly && (token.status === "waiting" || token.status === "recalled")) {
                actions.push("hold", "skip");
              }

              if (!readOnly && (token.status === "held" || token.status === "skipped")) {
                actions.push("recall");
              }

              return (
                <tr key={token._id} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-blue-900">{token.displayCode}</p>
                    <p className="mt-1 text-xs text-slate-500">{token.customerPhone}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-slate-800">{token.customerName}</p>
                    <p className="mt-1 text-xs text-slate-500">{token.counter?.name || "Awaiting counter"}</p>
                  </td>
                  {showBusiness ? (
                    <td className="px-4 py-4 text-slate-700">
                      <p className="font-medium text-slate-800">{token.business?.name || "-"}</p>
                      <p className="mt-1 text-xs text-slate-500">{token.business?.slug || ""}</p>
                    </td>
                  ) : null}
                  <td className="px-4 py-4 text-slate-700">{token.service?.name || "Service"}</td>
                  <td className="px-4 py-4">
                    <StatusPill value={token.status} />
                  </td>
                  <td className="px-4 py-4 text-slate-700">{toTitleCase(token.priorityType)}</td>
                  <td className="px-4 py-4 text-slate-700">{token.queuePosition ?? "-"}</td>
                  <td className="px-4 py-4 text-slate-700">{formatMinutes(token.estimatedWaitMinutes)}</td>
                  <td className="px-4 py-4 text-slate-500">{formatDateTime(token.createdAt)}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      {actions.length ? (
                        actions.map((action) => (
                          <button
                            key={action}
                            type="button"
                            disabled={busy}
                            onClick={() => onAction(token, action)}
                            className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {actionMap[action]}
                          </button>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">{readOnly ? "View only" : "No actions"}</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
