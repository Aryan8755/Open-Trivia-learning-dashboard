export default function StatsCard({ label, value, suffix }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-4 sm:px-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums sm:text-3xl">
        {value}
        {suffix && <span className="ml-0.5 text-base font-medium text-muted">{suffix}</span>}
      </p>
    </div>
  );
}
