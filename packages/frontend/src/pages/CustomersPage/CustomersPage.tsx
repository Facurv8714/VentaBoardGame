import { useDeferredValue, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCustomer,
  deleteCustomer,
  fetchCustomers,
  getApiErrorMessage,
  updateCustomer,
} from '../../api/client';
import DangerZone from '../../components/common/DangerZone';
import FormCard from '../../components/common/FormCard';
import DataTable, { type DataTableColumn } from '../../components/common/DataTable';
import ErrorState from '../../components/common/ErrorState';
import LoadingState from '../../components/common/LoadingState';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import type { Customer, CustomerPayload } from '../../types/api';
import { formatCompactNumber, formatDate } from '../../utils/format';
import {
  fieldLabelClassName,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from '../../utils/formStyles';
import { ARG_PROVINCES } from './constants';

interface CustomerFormState {
  name: string;
  email: string;
  phone: string;
  province: string;
  address: string;
  notes: string;
  requires_shipping: boolean;
}

const columns: DataTableColumn<Customer>[] = [
  {
    key: 'name',
    header: 'Customer',
    render: (customer) => (
      <div>
        <p className="font-semibold text-stone-900">{customer.name}</p>
      </div>
    ),
  },
  {
    key: 'contact',
    header: 'Contact',
    render: (customer) => (
      <div className="space-y-1">
        <p>{customer.email ?? 'Sin email'}</p>
        <p className="text-xs text-stone-500">{customer.phone ?? 'Sin telefono'}</p>
      </div>
    ),
  },
  {
    key: 'location',
    header: 'Provincia',
    render: (customer) => (
      <div>
        <p>{customer.province ?? 'Sin provincia'}</p>
      </div>
    ),
  },
  {
    key: 'notes',
    header: 'Notas',
    render: (customer) => customer.notes ?? 'Sin notas',
  },
  {
    key: 'requires_shipping',
    header: 'Requiere envío',
    render: (customer) => <StatusBadge status={customer.requires_shipping ? 'Si' : 'No'} />,
  },
];

function createEmptyCustomerFormState(): CustomerFormState {
  return {
    name: '',
    email: '',
    phone: '',
    province: '',
    address: '',
    notes: '',
    requires_shipping: false,
  };
}

function createCustomerFormState(customer: Customer): CustomerFormState {
  return {
    name: customer.name,
    email: customer.email ?? '',
    phone: customer.phone ?? '',
    province: customer.province ?? '',
    address: customer.address ?? '',
    notes: customer.notes ?? '',
    requires_shipping: customer.requires_shipping ?? false,
  };
}

function buildCustomerPayload(form: CustomerFormState): CustomerPayload {
  return {
    name: form.name.trim(),
    email: form.email.trim() || null,
    phone: form.phone.trim() || null,
    province: form.province.trim() || null,
    address: form.address.trim() || null,
    notes: form.notes.trim() || null,
    requires_shipping: form.requires_shipping,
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
      setFeedback(selectedCustomerId ? 'Cliente actualizado correctamente.' : 'Cliente creado correctamente.');
      setSelectedCustomerId(customer.id);
      setFormState(createCustomerFormState(customer));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['customers'] }),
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

    return [customer.name, customer.email ?? '', customer.province ?? '']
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

  const provinces = new Set(customers.map((customer) => customer.province).filter(Boolean));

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
      <PageHeader eyebrow="Clientes" />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.6rem] bg-[#0d3b3a] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-100">Customers</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(customers.length)}</p>
        </div>
        {/* <div className="rounded-[1.6rem] bg-[#bf5f3f] px-5 py-5 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-orange-100">Active</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(activeCustomers)}</p>
        </div> */}
        <div className="rounded-[1.6rem] bg-[#d6a44d] px-5 py-5 text-stone-950">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-700">Provincias</p>
          <p className="mt-2 text-3xl font-semibold">{formatCompactNumber(provinces.size)}</p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1.12fr)]">
        <FormCard
          eyebrow="Form cliente"
          title={selectedCustomer ? `Editando cliente: ${selectedCustomer.name}` : 'Nuevo cliente'}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Nombre</span>
                <input
                  className={inputClassName}
                  onChange={(e) => updateFormField('name', e.target.value)}
                  required
                  value={formState.name}
                />
              </label>

              <label>
                <span className={fieldLabelClassName}>Teléfono</span>
                <input
                  className={inputClassName}
                  onChange={(e) => updateFormField('phone', e.target.value)}
                  value={formState.phone}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label>
                <span className={fieldLabelClassName}>Email</span>
                <input
                  type="email"
                  className={inputClassName}
                  onChange={(e) => updateFormField('email', e.target.value)}
                  value={formState.email}
                />
              </label>

              <label>
                <span className={fieldLabelClassName}>Provincia</span>
                <select
                  className={inputClassName}
                  value={formState.province}
                  onChange={(e) => updateFormField('province', e.target.value)}
                >
                  <option value="">Seleccionar provincia</option>

                  {ARG_PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              <span className={fieldLabelClassName}>Dirección</span>
              <textarea
                className={textareaClassName}
                onChange={(e) => updateFormField('address', e.target.value)}
                value={formState.address}
              />
            </label>

            <label>
              <span className={fieldLabelClassName}>Notas</span>
              <textarea
                className={textareaClassName}
                onChange={(e) => updateFormField('notes', e.target.value)}
                value={formState.notes}
              />
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formState.requires_shipping}
                onChange={(e) => updateFormField('requires_shipping', e.target.checked)}
              />
              <span className="text-sm">Requiere envío</span>
            </label>

            {feedback && (
              <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-700">
                {feedback}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button className={primaryButtonClassName} disabled={customerMutation.isPending} type="submit">
                {customerMutation.isPending ? 'Guardando...' : selectedCustomer ? 'Actualizar' : 'Crear cliente'}
              </button>

              <button className={secondaryButtonClassName} onClick={handleResetForm} type="button"  disabled={!selectedCustomer}>
                Nuevo cliente +
              </button>

              <DangerZone
                actionLabel="Eliminar cliente"
                confirmLabel="Confirmar eliminación"
                disabled={!selectedCustomer}
                isPending={deleteMutation.isPending}
                onConfirm={handleDeleteCustomer}
                pendingLabel="Eliminando..."
              />
            </div>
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
