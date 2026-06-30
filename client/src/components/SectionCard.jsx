export default function SectionCard({ id, title, eyebrow, action, children }) {
  return (
    <section id={id} className="surface p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          {eyebrow ? <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-orange-700">{eyebrow}</p> : null}
          <h2 className="text-2xl font-bold text-blue-900">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
