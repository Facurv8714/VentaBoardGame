import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchExchangeRates, updateExchangeRates } from '../../../api/client';
import FormattedNumberInput from '../../common/FormattedNumberInput';
import './DolarPrice.scss';
import { fieldLabelClassName, inputClassName, primaryButtonClassName } from '../../../utils/formStyles';
import type { ExchangeRatesPayload } from '../../../types/api';

interface ExchangeRateFormState {
  dollar_clp: string;
  dollar_arg: string;
}

function createEmptyExchangeRateFormState(): ExchangeRateFormState {
  return {
    dollar_clp: '',
    dollar_arg: '',
  };
}

export default function DolarPrice() {
  const queryClient = useQueryClient();
  const [exchangeRateState, setExchangeRateState] = useState<ExchangeRateFormState>(createEmptyExchangeRateFormState);
  const [isEditing, setIsEditing] = useState(false);

  const exchangeRatesQuery = useQuery({
    queryKey: ['exchange-rates'],
    queryFn: fetchExchangeRates,
  });

  const exchangeRateMutation = useMutation({
    mutationFn: async (payload: ExchangeRatesPayload) => updateExchangeRates(payload),
    onSuccess: async (settings) => {
      setExchangeRateState({
        dollar_clp: settings.dollar_clp ?? '',
        dollar_arg: settings.dollar_arg ?? '',
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['exchange-rates'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
      setIsEditing(false);
    },
  });

  useEffect(() => {
    if (!exchangeRatesQuery.data) {
      return;
    }

    setExchangeRateState({
      dollar_clp: exchangeRatesQuery.data.dollar_clp ?? '',
      dollar_arg: exchangeRatesQuery.data.dollar_arg ?? '',
    });
  }, [exchangeRatesQuery.data]);

  function updateExchangeRateField<Key extends keyof ExchangeRateFormState>(key: Key, value: ExchangeRateFormState[Key]) {
    setExchangeRateState((current) => ({ ...current, [key]: value }));
  }

  async function handleSaveExchangeRates(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await exchangeRateMutation.mutateAsync({
        dollar_clp: Number(exchangeRateState.dollar_clp),
        dollar_arg: Number(exchangeRateState.dollar_arg),
      });
    } catch (error) {
      console.error(error);
    }
  }

  return isEditing ? (
    <form className="dolar-price-form" onSubmit={handleSaveExchangeRates}>
      <label className="dolar-price-field">
        <span className={fieldLabelClassName}>Dolar CLP</span>
        <FormattedNumberInput
          className={inputClassName}
          onValueChange={(value) => updateExchangeRateField('dollar_clp', value)}
          required
          value={exchangeRateState.dollar_clp}
        />
      </label>

      <label className="dolar-price-field">
        <span className={fieldLabelClassName}>Dolar ARG</span>
        <FormattedNumberInput
          className={inputClassName}
          onValueChange={(value) => updateExchangeRateField('dollar_arg', value)}
          required
          value={exchangeRateState.dollar_arg}
        />
      </label>

      <button className={primaryButtonClassName} disabled={exchangeRateMutation.isPending} type="submit">
        {exchangeRateMutation.isPending ? 'Guardando...' : 'Guardar'}
      </button>
      <button
        className="secondary-button"
        type="button"
        onClick={() => setIsEditing(false)}
      >
        Cancelar
      </button>
    </form>
  ) : (
    <div className="dolar-price-summary">
      <div className="dolar-price-summary-item">
        <span className="dolar-price-summary-label">Dolar CLP</span>
        <span className="dolar-price-summary-value">{exchangeRateState.dollar_clp || '-'}</span>
      </div>
      <div className="dolar-price-summary-item">
        <span className="dolar-price-summary-label">Dolar ARG</span>
        <span className="dolar-price-summary-value">{exchangeRateState.dollar_arg || '-'}</span>
      </div>
      <button className={primaryButtonClassName} type="button" onClick={() => setIsEditing(true)}>
        Cotización
      </button>
    </div>
  );
}
