import { useEffect, useState } from 'react';
import { dangerButtonClassName, secondaryButtonClassName } from '../../utils/formStyles';

interface DangerZoneProps {
  title: string;
  description: string;
  actionLabel: string;
  confirmLabel: string;
  pendingLabel: string;
  disabled?: boolean;
  disabledMessage?: string;
  isPending?: boolean;
  onConfirm: () => Promise<void> | void;
}

export default function DangerZone({
  title,
  description,
  actionLabel,
  confirmLabel,
  pendingLabel,
  disabled = false,
  disabledMessage,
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
    <section className="rounded-[1.5rem] border border-[#e9c6bf] bg-[#fff3ef] px-4 py-4">
      <p className="text-xs uppercase tracking-[0.22em] text-[#8f2f2d]">Danger zone</p>
      <h3 className="mt-2 text-lg font-semibold text-stone-900">{title}</h3>
      <p className="mt-2 text-sm text-stone-700">{description}</p>
      {disabled && disabledMessage ? <p className="mt-3 text-sm text-stone-600">{disabledMessage}</p> : null}

      <div className="mt-4 flex flex-wrap gap-3">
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
    </section>
  );
}
