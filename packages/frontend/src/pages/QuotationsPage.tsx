import { useDeferredValue, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createQuotation,
  deleteQuotation,
  fetchCustomers,
  fetchProducts,
  fetchQuotations,
  getApiErrorMessage,
  sendQuotation,
  updateQuotation,
} from '../api/client';
import DangerZone from '../components/common/DangerZone';
import FormCard from '../components/common/FormCard';
import DataTable, { type DataTableColumn } from '../components/common/DataTable';
import ErrorState from '../components/common/ErrorState';
import FormattedNumberInput from '../components/common/FormattedNumberInput';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import type { Product, Quotation, QuotationItemPayload, QuotationPayload } from '../types/api';
import { formatCompactNumber, formatDate, formatMoney, toNumber } from '../utils/format';
import {
  fieldLabelClassName,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from '../utils/formStyles';

interface QuotationItemFormState {
  product_id: string;
  quantity: string;
  unit_price: string;
  discount_percent: string;
  notes: string;
}

interface QuotationFormState {
  customer_id: string;
  validity_days: string;
  notes: string;
  discount_percent: string;
  tax_amount: string;
  items: QuotationItemFormState[];
}

const columns: DataTableColumn<Quotation>[] = [
  {
    key: 'quotation',
    header: 'Quotation',
    render: (quotation) => (
      <div>
        <p className="font-semibold text-stone-900">{quotation.quotation_number}</p>
        <p className="text-sm text-stone-500">{quotation.Customer?.name ?? 'Unknown customer'}</p>
      </div>
    ),
  },
  {
    key: 'value',
    header: 'Value',
    render: (quotation) => (
      <div>
        <p className="font-semibold text-stone-900">{formatMoney(quotation.final_amount ?? quotation.total_amount_sale)}</p>
        <p className="text-xs text-stone-500">{formatCompactNumber(quotation.QuotationItems?.length ?? 0)} items</p>
      </div>
    ),
  },
  {
    key: 'validity',
    header: 'Validity',
    render: (quotation) => (
      <div>
        <p>{formatDate(quotation.valid_until)}</p>
        <p className="text-xs text-stone-500">{quotation.validity_days} days</p>
      </div>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (quotation) => <StatusBadge status={quotation.status} />,
  },
];

function createEmptyItemState(): QuotationItemFormState {
  return {
    product_id: '',
    quantity: '1',
    unit_price: '',
    discount_percent: '0',
    notes: '',
  };
}

function createEmptyQuotationFormState(): QuotationFormState {
  return {
    customer_id: '',
    validity_days: '30',
    notes: '',
    discount_percent: '0',
    tax_amount: '0',
    items: [createEmptyItemState()],
  };
}

function createQuotationFormState(quotation: Quotation): QuotationFormState {
  return {
    customer_id: String(quotation.customer_id),
    validity_days: String(quotation.validity_days),
    notes: quotation.notes ?? '',
    discount_percent: quotation.discount_percent ?? '0',
    tax_amount: quotation.tax_amount ?? '0',
    items: (quotation.QuotationItems ?? []).map((item) => ({
      product_id: String(item.product_id),
      quantity: String(item.quantity),
      unit_price: item.unit_price ?? '',
      discount_percent: item.discount_percent ?? '0',
      notes: item.notes ?? '',
    })),
  };
}

function buildQuotationPayload(form: QuotationFormState): QuotationPayload {
  const items: QuotationItemPayload[] = form.items
    .filter((item) => item.product_id)
    .map((item) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity),
      unit_price: item.unit_price.trim() ? Number(item.unit_price) : undefined,
      discount_percent: item.discount_percent.trim() ? Number(item.discount_percent) : 0,
      notes: item.notes.trim() || null,
    }));

  return {
    customer_id: Number(form.customer_id),
    validity_days: Number(form.validity_days),
    notes: form.notes.trim() || null,
    discount_percent: Number(form.discount_percent || '0'),
    tax_amount: Number(form.tax_amount || '0'),
    items,
  };
}

function findProduct(products: Product[], productId: string) {
  return products.find((product) => product.id === Number(productId));
}

