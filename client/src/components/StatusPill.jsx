import { toTitleCase } from "../lib/formatters";

const styles = {
  waiting: "bg-blue-50 text-blue-700",
  "up-next": "bg-orange-100 text-orange-700",
  recalled: "bg-orange-100 text-orange-700",
  serving: "bg-emerald-100 text-emerald-700",
  held: "bg-amber-100 text-amber-700",
  skipped: "bg-rose-100 text-rose-700",
  completed: "bg-slate-100 text-slate-700",
  pending: "bg-orange-100 text-orange-700",
  approved: "bg-emerald-100 text-emerald-700",
  suspended: "bg-rose-100 text-rose-700",
  open: "bg-emerald-100 text-emerald-700",
  closed: "bg-slate-100 text-slate-700",
  break: "bg-orange-100 text-orange-700",
  active: "bg-blue-50 text-blue-700",
};

export default function StatusPill({ value }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[value] || "bg-slate-100 text-slate-700"}`}>
      {toTitleCase(value)}
    </span>
  );
}
