import { ArrowLeft } from 'lucide-react';
import { FLOW_STEPS } from '../config/business';
import { Brand } from './Brand';

interface FlowHeaderProps {
  step: number;
  onBack: () => void;
}

export function FlowHeader({ step, onBack }: FlowHeaderProps) {
  const progress = Math.min(100, Math.round((step / FLOW_STEPS) * 100));

  return (
    <div className="flow-header-wrap">
      <header className="flow-header">
        <button className="icon-button" type="button" onClick={onBack} aria-label="Volver">
          <ArrowLeft size={20} strokeWidth={2.2} />
        </button>

        <Brand compact />

        <div className="step-counter" aria-label={`Paso ${step} de ${FLOW_STEPS}`}>
          <strong>{String(step).padStart(2, '0')}</strong>
          <span>/ {String(FLOW_STEPS).padStart(2, '0')}</span>
        </div>
      </header>

      <div
        className="flow-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FLOW_STEPS}
        aria-valuenow={step}
        aria-label="Progreso de la reserva"
      >
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
