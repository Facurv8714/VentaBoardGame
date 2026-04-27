import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchApiHealth } from '../../api/client';

interface LayoutProps {
  children: ReactNode;
}

const navigation = [
  { label: 'Dashboard', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Customers', to: '/customers' },
  { label: 'Quotations', to: '/quotations' },
  { label: 'Sales', to: '/sales' },
];

export default function Layout({ children }: LayoutProps) {
  const healthQuery = useQuery({
    queryKey: ['api-health'],
    queryFn: fetchApiHealth,
    refetchInterval: 30_000,
  });

  const databaseLabel = healthQuery.data?.database ?? 'Checking backend';
  const isHealthy = healthQuery.data?.status === 'ok';

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(198,94,66,0.2),_transparent_28%),linear-gradient(180deg,_#f6efe5_0%,_#f4f1ea_42%,_#ede7de_100%)] text-stone-900">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-[#f6efe5]/80 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-[1500px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] border border-white/70 bg-white/80 p-4 shadow-[0_24px_80px_rgba(67,44,24,0.12)] backdrop-blur sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex-1 rounded-[1.6rem] bg-stone-950 px-5 py-5 text-stone-50">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl leading-none sm:text-[2.35rem]">
                      Ventas Board Games
                    </p>
                    <p className="mt-3 max-w-2xl text-sm text-stone-300 sm:text-base">
                      Control comercial, cotizaciones y seguimiento de ventas desde un solo tablero.
                    </p>
                  </div>
                  <p className="text-xs uppercase tracking-[0.24em] text-stone-400">
                    Workspace de operaciones y CRM
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:w-[32rem] xl:min-w-[32rem]">
                <div className="rounded-[1.5rem] border border-stone-200 bg-stone-50/90 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Backend</p>
                      <p className="mt-1 text-sm font-semibold text-stone-800">{databaseLabel}</p>
                    </div>
                    <span
                      className={[
                        'inline-flex h-3 w-3 rounded-full ring-4 ring-white',
                        isHealthy ? 'bg-emerald-500' : 'bg-amber-500',
                      ].join(' ')}
                    />
                  </div>
                </div>

                <div className="rounded-[1.5rem] bg-[#0d3b3a] px-5 py-4 text-teal-50">
                  <p className="text-xs uppercase tracking-[0.24em] text-teal-200">Current focus</p>
                  <p className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-2xl leading-none">
                    Phase 3 frontend
                  </p>
                  <p className="mt-2 text-sm text-teal-100/80">
                    Más ancho útil para tablas y formularios.
                  </p>
                </div>
              </div>
            </div>

            <nav className="mt-4 flex flex-wrap gap-2">
              {navigation.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      'rounded-2xl px-4 py-3 text-sm font-medium transition',
                      isActive
                        ? 'bg-[#bf5f3f] text-white shadow-[0_18px_40px_rgba(191,95,63,0.28)]'
                        : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100',
                    ].join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="rounded-[2rem] border border-white/60 bg-white/65 p-4 shadow-[0_24px_80px_rgba(67,44,24,0.1)] backdrop-blur sm:p-6 xl:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
