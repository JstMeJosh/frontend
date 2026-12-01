function SummaryCard({ label, value, detail, tone }) {
  const tones = {
    slate: "bg-slate-50 text-slate-700",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-800",
    amber: "bg-amber-50 text-amber-800",
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[tone]}`}>
          {detail}
        </span>
      </div>
      <p className="mt-4 break-all text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
        {value}
      </p>
    </article>
  );
}

export default SummaryCard;
