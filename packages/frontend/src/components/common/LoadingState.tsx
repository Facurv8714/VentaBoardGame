interface LoadingStateProps {
  title: string;
  description: string;
}

export default function LoadingState({ title, description }: LoadingStateProps) {
  return (
    <div className="rounded-[2rem] border border-stone-200 bg-white px-6 py-8 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
      <div className="h-2 w-24 rounded-full bg-stone-200" />
      <h1 className="mt-4 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-4xl text-stone-900">
        {title}
      </h1>
      <p className="mt-3 max-w-xl text-sm text-stone-600">{description}</p>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div className="h-28 animate-pulse rounded-[1.5rem] bg-stone-100" key={index} />
        ))}
      </div>
    </div>
  );
}
