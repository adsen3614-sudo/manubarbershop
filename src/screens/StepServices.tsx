import {
  Check,
  ChevronRight,
  Clock3,
  Crown,
  Droplets,
  Leaf,
  Scissors,
  Sparkles,
  Zap,
} from 'lucide-react';
import { BottomAction } from '../components/BottomAction';
import { ErrorState } from '../components/ErrorState';
import { FlowHeader } from '../components/FlowHeader';
import type { Barber, Service } from '../types/booking';
import { formatDuration, formatMoney, pluralize } from '../utils/format';

const SERVICE_ICONS: Record<Service['icon'], typeof Scissors> = {
  scissors: Scissors,
  sparkles: Sparkles,
  droplets: Droplets,
  zap: Zap,
  crown: Crown,
  leaf: Leaf,
};

interface StepServicesProps {
  barber: Barber | null;
  canChangeBarber?: boolean;
  services: Service[];
  selectedServiceIds: string[];
  loading: boolean;
  error: string | null;
  total: number;
  totalDuration: number;
  onBack: () => void;
  onRetry: () => void;
  onChangeBarber: () => void;
  onToggleService: (serviceId: string) => void;
  onContinue: () => void;
}

export function StepServices({
  barber,
  canChangeBarber = true,
  services,
  selectedServiceIds,
  loading,
  error,
  total,
  totalDuration,
  onBack,
  onRetry,
  onChangeBarber,
  onToggleService,
  onContinue,
}: StepServicesProps) {
  const selectedCount = selectedServiceIds.length;
  const actionHint = loading
    ? 'Cargando servicios…'
    : selectedCount === 0
      ? 'Elige uno o más servicios'
      : `${selectedCount} ${pluralize(selectedCount, 'servicio', 'servicios')} · ${formatDuration(totalDuration)}`;

  return (
    <section className="screen flow-screen flow-screen--with-dock" aria-labelledby="services-title">
      <FlowHeader step={2} onBack={onBack} />

      <div className="page">
        <header className="page-head page-head--compact">
          <div className="eyebrow">
            <span aria-hidden="true" />
            Servicios
          </div>
          <h1 id="services-title" className="display-title">
            Arma tu{' '}
            <br />
            <span>look.</span>
          </h1>
          <p className="page-lede">Combina los servicios que necesitas. Tú decides.</p>
        </header>

        {barber ? (
          <div className="barber-context">
            <img src={barber.photo} alt="" />
            <div className="barber-context__copy">
              <span>Tu barbero</span>
              <strong>{barber.name}</strong>
              <small>{barber.specialty}</small>
            </div>
            {canChangeBarber ? (
              <button
                className="text-button"
                type="button"
                onClick={onChangeBarber}
                aria-label={`Cambiar de barbero, actualmente ${barber.name}`}
              >
                Cambiar
                <ChevronRight size={15} />
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="section-label">
          <span>Elige tus servicios</span>
          <em>Paso 2 de 4</em>
        </div>

        {error ? (
          <ErrorState
            message={error}
            title="No pudimos cargar los servicios"
            onRetry={onRetry}
          />
        ) : null}

        {loading ? (
          <div className="service-list" aria-busy="true" aria-label="Cargando servicios">
            {[0, 1, 2, 3].map((item) => (
              <div className="service-card service-card--skeleton" key={item}>
                <div className="service-card__icon skeleton" />
                <div className="service-card__body">
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--line skeleton--short" />
                </div>
                <div className="skeleton skeleton--price" />
              </div>
            ))}
          </div>
        ) : null}

        {!loading && !error ? (
          <div className="service-list" role="group" aria-label="Servicios disponibles">
            {services.map((service) => {
              const Icon = SERVICE_ICONS[service.icon];
              const isSelected = selectedServiceIds.includes(service.id);

              return (
                <button
                  type="button"
                  className={`service-card ${isSelected ? 'is-selected' : ''}`}
                  key={service.id}
                  onClick={() => onToggleService(service.id)}
                  aria-pressed={isSelected}
                >
                  <span className="service-card__icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>

                  <span className="service-card__body">
                    <span className="service-card__title-row">
                      <strong>{service.name}</strong>
                      {service.popular ? <em>Popular</em> : null}
                    </span>
                    <span className="service-card__description">
                      {service.description}
                    </span>
                    <span className="service-card__meta">
                      <Clock3 size={12} />
                      {formatDuration(service.durationMin)}
                    </span>
                  </span>

                  <span className="service-card__aside">
                    <span className="service-card__price">{formatMoney(service.price)}</span>
                    <span className="service-card__check" aria-hidden="true">
                      {isSelected ? <Check size={14} strokeWidth={3} /> : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <BottomAction
        label="Continuar"
        hint={actionHint}
        amount={formatMoney(total)}
        disabled={selectedCount === 0 || loading || Boolean(error)}
        onClick={onContinue}
        ariaLabel={`Continuar con ${formatMoney(total)}`}
      />
    </section>
  );
}
