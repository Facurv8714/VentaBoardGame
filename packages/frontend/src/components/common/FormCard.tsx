import type { ReactNode } from 'react';

interface FormCardProps {
  eyebrow: string;
  title: string;
  description: string | null;
  children: ReactNode;
}

export default function FormCard({ eyebrow, title, description = null, children }: FormCardProps) {
  return (
    <section className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{eyebrow}</p>
      <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
        {title}
      </h2>
      <p className="mt-2 text-sm text-stone-600">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}
