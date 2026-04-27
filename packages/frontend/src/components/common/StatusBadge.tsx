import { formatTitleCase } from '../../utils/format';

interface StatusBadgeProps {
  status: string | null | undefined;
}

const statusClassMap: Record<string, string> = {
  draft: 'bg-stone-100 text-stone-700',
  sent: 'bg-sky-100 text-sky-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  pending: 'bg-amber-100 text-amber-900',
  delivered: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-stone-200 text-stone-700',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const tone = status ? statusClassMap[status] : undefined;

  return (
    <span
      className={[
        'inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]',
        tone ?? 'bg-stone-100 text-stone-700',
      ].join(' ')}
    >
      {formatTitleCase(status)}
    </span>
  );
}
