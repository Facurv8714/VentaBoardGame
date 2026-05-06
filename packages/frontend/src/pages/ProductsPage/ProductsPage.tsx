import { useDeferredValue, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProduct,
  deleteProduct,
  fetchExchangeRates,
  fetchProducts,
  getApiErrorMessage,
  updateProduct,
} from '../../api/client';
import DangerZone from '../../components/common/DangerZone';
import FormCard from '../../components/common/FormCard';
import DataTable, { type DataTableColumn } from '../../components/common/DataTable';
import ErrorState from '../../components/common/ErrorState';
import FormattedNumberInput from '../../components/common/FormattedNumberInput';
import LoadingState from '../../components/common/LoadingState';
import PageHeader from '../../components/common/PageHeader';
import type { Product, ProductPayload } from '../../types/api';
import { formatMoney, formatNumberInput } from '../../utils/format';
import {
  fieldLabelClassName,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  textareaClassName,
} from '../../utils/formStyles';

interface ProductFormState {
  name: string;
  value_clp: string;
  sale_price: string;
  observation: string;
}

const columns: DataTableColumn<Product>[] = [
  {
    key: 'product',
    header: 'Juego',
    render: (product) => (
      <div>
        <p className="font-semibold text-stone-900">{product.name}</p>
        <p className="text-sm text-stone-500">{product.observation ?? 'Sin observacion'}</p>
      </div>
    ),
  },
  {
    key: 'purchase',
    header: 'Valores',
    render: (product) => (
      <div className="space-y-1">
        <p>CLP {formatMoney(product.value_clp)}</p>
        <p className="text-xs text-stone-500">ARG {formatMoney(product.value_arg)}</p>
      </div>
    ),
  },
  {
    key: 'sale',
    header: 'Venta',
    render: (product) => (
      <div>
        <p className="font-semibold text-stone-900">{formatMoney(product.sale_price)}</p>
        <p className="text-xs text-stone-500">Precio configurado</p>
      </div>
    ),
  },
  {
    key: 'profit',
    header: 'Ganancia',
    render: (product) => (
      <div>
        <p className="font-semibold text-stone-900">{formatMoney(product.profit)}</p>
        <p className="text-xs text-stone-500">{Number(product.profit) >= 0 ? 'Margen positivo' : 'Margen negativo'}</p>
      </div>
    ),
  },
];

function createEmptyProductFormState(): ProductFormState {
  return {
    name: '',
    value_clp: '',
    sale_price: '',
    observation: '',
  };
}

function createProductFormState(product: Product): ProductFormState {
  return {
    name: product.name,
    value_clp: product.value_clp,
    sale_price: product.sale_price,
    observation: product.observation ?? '',
  };
}

