interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export default function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{eyebrow}</p>
        <h1 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-4xl text-stone-900 sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-stone-600 sm:text-base">{description}</p>
      </div>
    </div>
  );
}
