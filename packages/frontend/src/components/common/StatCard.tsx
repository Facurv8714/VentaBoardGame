interface StatCardProps {
  label: string;
  value: string;
  helper: string;
  accentClass: string;
}

export default function StatCard({ label, value, helper, accentClass }: StatCardProps) {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
      <div className={['h-2 w-full', accentClass].join(' ')} />
      <div className="px-5 py-5">
        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{label}</p>
        <p className="mt-3 text-3xl font-semibold text-stone-900">{value}</p>
        <p className="mt-2 text-sm text-stone-500">{helper}</p>
      </div>
    </div>
  );
}
