import { getApiErrorMessage } from '../../api/client';

interface ErrorStateProps {
  title: string;
  error: unknown;
}

export default function ErrorState({ title, error }: ErrorStateProps) {
  return (
    <div className="rounded-[2rem] border border-rose-200 bg-rose-50 px-6 py-8 text-rose-900">
      <p className="text-xs uppercase tracking-[0.24em] text-rose-500">Something failed</p>
      <h1 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-4xl">{title}</h1>
      <p className="mt-3 max-w-xl text-sm text-rose-800">{getApiErrorMessage(error)}</p>
    </div>
  );
}