export default function QuotationsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedQuotationId, setSelectedQuotationId] = useState<number | null>(null);
  const [formState, setFormState] = useState<QuotationFormState>(createEmptyQuotationFormState);
  const [feedback, setFeedback] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);

  const quotationsQuery = useQuery({
    queryKey: ['quotations'],
    queryFn: fetchQuotations,
  });
  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: fetchCustomers,
  });
  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const quotationMutation = useMutation({
    mutationFn: async (payload: QuotationPayload) => {
      if (selectedQuotationId !== null) {
        return updateQuotation(selectedQuotationId, payload);
      }

      return createQuotation(payload);
    },
    onSuccess: async (quotation) => {
      setFeedback(selectedQuotationId ? 'Quotation updated successfully.' : 'Quotation created successfully.');
      setSelectedQuotationId(quotation.id);
      setFormState(createQuotationFormState(quotation));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (quotationId: number) => deleteQuotation(quotationId),
    onSuccess: async (message) => {
      setFeedback(message);
      setSelectedQuotationId(null);
      setFormState(createEmptyQuotationFormState());
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
      ]);
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (quotationId: number) => sendQuotation(quotationId),
    onSuccess: async (quotation) => {
      setFeedback('Quotation sent successfully.');
      setSelectedQuotationId(quotation.id);
      setFormState(createQuotationFormState(quotation));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
      ]);
    },
  });

  const quotations = quotationsQuery.data ?? [];
  const customers = customersQuery.data ?? [];
  const products = productsQuery.data ?? [];
  const selectedQuotation = useMemo(
    () => quotations.find((quotation) => quotation.id === selectedQuotationId) ?? null,
    [quotations, selectedQuotationId],
  );

  if (quotationsQuery.isLoading || customersQuery.isLoading || productsQuery.isLoading) {
    return <LoadingState title="Loading quotations" description="Preparing customers, products and quotation records." />;
  }

  const error = [quotationsQuery.error, customersQuery.error, productsQuery.error].find(Boolean);
  if (error) {
    return <ErrorState title="Quotations unavailable" error={error} />;
  }

  const query = deferredSearch.trim().toLowerCase();
  const filteredQuotations = quotations.filter((quotation) => {
    if (!query) {
      return true;
    }

    return [quotation.quotation_number, quotation.Customer?.name ?? '', quotation.status]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  const draftCount = quotations.filter((quotation) => quotation.status === 'draft').length;
  const sentCount = quotations.filter((quotation) => quotation.status === 'sent').length;
  const isDraftEditable = !selectedQuotation || selectedQuotation.status === 'draft';
  const itemPreviewTotal = formState.items.reduce((sum, item) => {
    const quantity = Number(item.quantity || '0');
    const unitPrice = item.unit_price.trim()
      ? Number(item.unit_price)
      : toNumber(findProduct(products, item.product_id)?.sale_price);
    const discountFactor = 1 - Number(item.discount_percent || '0') / 100;
    return sum + (quantity * unitPrice * discountFactor);
  }, 0);
  const previewTax = Number(formState.tax_amount || '0');
  const previewDiscount = itemPreviewTotal * (Number(formState.discount_percent || '0') / 100);
  const previewFinal = itemPreviewTotal - previewDiscount + previewTax;

  function handleSelectQuotation(quotation: Quotation) {
    setSelectedQuotationId(quotation.id);
    setFormState(createQuotationFormState(quotation));
    setFeedback(null);
  }

  function handleResetForm() {
    setSelectedQuotationId(null);
    setFormState(createEmptyQuotationFormState());
    setFeedback(null);
  }

  function updateFormField<Key extends keyof QuotationFormState>(key: Key, value: QuotationFormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  function updateItem(index: number, key: keyof QuotationItemFormState, value: string) {
    setFormState((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item)),
    }));
  }

  function handleProductChange(index: number, productId: string) {
    const product = findProduct(products, productId);

    setFormState((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }

        return {
          ...item,
          product_id: productId,
          unit_price: item.unit_price || (product?.sale_price ?? ''),
        };
      }),
    }));
  }

  function addItem() {
    setFormState((current) => ({ ...current, items: [...current.items, createEmptyItemState()] }));
  }

  function removeItem(index: number) {
    setFormState((current) => ({
      ...current,
      items: current.items.length === 1 ? current.items : current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    try {
      await quotationMutation.mutateAsync(buildQuotationPayload(formState));
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  async function handleSendQuotation() {
    if (!selectedQuotationId) {
      return;
    }

    setFeedback(null);

    try {
      await sendMutation.mutateAsync(selectedQuotationId);
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  async function handleDeleteQuotation() {
    if (selectedQuotationId === null) {
      return;
    }

    setFeedback(null);

    try {
      await deleteMutation.mutateAsync(selectedQuotationId);
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Quotes"
        title="Quotations wired to the backend workflow."
        description="You can now create draft quotations, adjust items and send them without leaving the frontend."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.6rem] bg-[#bf5f3f] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-100">Total quotations</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(quotations.length)}</p>
        </div>
        <div className="rounded-[1.6rem] bg-[#0d3b3a] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-100">Drafts</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(draftCount)}</p>
        </div>
        <div className="rounded-[1.6rem] bg-[#d6a44d] px-5 py-5 text-stone-950">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-700">Sent</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(sentCount)}</p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.18fr)_minmax(0,0.98fr)]">
        <FormCard
          description="Select a customer, add one or more products and tune validity or discounts before saving. Draft quotations can also be sent from here."
          eyebrow="Quotation form"
          title={selectedQuotation ? `Editing ${selectedQuotation.quotation_number}` : 'Create quotation'}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Customer</span>
                <select
                  className={inputClassName}
                  disabled={!isDraftEditable}
                  onChange={(event) => updateFormField('customer_id', event.target.value)}
                  required
                  value={formState.customer_id}
                >
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={fieldLabelClassName}>Validity (days)</span>
                <FormattedNumberInput
                  className={inputClassName}
                  disabled={!isDraftEditable}
                  allowDecimals={false}
                  onValueChange={(value) => updateFormField('validity_days', value)}
                  value={formState.validity_days}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Global discount %</span>
                <FormattedNumberInput
                  className={inputClassName}
                  disabled={!isDraftEditable}
                  onValueChange={(value) => updateFormField('discount_percent', value)}
                  value={formState.discount_percent}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Tax / extra charge</span>
                <FormattedNumberInput
                  className={inputClassName}
                  disabled={!isDraftEditable}
                  onValueChange={(value) => updateFormField('tax_amount', value)}
                  value={formState.tax_amount}
                />
              </label>
            </div>

            <label>
              <span className={fieldLabelClassName}>Notes</span>
              <textarea
                className={textareaClassName}
                disabled={!isDraftEditable}
                onChange={(event) => updateFormField('notes', event.target.value)}
                value={formState.notes}
              />
            </label>

            <div className="rounded-[1.5rem] bg-stone-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Items</p>
                  <p className="mt-1 text-sm text-stone-600">Each line is sent as a quotation item to the backend.</p>
                </div>
                <button
                  className={secondaryButtonClassName}
                  disabled={!isDraftEditable}
                  onClick={addItem}
                  type="button"
                >
                  Add item
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {formState.items.map((item, index) => (
                  <div className="rounded-[1.35rem] border border-stone-200 bg-white p-4" key={`${index}-${item.product_id}`}>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                      <label className="xl:col-span-2">
                        <span className={fieldLabelClassName}>Product</span>
                        <select
                          className={inputClassName}
                          disabled={!isDraftEditable}
                          onChange={(event) => handleProductChange(index, event.target.value)}
                          required
                          value={item.product_id}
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
                        <span className={fieldLabelClassName}>Quantity</span>
                        <FormattedNumberInput
                          className={inputClassName}
                          disabled={!isDraftEditable}
                          allowDecimals={false}
                          onValueChange={(value) => updateItem(index, 'quantity', value)}
                          value={item.quantity}
                        />
                      </label>
                      <label>
                        <span className={fieldLabelClassName}>Unit price</span>
                        <FormattedNumberInput
                          className={inputClassName}
                          disabled={!isDraftEditable}
                          onValueChange={(value) => updateItem(index, 'unit_price', value)}
                          value={item.unit_price}
                        />
                      </label>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
                      <label>
                        <span className={fieldLabelClassName}>Item notes</span>
                        <input
                          className={inputClassName}
                          disabled={!isDraftEditable}
                          onChange={(event) => updateItem(index, 'notes', event.target.value)}
                          value={item.notes}
                        />
                      </label>
                      <div className="grid gap-4 md:grid-cols-2">
                        <label>
                          <span className={fieldLabelClassName}>Discount %</span>
                          <FormattedNumberInput
                            className={inputClassName}
                            disabled={!isDraftEditable}
                            onValueChange={(value) => updateItem(index, 'discount_percent', value)}
                            value={item.discount_percent}
                          />
                        </label>
                        <div className="flex items-end">
                          <button
                            className={secondaryButtonClassName}
                            disabled={!isDraftEditable || formState.items.length === 1}
                            onClick={() => removeItem(index)}
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-stone-100 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Items total</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">{formatMoney(itemPreviewTotal)}</p>
              </div>
              <div className="rounded-2xl bg-stone-100 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Discount + tax</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">{formatMoney(previewTax - previewDiscount)}</p>
              </div>
              <div className="rounded-2xl bg-stone-950 px-4 py-4 text-white">
                <p className="text-xs uppercase tracking-[0.2em] text-stone-400">Final preview</p>
                <p className="mt-2 text-2xl font-semibold">{formatMoney(previewFinal)}</p>
              </div>
            </div>

            {!isDraftEditable ? (
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Only draft quotations can be edited. Use the button below to start a new one.
              </p>
            ) : null}

            {feedback ? (
              <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-700">{feedback}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                className={primaryButtonClassName}
                disabled={quotationMutation.isPending || !isDraftEditable}
                type="submit"
              >
                {quotationMutation.isPending ? 'Saving...' : selectedQuotation ? 'Update quotation' : 'Create quotation'}
              </button>
              {selectedQuotation && selectedQuotation.status === 'draft' ? (
                <button
                  className={secondaryButtonClassName}
                  disabled={sendMutation.isPending}
                  onClick={handleSendQuotation}
                  type="button"
                >
                  {sendMutation.isPending ? 'Sending...' : 'Send quotation'}
                </button>
              ) : null}
              <button className={secondaryButtonClassName} onClick={handleResetForm} type="button">
                {selectedQuotation ? 'Start a new quotation' : 'Reset form'}
              </button>
            </div>

            <DangerZone
              actionLabel="Delete selected quotation"
              confirmLabel={selectedQuotation ? `Confirm delete ${selectedQuotation.quotation_number}` : 'Confirm delete quotation'}
              description="Only draft quotations can be deleted. Sent or accepted quotations stay locked so the negotiation history remains intact."
              disabled={!selectedQuotation || selectedQuotation.status !== 'draft'}
              disabledMessage={
                selectedQuotation
                  ? 'This quotation is no longer in draft status, so the backend will not allow deletion.'
                  : 'Select a quotation from the table to enable deletion.'
              }
              isPending={deleteMutation.isPending}
              onConfirm={handleDeleteQuotation}
              pendingLabel="Deleting quotation..."
              title="Remove quotation"
            />
          </form>
        </FormCard>

        <section className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Quotation registry</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Negotiation board
              </h2>
              <p className="mt-2 text-sm text-stone-600">Pick a row to continue editing a draft or inspect a sent quotation.</p>
            </div>
            <label className="block">
              <span className="sr-only">Search quotations</span>
              <input
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-[#bf5f3f] focus:bg-white lg:w-80"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by number, customer or status"
                value={search}
              />
            </label>
          </div>

          <div className="mt-5">
            <DataTable
              columns={columns}
              emptyMessage="No quotations match the current search."
              getRowClassName={(quotation) => (quotation.id === selectedQuotationId ? 'bg-orange-50/80' : '')}
              keyField="id"
              onRowClick={handleSelectQuotation}
              rows={filteredQuotations}
            />
          </div>
        </section>
      </section>
    </div>
  );
}
