import { useEffect, useState } from 'react';
import { dangerButtonClassName, secondaryButtonClassName } from '../../utils/formStyles';

interface DangerZoneProps {
  // title: string;
  // description: string;
  actionLabel: string;
  confirmLabel: string;
  pendingLabel: string;
  disabled?: boolean;
  isPending?: boolean;
  onConfirm: () => Promise<void> | void;
}

export default function DangerZone({
 // title,
 // description,
  actionLabel,
  confirmLabel,
  pendingLabel,
  disabled = false,
  isPending = false,
  onConfirm,
}: DangerZoneProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (disabled || isPending) {
      setIsConfirming(false);
    }
  }, [disabled, isPending, actionLabel, confirmLabel]);

  async function handleConfirm() {
    await onConfirm();
    setIsConfirming(false);
  }

  return (
      <div className="flex flex-wrap gap-3">
        {isConfirming ? (
          <>
            <button
              className={dangerButtonClassName}
              disabled={disabled || isPending}
              onClick={handleConfirm}
              type="button"
            >
              {isPending ? pendingLabel : confirmLabel}
            </button>
            <button
              className={secondaryButtonClassName}
              disabled={isPending}
              onClick={() => setIsConfirming(false)}
              type="button"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            className={dangerButtonClassName}
            disabled={disabled || isPending}
            onClick={() => setIsConfirming(true)}
            type="button"
          >
            {isPending ? pendingLabel : actionLabel}
          </button>
        )}
      </div>
  );
}
