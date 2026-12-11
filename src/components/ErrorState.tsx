import { RefreshCw, WifiOff } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Algo no salió bien',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="state-card" role="alert">
      <span className="state-card__icon">
        <WifiOff size={22} />
      </span>
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry ? (
        <button className="btn btn--ghost btn--small" type="button" onClick={onRetry}>
          <RefreshCw size={15} />
          Intentar de nuevo
        </button>
      ) : null}
    </div>
  );
}

export function InlineError({ message }: { message: string }) {
  return (
    <p className="inline-error" role="alert">
      {message}
    </p>
  );
}
