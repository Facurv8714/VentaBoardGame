import { useDeferredValue, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSale,
  deleteSale,
  fetchCustomers,
  fetchProducts,
  fetchSales,
  getApiErrorMessage,
  updateSale,
} from '../api/client';
import DangerZone from '../components/common/DangerZone';
import FormCard from '../components/common/FormCard';
import DataTable, { type DataTableColumn } from '../components/common/DataTable';
import ErrorState from '../components/common/ErrorState';
import FormattedNumberInput from '../components/common/FormattedNumberInput';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import type { Product, Sale, SalePayload } from '../types/api';
import { formatCompactNumber, formatDateTime, formatMoney, formatTitleCase } from '../utils/format';
import {
  fieldLabelClassName,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from '../utils/formStyles';

interface SaleFormState {
  product_id: string;
  customer_id: string;
  quantity: string;
  price: string;
  cost: string;
  deposit_amount: string;
  deposit_paid: boolean;
  sales_channel: string;
  delivery_status: string;
  delivery_date: string;
  delivery_notes: string;
  store_location: string;
  comments: string;
  status: string;
}

const columns: DataTableColumn<Sale>[] = [
  {
    key: 'sale',
    header: 'Sale',
    render: (sale) => (
      <div>
        <p className="font-semibold text-stone-900">{sale.sale_number}</p>
        <p className="text-sm text-stone-500">{sale.Product?.name ?? 'Unknown product'}</p>
      </div>
    ),
  },
  {
    key: 'customer',
    header: 'Customer',
    render: (sale) => (
      <div>
        <p>{sale.Customer?.name ?? 'Walk-in or unspecified'}</p>
        <p className="text-xs text-stone-500 capitalize">{sale.sales_channel ?? 'No channel'}</p>
      </div>
    ),
  },
  {
    key: 'financials',
    header: 'Financials',
    render: (sale) => (
      <div>
        <p className="font-semibold text-stone-900">{formatMoney(sale.total_amount)}</p>
        <p className="text-xs text-stone-500">Profit {formatMoney(sale.profit)}</p>
      </div>
    ),
  },
  {
    key: 'delivery',
    header: 'Delivery',
    render: (sale) => (
      <div className="space-y-2">
        <StatusBadge status={sale.delivery_status} />
        <p className="text-xs text-stone-500">{formatDateTime(sale.updatedAt)}</p>
      </div>
    ),
  },
  {
    key: 'deposit',
    header: 'Deposit',
    render: (sale) => (
      <div>
        <p className="font-semibold text-stone-900">{formatMoney(sale.deposit_amount)}</p>
        <p className="text-xs text-stone-500">{sale.deposit_paid ? 'Paid' : 'Pending'}</p>
      </div>
    ),
  },
];

function createEmptySaleFormState(): SaleFormState {
  return {
    product_id: '',
    customer_id: '',
    quantity: '1',
    price: '',
    cost: '',
    deposit_amount: '0',
    deposit_paid: false,
    sales_channel: 'online',
    delivery_status: 'pending',
    delivery_date: '',
    delivery_notes: '',
    store_location: '',
    comments: '',
    status: 'pending',
  };
}

function createSaleFormState(sale: Sale): SaleFormState {
  return {
    product_id: String(sale.product_id),
    customer_id: sale.customer_id ? String(sale.customer_id) : '',
    quantity: String(sale.quantity),
    price: sale.price,
    cost: sale.cost ?? '',
    deposit_amount: sale.deposit_amount,
    deposit_paid: sale.deposit_paid,
    sales_channel: sale.sales_channel ?? 'online',
    delivery_status: sale.delivery_status,
    delivery_date: sale.delivery_date ? sale.delivery_date.slice(0, 10) : '',
    delivery_notes: sale.delivery_notes ?? '',
    store_location: sale.store_location ?? '',
    comments: sale.comments ?? '',
    status: sale.status,
  };
}

function buildSalePayload(form: SaleFormState): SalePayload {
  return {
    product_id: Number(form.product_id),
    customer_id: form.customer_id ? Number(form.customer_id) : null,
    quantity: Number(form.quantity),
    price: Number(form.price),
    cost: form.cost.trim() ? Number(form.cost) : null,
    deposit_amount: Number(form.deposit_amount || '0'),
    deposit_paid: form.deposit_paid,
    sales_channel: form.sales_channel.trim() || null,
    delivery_status: form.delivery_status,
    delivery_date: form.delivery_date || null,
    delivery_notes: form.delivery_notes.trim() || null,
    store_location: form.store_location.trim() || null,
    comments: form.comments.trim() || null,
    status: form.status,
  };
}

function findProduct(products: Product[], productId: string) {
  return products.find((product) => product.id === Number(productId));
}

export default function SalesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);
  const [formState, setFormState] = useState<SaleFormState>(createEmptySaleFormState);
  const [feedback, setFeedback] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);

  const salesQuery = useQuery({
    queryKey: ['sales'],
    queryFn: fetchSales,
  });
  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: fetchCustomers,
  });
  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const saleMutation = useMutation({
    mutationFn: async (payload: SalePayload) => {
      if (selectedSaleId !== null) {
        return updateSale(selectedSaleId, payload);
      }

      return createSale(payload);
    },
    onSuccess: async (sale) => {
      setFeedback(selectedSaleId ? 'Sale updated successfully.' : 'Sale created successfully.');
      setSelectedSaleId(sale.id);
      setFormState(createSaleFormState(sale));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['sales'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['revenue-trend'] }),
        queryClient.invalidateQueries({ queryKey: ['sales-by-channel'] }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (saleId: number) => deleteSale(saleId),
    onSuccess: async (message) => {
      setFeedback(message);
      setSelectedSaleId(null);
      setFormState(createEmptySaleFormState());
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['sales'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['revenue-trend'] }),
        queryClient.invalidateQueries({ queryKey: ['sales-by-channel'] }),
      ]);
    },
  });

  const sales = salesQuery.data ?? [];
  const customers = customersQuery.data ?? [];
  const products = productsQuery.data ?? [];
  const selectedSale = useMemo(
    () => sales.find((sale) => sale.id === selectedSaleId) ?? null,
    [sales, selectedSaleId],
  );

  if (salesQuery.isLoading || customersQuery.isLoading || productsQuery.isLoading) {
    return <LoadingState title="Loading sales" description="Preparing products, customers and sales records." />;
  }

  const error = [salesQuery.error, customersQuery.error, productsQuery.error].find(Boolean);
  if (error) {
    return <ErrorState title="Sales unavailable" error={error} />;
  }

  const query = deferredSearch.trim().toLowerCase();
  const filteredSales = sales.filter((sale) => {
    if (!query) {
      return true;
    }

    return [
      sale.sale_number,
      sale.Product?.name ?? '',
      sale.Customer?.name ?? '',
      sale.sales_channel ?? '',
      sale.delivery_status,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total_amount), 0);
  const deliveredSales = sales.filter((sale) => sale.delivery_status === 'delivered').length;
  const pendingDeposits = sales.filter((sale) => !sale.deposit_paid).length;
  const previewTotal = Number(formState.quantity || '0') * Number(formState.price || '0');
  const previewProfit = previewTotal - (Number(formState.cost || '0') * Number(formState.quantity || '0'));

  function handleSelectSale(sale: Sale) {
    setSelectedSaleId(sale.id);
    setFormState(createSaleFormState(sale));
    setFeedback(null);
  }

  function handleResetForm() {
    setSelectedSaleId(null);
    setFormState(createEmptySaleFormState());
    setFeedback(null);
  }

  function updateFormField<Key extends keyof SaleFormState>(key: Key, value: SaleFormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  function handleProductChange(productId: string) {
    const product = findProduct(products, productId);

    setFormState((current) => ({
      ...current,
      product_id: productId,
      price: current.price || (product?.sale_price ?? ''),
      cost: current.cost || (product?.value_arg ?? ''),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    try {
      await saleMutation.mutateAsync(buildSalePayload(formState));
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  async function handleDeleteSale() {
    if (selectedSaleId === null) {
      return;
    }

    setFeedback(null);

    try {
      await deleteMutation.mutateAsync(selectedSaleId);
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operations"
        title="Sales flow integrated with delivery and deposits."
        description="The frontend can now create and update sales while keeping deposit tracking and delivery status synced with the backend."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.6rem] bg-[#0d3b3a] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-100">Revenue</p>
          <p className="mt-2 text-3xl font-semibold">{formatMoney(totalRevenue)}</p>
        </div>
        <div className="rounded-[1.6rem] bg-[#bf5f3f] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-100">Delivered</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(deliveredSales)}</p>
        </div>
        <div className="rounded-[1.6rem] bg-[#d6a44d] px-5 py-5 text-stone-950">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-700">Pending deposits</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(pendingDeposits)}</p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.18fr)_minmax(0,0.98fr)]">
        <FormCard
          description="Pick a product and optional customer, then register delivery, deposit and margin details. Clicking a row loads it back for editing."
          eyebrow="Sales form"
          title={selectedSale ? `Editing ${selectedSale.sale_number}` : 'Create sale'}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Product</span>
                <select
                  className={inputClassName}
                  onChange={(event) => handleProductChange(event.target.value)}
                  required
                  value={formState.product_id}
                >
                  <option value="">Select product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={fieldLabelClassName}>Customer</span>
                <select
                  className={inputClassName}
                  onChange={(event) => updateFormField('customer_id', event.target.value)}
                  value={formState.customer_id}
                >
                  <option value="">No customer linked</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label>
                <span className={fieldLabelClassName}>Quantity</span>
                <FormattedNumberInput
                  className={inputClassName}
                  allowDecimals={false}
                  onValueChange={(value) => updateFormField('quantity', value)}
                  value={formState.quantity}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Unit price</span>
                <FormattedNumberInput
                  className={inputClassName}
                  onValueChange={(value) => updateFormField('price', value)}
                  value={formState.price}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Unit cost</span>
                <FormattedNumberInput
                  className={inputClassName}
                  onValueChange={(value) => updateFormField('cost', value)}
                  value={formState.cost}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Deposit</span>
                <FormattedNumberInput
                  className={inputClassName}
                  onValueChange={(value) => updateFormField('deposit_amount', value)}
                  value={formState.deposit_amount}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label>
                <span className={fieldLabelClassName}>Sales channel</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('sales_channel', event.target.value)}
                  value={formState.sales_channel}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Delivery status</span>
                <select
                  className={inputClassName}
                  onChange={(event) => updateFormField('delivery_status', event.target.value)}
                  value={formState.delivery_status}
                >
                  <option value="pending">Pending</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
              <label>
                <span className={fieldLabelClassName}>Delivery date</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('delivery_date', event.target.value)}
                  type="date"
                  value={formState.delivery_date}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Internal status</span>
                <select
                  className={inputClassName}
                  onChange={(event) => updateFormField('status', event.target.value)}
                  value={formState.status}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Store / meeting point</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('store_location', event.target.value)}
                  value={formState.store_location}
                />
              </label>
              <label className="flex items-end gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                <input
                  checked={formState.deposit_paid}
                  className="h-4 w-4 rounded border-stone-300 text-[#bf5f3f] focus:ring-[#bf5f3f]"
                  onChange={(event) => updateFormField('deposit_paid', event.target.checked)}
                  type="checkbox"
                />
                <span>
                  <span className={fieldLabelClassName}>Deposit status</span>
                  <span className="block text-sm text-stone-700">Mark deposit as already paid</span>
                </span>
              </label>
            </div>

            <label>
              <span className={fieldLabelClassName}>Delivery notes</span>
              <textarea
                className={textareaClassName}
                onChange={(event) => updateFormField('delivery_notes', event.target.value)}
                value={formState.delivery_notes}
              />
            </label>

            <label>
              <span className={fieldLabelClassName}>Comments</span>
              <textarea
                className={textareaClassName}
                onChange={(event) => updateFormField('comments', event.target.value)}
                value={formState.comments}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-stone-100 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Total preview</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">{formatMoney(previewTotal)}</p>
              </div>
              <div className="rounded-2xl bg-stone-950 px-4 py-4 text-white">
                <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Profit preview</p>
                <p className="mt-2 text-2xl font-semibold">{formatMoney(previewProfit)}</p>
              </div>
            </div>

            {feedback ? (
              <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-700">{feedback}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button className={primaryButtonClassName} disabled={saleMutation.isPending} type="submit">
                {saleMutation.isPending ? 'Saving...' : selectedSale ? 'Update sale' : 'Create sale'}
              </button>
              <button className={secondaryButtonClassName} onClick={handleResetForm} type="button">
                {selectedSale ? 'Start a new sale' : 'Reset form'}
              </button>
            </div>

            <DangerZone
              actionLabel="Delete selected sale"
              confirmLabel={selectedSale ? `Confirm delete ${selectedSale.sale_number}` : 'Confirm delete sale'}
              description="Deleting a sale updates the operational ledger and the dashboard metrics. Use it when a record was created by mistake or should no longer count."
              disabled={!selectedSale}
              disabledMessage="Select a sale from the table to enable deletion."
              isPending={deleteMutation.isPending}
              onConfirm={handleDeleteSale}
              pendingLabel="Deleting sale..."
              title="Remove sale"
            />
          </form>
        </FormCard>

        <section className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Sales list</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Operational sales ledger
              </h2>
              <p className="mt-2 text-sm text-stone-600">Select a sale to revisit deposit or delivery details.</p>
            </div>
            <label className="block">
              <span className="sr-only">Search sales</span>
              <input
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-[#bf5f3f] focus:bg-white lg:w-80"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by sale, product, customer or channel"
                value={search}
              />
            </label>
          </div>

          <div className="mt-5">
            <DataTable
              columns={columns}
              emptyMessage="No sales match the current search."
              getRowClassName={(sale) => (sale.id === selectedSaleId ? 'bg-orange-50/80' : '')}
              keyField="id"
              onRowClick={handleSelectSale}
              rows={filteredSales}
            />
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {sales.slice(0, 2).map((sale) => (
              <div className="rounded-[1.4rem] bg-stone-50 px-4 py-4" key={sale.id}>
                <p className="text-xs uppercase tracking-[0.18em] text-stone-500">{formatTitleCase(sale.sales_channel)}</p>
                <p className="mt-2 font-semibold text-stone-900">{sale.Product?.name ?? sale.sale_number}</p>
                <p className="mt-1 text-sm text-stone-600">{sale.Customer?.name ?? 'No customer linked'}</p>
                <p className="mt-3 text-sm text-stone-500">
                  Deposit {sale.deposit_paid ? 'already marked as paid' : 'still pending'}.
                </p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
