import { useDeferredValue, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCustomer,
  deleteCustomer,
  fetchCustomers,
  getApiErrorMessage,
  updateCustomer,
} from '../api/client';
import DangerZone from '../components/common/DangerZone';
import FormCard from '../components/common/FormCard';
import DataTable, { type DataTableColumn } from '../components/common/DataTable';
import ErrorState from '../components/common/ErrorState';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import type { Customer, CustomerPayload } from '../types/api';
import { formatCompactNumber, formatDate } from '../utils/format';
import {
  fieldLabelClassName,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from '../utils/formStyles';

interface CustomerFormState {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  tax_id: string;
  company_name: string;
  notes: string;
  is_active: boolean;
}

const columns: DataTableColumn<Customer>[] = [
  {
    key: 'name',
    header: 'Customer',
    render: (customer) => (
      <div>
        <p className="font-semibold text-stone-900">{customer.name}</p>
        <p className="text-sm text-stone-500">{customer.company_name ?? 'Individual buyer'}</p>
      </div>
    ),
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (customer) => (
      <div className="space-y-1">
        <p>{customer.email ?? 'No email'}</p>
        <p className="text-xs text-stone-500">{customer.phone ?? 'No phone'}</p>
      </div>
    ),
  },
  {
    key: 'location',
    header: 'Location',
    render: (customer) => (
      <div>
        <p>{customer.city ?? 'No city'}</p>
        <p className="text-xs text-stone-500">{customer.country ?? 'No country'}</p>
      </div>
    ),
  },
  {
    key: 'created',
    header: 'Added',
    render: (customer) => formatDate(customer.createdAt),
  },
  {
    key: 'status',
    header: 'Status',
    render: (customer) => <StatusBadge status={customer.is_active ? 'accepted' : 'cancelled'} />,
  },
];

function createEmptyCustomerFormState(): CustomerFormState {
  return {
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    tax_id: '',
    company_name: '',
    notes: '',
    is_active: true,
  };
}

function createCustomerFormState(customer: Customer): CustomerFormState {
  return {
    name: customer.name,
    email: customer.email ?? '',
    phone: customer.phone ?? '',
    address: customer.address ?? '',
    city: customer.city ?? '',
    country: customer.country ?? '',
    tax_id: customer.tax_id ?? '',
    company_name: customer.company_name ?? '',
    notes: customer.notes ?? '',
    is_active: customer.is_active,
  };
}

function buildCustomerPayload(form: CustomerFormState): CustomerPayload {
  return {
    name: form.name.trim(),
    email: form.email.trim() || null,
    phone: form.phone.trim() || null,
    address: form.address.trim() || null,
    city: form.city.trim() || null,
    country: form.country.trim() || null,
    tax_id: form.tax_id.trim() || null,
    company_name: form.company_name.trim() || null,
    notes: form.notes.trim() || null,
    is_active: form.is_active,
  };
}

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CustomerFormState>(createEmptyCustomerFormState);
  const [feedback, setFeedback] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);

  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: fetchCustomers,
  });

  const customerMutation = useMutation({
    mutationFn: async (payload: CustomerPayload) => {
      if (selectedCustomerId !== null) {
        return updateCustomer(selectedCustomerId, payload);
      }

      return createCustomer(payload);
    },
    onSuccess: async (customer) => {
      setFeedback(selectedCustomerId ? 'Customer updated successfully.' : 'Customer created successfully.');
      setSelectedCustomerId(customer.id);
      setFormState(createCustomerFormState(customer));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['customers'] }),
        queryClient.invalidateQueries({ queryKey: ['quotations'] }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (customerId: number) => deleteCustomer(customerId),
    onSuccess: async (message) => {
      setFeedback(message);
      setSelectedCustomerId(null);
      setFormState(createEmptyCustomerFormState());
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['customers'] }),
        queryClient.invalidateQueries({ queryKey: ['quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['sales'] }),
      ]);
    },
  });

  const customers = customersQuery.data ?? [];
  const selectedCustomer = useMemo(
    () => customers.find((customer) => customer.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId],
  );

  const query = deferredSearch.trim().toLowerCase();
  const filteredCustomers = customers.filter((customer) => {
    if (!query) {
      return true;
    }

    return [customer.name, customer.email ?? '', customer.company_name ?? '', customer.country ?? '']
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  if (customersQuery.isLoading) {
    return <LoadingState title="Loading customers" description="Fetching the customer registry from the backend." />;
  }

  if (customersQuery.isError) {
    return <ErrorState title="Customers unavailable" error={customersQuery.error} />;
  }

  const activeCustomers = customers.filter((customer) => customer.is_active).length;
  const countries = new Set(customers.map((customer) => customer.country).filter(Boolean));

  function handleSelectCustomer(customer: Customer) {
    setSelectedCustomerId(customer.id);
    setFormState(createCustomerFormState(customer));
    setFeedback(null);
  }

  function handleResetForm() {
    setSelectedCustomerId(null);
    setFormState(createEmptyCustomerFormState());
    setFeedback(null);
  }

  function updateFormField<Key extends keyof CustomerFormState>(key: Key, value: CustomerFormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    try {
      await customerMutation.mutateAsync(buildCustomerPayload(formState));
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  async function handleDeleteCustomer() {
    if (selectedCustomerId === null) {
      return;
    }

    setFeedback(null);

    try {
      await deleteMutation.mutateAsync(selectedCustomerId);
    } catch (error) {
      setFeedback(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="CRM"
        title="Customer relationships with live backend data."
        description="You can now add and update customer records from the same frontend that consumes the live backend."
      />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.6rem] bg-[#0d3b3a] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-100">Customers</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(customers.length)}</p>
        </div>
        <div className="rounded-[1.6rem] bg-[#bf5f3f] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-100">Active</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(activeCustomers)}</p>
        </div>
        <div className="rounded-[1.6rem] bg-[#d6a44d] px-5 py-5 text-stone-950">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-700">Countries</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(countries.size)}</p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1.12fr)]">
        <FormCard
          description="Create a new buyer profile or click an existing row to update contact details, geography and notes."
          eyebrow="Customer form"
          title={selectedCustomer ? `Editing ${selectedCustomer.name}` : 'Create customer'}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Name</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('name', event.target.value)}
                  required
                  value={formState.name}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Company</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('company_name', event.target.value)}
                  value={formState.company_name}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Email</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('email', event.target.value)}
                  type="email"
                  value={formState.email}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Phone</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('phone', event.target.value)}
                  value={formState.phone}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>City</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('city', event.target.value)}
                  value={formState.city}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Country</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('country', event.target.value)}
                  value={formState.country}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Tax ID</span>
                <input
                  className={inputClassName}
                  onChange={(event) => updateFormField('tax_id', event.target.value)}
                  value={formState.tax_id}
                />
              </label>
              <label className="flex items-end gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                <input
                  checked={formState.is_active}
                  className="h-4 w-4 rounded border-stone-300 text-[#bf5f3f] focus:ring-[#bf5f3f]"
                  onChange={(event) => updateFormField('is_active', event.target.checked)}
                  type="checkbox"
                />
                <span>
                  <span className={fieldLabelClassName}>Status</span>
                  <span className="block text-sm text-stone-700">Keep this customer active</span>
                </span>
              </label>
            </div>

            <label>
              <span className={fieldLabelClassName}>Address</span>
              <textarea
                className={textareaClassName}
                onChange={(event) => updateFormField('address', event.target.value)}
                value={formState.address}
              />
            </label>

            <label>
              <span className={fieldLabelClassName}>Notes</span>
              <textarea
                className={textareaClassName}
                onChange={(event) => updateFormField('notes', event.target.value)}
                value={formState.notes}
              />
            </label>

            {feedback ? (
              <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-700">{feedback}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button className={primaryButtonClassName} disabled={customerMutation.isPending} type="submit">
                {customerMutation.isPending ? 'Saving...' : selectedCustomer ? 'Update customer' : 'Create customer'}
              </button>
              <button className={secondaryButtonClassName} onClick={handleResetForm} type="button">
                {selectedCustomer ? 'Start a new customer' : 'Reset form'}
              </button>
            </div>

            <DangerZone
              actionLabel="Delete selected customer"
              confirmLabel={selectedCustomer ? `Confirm delete ${selectedCustomer.name}` : 'Confirm delete customer'}
              description="Deleting a customer removes the profile from the registry. If there are linked records that prevent deletion, the backend response will appear here."
              disabled={!selectedCustomer}
              disabledMessage="Select a customer from the table to enable deletion."
              isPending={deleteMutation.isPending}
              onConfirm={handleDeleteCustomer}
              pendingLabel="Deleting customer..."
              title="Remove customer"
            />
          </form>
        </FormCard>

        <section className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Customer list</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Buyer registry
              </h2>
              <p className="mt-2 text-sm text-stone-600">Click any row to open it in edit mode.</p>
            </div>
            <label className="block">
              <span className="sr-only">Search customers</span>
              <input
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-[#bf5f3f] focus:bg-white lg:w-80"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, email or company"
                value={search}
              />
            </label>
          </div>

          <div className="mt-5">
            <DataTable
              columns={columns}
              emptyMessage="No customers match the current search."
              getRowClassName={(customer) => (customer.id === selectedCustomerId ? 'bg-orange-50/80' : '')}
              keyField="id"
              onRowClick={handleSelectCustomer}
              rows={filteredCustomers}
            />
          </div>
        </section>
      </section>
    </div>
  );
}
