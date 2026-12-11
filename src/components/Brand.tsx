import { Scissors } from 'lucide-react';
import { BUSINESS } from '../config/business';

interface BrandProps {
  compact?: boolean;
  tone?: 'light' | 'dark';
}

export function Brand({ compact = false, tone = 'light' }: BrandProps) {
  return (
    <div
      className={`brand ${compact ? 'brand--compact' : ''} brand--${tone}`}
      role="img"
      aria-label={`${BUSINESS.name} ${BUSINESS.descriptor}`}
    >
      <span className="brand__mark" aria-hidden="true">
        <Scissors strokeWidth={2.4} />
      </span>
      <span className="brand__word">{BUSINESS.name}</span>
    </div>
  );
}
