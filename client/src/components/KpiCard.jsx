import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function KpiCard({ label, value, tone = "blue", to, href, hint }) {
  const tones = {
    blue: "from-blue-50 to-white text-blue-900",
    orange: "from-orange-100 to-white text-orange-900",
    ink: "from-slate-100 to-white text-ink",
  };

  const className = [
    "rounded-3xl border border-white/80 bg-gradient-to-br p-5 shadow-soft",
    tones[tone] || tones.blue,
    to || href ? "group block transition hover:-translate-y-0.5 hover:shadow-xl" : "",
  ].join(" ");

  const content = (
    <>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      {hint ? (
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 transition group-hover:text-blue-700">
          <span>{hint}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </div>
      ) : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }

  return <div className={className}>{content}</div>;
}
