export function toNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return 0;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

interface NumberInputFormatOptions {
  allowDecimals?: boolean;
  maximumFractionDigits?: number;
}

export function normalizeNumberInput(
  value: string,
  options: NumberInputFormatOptions = {},
) {
  const { allowDecimals = true, maximumFractionDigits = 2 } = options;
  const sanitized = value.replace(/\s+/g, '').replace(/[^\d,.-]/g, '');

  if (!sanitized) {
    return '';
  }

  const decimalIndex = allowDecimals
    ? Math.max(sanitized.lastIndexOf(','), sanitized.lastIndexOf('.'))
    : -1;

  const integerPartRaw = decimalIndex >= 0 ? sanitized.slice(0, decimalIndex) : sanitized;
  const fractionPartRaw = decimalIndex >= 0 ? sanitized.slice(decimalIndex + 1) : '';
  const integerPart = integerPartRaw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  const fractionPart = fractionPartRaw.replace(/\D/g, '').slice(0, maximumFractionDigits);

  if (!allowDecimals) {
    return integerPart;
  }

  if (fractionPart) {
    return `${integerPart || '0'}.${fractionPart}`;
  }

  return integerPart;
}

export function formatNumberInput(
  value: number | string | null | undefined,
  options: NumberInputFormatOptions = {},
) {
  const { allowDecimals = true, maximumFractionDigits = 2 } = options;

  if (value === null || value === undefined || value === '') {
    return '';
  }

  const normalized =
    typeof value === 'number'
      ? String(value)
      : normalizeNumberInput(String(value), { allowDecimals, maximumFractionDigits });

  if (!normalized) {
    return '';
  }

  const amount = Number(normalized);

  if (Number.isNaN(amount)) {
    return '';
  }

  const fractionDigits = allowDecimals && normalized.includes('.') ? normalized.split('.')[1].length : 0;

  return amount.toLocaleString('es-AR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: allowDecimals ? Math.max(fractionDigits, maximumFractionDigits) : 0,
  });
}

export function formatMoney(value: number | string | null | undefined) {
  const amount = toNumber(value);

  return `$${amount.toLocaleString('es-AR', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCompactNumber(value: number | string | null | undefined) {
  return toNumber(value).toLocaleString('es-AR');
}

export function formatDate(value: string | null | undefined) {
  if (!value) {
    return 'No date';
  }

  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return 'No date';
  }

  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function formatTitleCase(value: string | null | undefined) {
  if (!value) {
    return 'Unspecified';
  }

  return value
    .split(/[_-\s]+/)
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(' ');
}