function buildProductPayload(form: ProductFormState): ProductPayload {
  return {
    name: form.name.trim(),
    value_clp: Number(form.value_clp),
    sale_price: Number(form.sale_price),
    observation: form.observation.trim() || null,
  };
}

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [formState, setFormState] = useState<ProductFormState>(createEmptyProductFormState);
  const [productFeedback, setProductFeedback] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search);

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });
  const exchangeRatesQuery = useQuery({
    queryKey: ['exchange-rates'],
    queryFn: fetchExchangeRates,
  });

  const productMutation = useMutation({
    mutationFn: async (payload: ProductPayload) => {
      if (selectedProductId !== null) {
        return updateProduct(selectedProductId, payload);
      }

      return createProduct(payload);
    },
    onSuccess: async (product) => {
      setProductFeedback(selectedProductId ? 'Juego actualizado correctamente.' : 'Juego creado correctamente.');
      setSelectedProductId(product.id);
      setFormState(createProductFormState(product));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (productId: number) => deleteProduct(productId),
    onSuccess: async (message) => {
      setProductFeedback(message);
      setSelectedProductId(null);
      setFormState(createEmptyProductFormState());
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
    },
  });

  const products = productsQuery.data ?? [];
  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedProductId) ?? null,
    [products, selectedProductId],
  );

  const query = deferredSearch.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    if (!query) {
      return true;
    }

    return [product.name, product.observation ?? '']
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  if (productsQuery.isLoading || exchangeRatesQuery.isLoading) {
    return <LoadingState title="Loading products" description="Pulling catalog information from the API." />;
  }

  if (productsQuery.isError || exchangeRatesQuery.isError) {
    return <ErrorState title="Products unavailable" error={productsQuery.error ?? exchangeRatesQuery.error} />;
  }

  const hasExchangeRates = Boolean(exchangeRatesQuery.data && Number(exchangeRatesQuery.data.dollar_clp) > 0 && Number(exchangeRatesQuery.data.dollar_arg) > 0);
  const computedValueArg = hasExchangeRates && exchangeRatesQuery.data
    ? (Number(formState.value_clp || '0') / Number(exchangeRatesQuery.data.dollar_clp)) * Number(exchangeRatesQuery.data.dollar_arg)
    : null;
  const computedProfit = computedValueArg !== null ? Number(formState.sale_price || '0') - computedValueArg : null;

  function handleSelectProduct(product: Product) {
    setSelectedProductId(product.id);
    setFormState(createProductFormState(product));
    setProductFeedback(null);
  }

  function handleResetForm() {
    setSelectedProductId(null);
    setFormState(createEmptyProductFormState());
    setProductFeedback(null);
  }

  function updateFormField<Key extends keyof ProductFormState>(key: Key, value: ProductFormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProductFeedback(null);

    try {
      await productMutation.mutateAsync(buildProductPayload(formState));
    } catch (error) {
      setProductFeedback(getApiErrorMessage(error));
    }
  }

  async function handleDeleteProduct() {
    if (selectedProductId === null) {
      return;
    }

    setProductFeedback(null);

    try {
      await deleteMutation.mutateAsync(selectedProductId);
    } catch (error) {
      setProductFeedback(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Catalogo" />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1.12fr)]">
        <FormCard
          description="Cargá un juego nuevo o seleccioná uno de la tabla para editarlo."
          eyebrow="Formulario de producto"
          title={selectedProduct ? `Editando ${selectedProduct.name}` : 'Crear juego'}
        >
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label>
              <span className={fieldLabelClassName}>Nombre</span>
              <input
                className={inputClassName}
                onChange={(event) => updateFormField('name', event.target.value)}
                required
                value={formState.name}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label>
                <span className={fieldLabelClassName}>Valor CLP</span>
                <FormattedNumberInput
                  className={inputClassName}
                  onValueChange={(value) => updateFormField('value_clp', value)}
                  required
                  value={formState.value_clp}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Valor ARG</span>
                <input
                  className={`${inputClassName} bg-stone-100 text-stone-500`}
                  readOnly
                  value={computedValueArg !== null ? formatNumberInput(computedValueArg) : 'Requiere cotizacion global'}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Precio Venta</span>
                <FormattedNumberInput
                  className={inputClassName}
                  onValueChange={(value) => updateFormField('sale_price', value)}
                  required
                  value={formState.sale_price}
                />
              </label>
              <label>
                <span className={fieldLabelClassName}>Ganancia</span>
                <input
                  className={`${inputClassName} bg-stone-100 text-stone-500`}
                  readOnly
                  value={computedProfit !== null ? formatNumberInput(computedProfit) : 'Requiere cotizacion global'}
                />
              </label>
            </div>

            <label>
              <span className={fieldLabelClassName}>Observacion</span>
              <textarea
                className={textareaClassName}
                onChange={(event) => updateFormField('observation', event.target.value)}
                value={formState.observation}
              />
            </label>

            {!hasExchangeRates ? (
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Guardá primero Dolar CLP y Dolar ARG para habilitar el alta o edición de productos.
              </p>
            ) : null}

            {productFeedback ? (
              <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm text-stone-700">{productFeedback}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                className={primaryButtonClassName}
                disabled={productMutation.isPending || !hasExchangeRates}
                type="submit"
              >
                {productMutation.isPending ? 'Guardando...' : selectedProduct ? 'Actualizar juego' : 'Crear juego'}
              </button>
              <button className={secondaryButtonClassName} onClick={handleResetForm} type="button">
                {selectedProduct ? 'Cargar uno nuevo' : 'Limpiar formulario'}
              </button>
              <DangerZone
                actionLabel="Eliminar juego seleccionado"
                confirmLabel={selectedProduct ? `Confirmar borrado de ${selectedProduct.name}` : 'Confirmar borrado'}
                disabled={!selectedProduct}
                isPending={deleteMutation.isPending}
                onConfirm={handleDeleteProduct}
                pendingLabel="Eliminando juego..."
              />
            </div>


          </form>
        </FormCard>

        <section className="rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(67,44,24,0.08)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Catalogo</p>
              <h2 className="mt-2 font-['Iowan_Old_Style','Palatino_Linotype',serif] text-3xl text-stone-900">
                Juegos cargados
              </h2>
              <p className="mt-2 text-sm text-stone-600">Hacé click en una fila para abrir ese juego en modo edición.</p>
            </div>
            <label className="block">
              <span className="sr-only">Buscar productos</span>
              <input
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-[#bf5f3f] focus:bg-white lg:w-80"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por nombre u observacion"
                value={search}
              />
            </label>
          </div>

          <div className="mt-5">
            <DataTable
              columns={columns}
              emptyMessage="No hay juegos que coincidan con la búsqueda actual."
              getRowClassName={(product) => (product.id === selectedProductId ? 'bg-orange-50/80' : '')}
              keyField="id"
              onRowClick={handleSelectProduct}
              rows={filteredProducts}
            />
          </div>
        </section>
      </section>
    </div>
  );
}
