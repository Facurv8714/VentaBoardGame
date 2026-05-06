interface PageHeaderProps {
  eyebrow: string;
}

export default function PageHeader({ eyebrow }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{eyebrow}</p>
      </div>
    </div>
  );
}
