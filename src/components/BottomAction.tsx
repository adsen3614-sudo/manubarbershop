import { ArrowRight, Check, LoaderCircle } from 'lucide-react';

type ActionStatus = 'idle' | 'loading' | 'success';

interface BottomActionProps {
  label: string;
  hint?: string;
  amount?: string;
  note?: string;
  disabled?: boolean;
  status?: ActionStatus;
  onClick: () => void;
  ariaLabel?: string;
}

export function BottomAction({
  label,
  hint,
  amount,
  note,
  disabled = false,
  status = 'idle',
  onClick,
  ariaLabel,
}: BottomActionProps) {
  const isBusy = status === 'loading';
  const isSuccess = status === 'success';

  return (
    <div className="bottom-dock">
      <button
        type="button"
        className={`dock-cta ${isSuccess ? 'is-success' : ''}`}
        disabled={disabled || isBusy || isSuccess}
        onClick={onClick}
        aria-label={ariaLabel ?? label}
        aria-live="polite"
      >
        <span className="dock-cta__copy">
          <strong>{label}</strong>
          {hint ? <small>{hint}</small> : null}
        </span>

        <span className="dock-cta__end">
          {amount ? <span className="dock-cta__amount">{amount}</span> : null}
          <span className="dock-cta__arrow" aria-hidden="true">
            {isBusy ? (
              <LoaderCircle className="spin" size={20} />
            ) : isSuccess ? (
              <Check size={20} />
            ) : (
              <ArrowRight size={20} />
            )}
          </span>
        </span>
      </button>

      {note ? <p className="dock-note">{note}</p> : null}
    </div>
  );
}
