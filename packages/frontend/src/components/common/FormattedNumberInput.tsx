import { useState } from 'react';
import { formatNumberInput, normalizeNumberInput } from '../../utils/format';

interface FormattedNumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: string;
  onValueChange: (value: string) => void;
  allowDecimals?: boolean;
  maximumFractionDigits?: number;
}

export default function FormattedNumberInput({
  value,
  onValueChange,
  allowDecimals = true,
  maximumFractionDigits = 2,
  inputMode,
  onBlur,
  onFocus,
  ...props
}: FormattedNumberInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = isFocused
    ? value
    : formatNumberInput(value, { allowDecimals, maximumFractionDigits });

  return (
    <input
      {...props}
      inputMode={inputMode ?? (allowDecimals ? 'decimal' : 'numeric')}
      onBlur={(event) => {
        setIsFocused(false);
        onBlur?.(event);
      }}
      onChange={(event) =>
        onValueChange(
          normalizeNumberInput(event.target.value, {
            allowDecimals,
            maximumFractionDigits,
          }),
        )
      }
      onFocus={(event) => {
        setIsFocused(true);
        onFocus?.(event);
      }}
      type="text"
      value={displayValue}
    />
  );
}
