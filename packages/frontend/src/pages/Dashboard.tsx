import { Link } from 'react-router-dom';
import { useQueries } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  fetchCustomers,
  fetchDashboardStats,
  fetchProducts,
  fetchQuotations,
  fetchRevenueTrend,
  fetchSalesByChannel,
} from '../api/client';
import ErrorState from '../components/common/ErrorState';
import LoadingState from '../components/common/LoadingState';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { formatCompactNumber, formatDate, formatMoney, toNumber } from '../utils/format';

export default function Dashboard() {
  const [
    statsQuery,
    customersQuery,
    productsQuery,
    quotationsQuery,
    revenueTrendQuery,
    salesByChannelQuery,
  ] = useQueries({
    queries: [
      { queryKey: ['dashboard-stats'], queryFn: fetchDashboardStats },
      { queryKey: ['customers'], queryFn: fetchCustomers },
      { queryKey: ['products'], queryFn: fetchProducts },
      { queryKey: ['quotations'], queryFn: fetchQuotations },
      { queryKey: ['revenue-trend'], queryFn: fetchRevenueTrend },
      { queryKey: ['sales-by-channel'], queryFn: fetchSalesByChannel },
    ],
  });

  const isLoading = [
    statsQuery,
    customersQuery,
    productsQuery,
    quotationsQuery,
    revenueTrendQuery,
    salesByChannelQuery,
  ].some((query) => query.isLoading);

  const errorQuery = [
    statsQuery,
    customersQuery,
    productsQuery,
    quotationsQuery,
    revenueTrendQuery,
    salesByChannelQuery,
  ].find((query) => query.isError);

  if (isLoading) {
    return <LoadingState title="Loading dashboard" description="Consultando ventas, clientes y cotizaciones." />;
  }

  if (errorQuery?.error) {
    return <ErrorState title="Dashboard unavailable" error={errorQuery.error} />;
  }

  const stats = statsQuery.data;
  const customers = customersQuery.data ?? [];
  const products = productsQuery.data ?? [];
  const quotations = quotationsQuery.data ?? [];
  const revenueTrend = revenueTrendQuery.data ?? [];
  const salesByChannel = salesByChannelQuery.data ?? {};

  const activeQuotations = quotations.filter((quotation) => ['draft', 'sent'].includes(quotation.status)).length;
  const averageProductProfit = products.length
    ? products.reduce((sum, product) => sum + Number(product.profit || 0), 0) / products.length
    : 0;
  const averageSalePrice = products.length
    ? products.reduce((sum, product) => sum + Number(product.sale_price || 0), 0) / products.length
    : 0;
  const salesChannelRows = Object.entries(salesByChannel).map(([channel, value]) => ({
    channel,
    count: value.count,
    revenue: value.revenue,
  }));
  const recentQuotations = quotations.slice(0, 4);
  const recentProducts = products.slice(0, 4);

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] bg-stone-950 px-6 py-7 text-stone-50 shadow-[0_26px_70px_rgba(22,18,15,0.18)] sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.28em] text-stone-400">Live from the API</p>
            <h1 className="mt-3 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-4xl leading-tight sm:text-5xl">
              Tablero comercial conectado al backend real.
            </h1>
            <p className="mt-3 text-sm text-stone-300 sm:text-base">
              Este resumen mezcla analytics, cotizaciones, precios y estado operativo para que podamos seguir la actividad del negocio sin salir de la app.
            </p>
          </div>

          <div className="grid gap-3 rounded-[1.5rem] bg-white/6 p-4 text-sm text-stone-200 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Customers</p>
              <p className="mt-1 text-2xl font-semibold text-white">{formatCompactNumber(customers.length)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Products</p>
              <p className="mt-1 text-2xl font-semibold text-white">{formatCompactNumber(products.length)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Open quotes</p>
              <p className="mt-1 text-2xl font-semibold text-white">{formatCompactNumber(activeQuotations)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatMoney(stats?.totalRevenue)}
          helper={`${formatCompactNumber(stats?.totalSales)} sales recorded`}
          accentClass="bg-[#bf5f3f]"
        />
        <StatCard
          label="Net profit"
          value={formatMoney(stats?.totalProfit)}
          helper={`Average ticket ${formatMoney(stats?.averageSaleValue)}`}
          accentClass="bg-[#0d3b3a]"
        />
        <StatCard
          label="Pending deposits"
          value={formatMoney(stats?.pendingDeposits)}
          helper={`Collected ${formatMoney(stats?.depositedAmount)}`}
          accentClass="bg-[#d6a44d]"
        />
        <StatCard
          label="Average product margin"
          value={formatMoney(averageProductProfit)}
          helper={`Average sale price ${formatMoney(averageSalePrice)}`}
          accentClass="bg-[#3a5aa8]"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Revenue trend</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Daily movement
              </h2>
            </div>
            <Link className="text-sm font-medium text-[#bf5f3f]" to="/sales">
              Open sales
            </Link>
          </div>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#bf5f3f" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#bf5f3f" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e7dfd4" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#6b6258', fontSize: 12 }} />
                <YAxis tick={{ fill: '#6b6258', fontSize: 12 }} tickFormatter={(value) => formatCompactNumber(value)} />
                <Tooltip formatter={(value: number | string) => formatMoney(value)} />
                <Area type="monotone" dataKey="revenue" stroke="#bf5f3f" strokeWidth={3} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Sales channels</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Channel mix
              </h2>
            </div>
          </div>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChannelRows}>
                <CartesianGrid stroke="#eee6db" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="channel" tick={{ fill: '#6b6258', fontSize: 12 }} />
                <YAxis tick={{ fill: '#6b6258', fontSize: 12 }} allowDecimals={false} />
                <Tooltip formatter={(value: number | string, key) => (key === 'revenue' ? formatMoney(value) : value)} />
                <Bar dataKey="count" radius={[10, 10, 0, 0]} fill="#0d3b3a" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 space-y-3">
            {salesChannelRows.length === 0 ? (
              <p className="text-sm text-stone-500">No sales by channel yet.</p>
            ) : (
              salesChannelRows.map((channel) => (
                <div className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3" key={channel.channel}>
                  <div>
                    <p className="font-medium capitalize text-stone-900">{channel.channel}</p>
                    <p className="text-sm text-stone-500">{channel.count} sales</p>
                  </div>
                  <p className="font-semibold text-stone-900">{formatMoney(channel.revenue)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Recent quotations</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Negotiation pipeline
              </h2>
            </div>
            <Link className="text-sm font-medium text-[#bf5f3f]" to="/quotations">
              View all
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {recentQuotations.length === 0 ? (
              <p className="rounded-2xl bg-stone-50 px-4 py-6 text-sm text-stone-500">
                No quotations available yet.
              </p>
            ) : (
              recentQuotations.map((quotation) => (
                <div className="rounded-[1.4rem] border border-stone-200 bg-stone-50/80 px-4 py-4" key={quotation.id}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{quotation.quotation_number}</p>
                      <p className="text-sm text-stone-600">{quotation.Customer?.name ?? 'Unknown customer'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={quotation.status} />
                      <span className="text-sm font-semibold text-stone-900">
                        {formatMoney(quotation.final_amount ?? quotation.total_amount_sale)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs uppercase tracking-[0.18em] text-stone-500">
                    <span>Valid until {formatDate(quotation.valid_until)}</span>
                    <span>{quotation.QuotationItems?.length ?? 0} items</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Catalog signal</p>
          <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
            Pricing watchlist
          </h2>

          <div className="mt-5 space-y-3">
            {recentProducts.length === 0 ? (
              <p className="rounded-2xl bg-stone-50 px-4 py-6 text-sm text-stone-500">
                No products loaded yet. Add your first board game from the catalog page.
              </p>
            ) : (
              recentProducts.map((product) => (
                <div className="rounded-[1.4rem] bg-[#f5ede4] px-4 py-4" key={product.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-stone-900">{product.name}</p>
                      <p className="text-sm text-stone-600">{product.observation ?? 'No observation'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-stone-900">{formatMoney(product.sale_price)}</p>
                      <p className="text-xs uppercase tracking-[0.16em] text-stone-500">profit {formatMoney(product.profit)}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-5 rounded-[1.5rem] bg-stone-950 px-5 py-5 text-stone-50">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Sales snapshot</p>
            <p className="mt-2 text-3xl font-semibold text-white">{formatMoney(stats?.totalRevenue)}</p>
            <p className="mt-2 text-sm text-stone-300">
              {formatCompactNumber(toNumber(stats?.totalSales))} operations loaded from the backend analytics endpoint.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
