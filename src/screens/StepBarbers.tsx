import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  MoveHorizontal,
  Star,
} from 'lucide-react';
import { FlowHeader } from '../components/FlowHeader';
import { ErrorState } from '../components/ErrorState';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import type { Barber } from '../types/booking';

interface StepBarbersProps {
  barbers: Barber[];
  loading: boolean;
  error: string | null;
  selectedBarberId: string | null;
  supportUrl: string;
  onBack: () => void;
  onRetry: () => void;
  onSelect: (barberId: string) => void;
}

export function StepBarbers({
  barbers,
  loading,
  error,
  selectedBarberId,
  supportUrl,
  onBack,
  onRetry,
  onSelect,
}: StepBarbersProps) {
  const [flashBarber, setFlashBarber] = useState<Barber | null>(null);
  const selectionTimer = useRef<number | null>(null);
  const isSingleBarber = !loading && barbers.length === 1;

  useEffect(() => {
    return () => {
      if (selectionTimer.current !== null) {
        window.clearTimeout(selectionTimer.current);
      }
    };
  }, []);

  function handleSelect(barber: Barber) {
    if (flashBarber) return;
    setFlashBarber(barber);
    selectionTimer.current = window.setTimeout(() => {
      onSelect(barber.id);
    }, 1050);
  }

  return (
    <section className="screen flow-screen" aria-labelledby="barbers-title">
      <FlowHeader step={1} onBack={onBack} />

      <div className="page page--barbers">
        <header className="page-head">
          <div className="eyebrow">
            <span aria-hidden="true" />
            {isSingleBarber ? 'Tu barbero' : 'Nuestro equipo'}
          </div>
          <h1 id="barbers-title" className="display-title">
            {isSingleBarber ? (
              <>
                Agenda con{' '}
                <br />
                <span>tu barbero.</span>
              </>
            ) : (
              <>
                Elige a tu{' '}
                <br />
                <span>barbero.</span>
              </>
            )}
          </h1>
          <p className="page-lede">
            {isSingleBarber
              ? 'Un solo barbero, toda la atención para ti.'
              : 'Cinco estilos, una misma obsesión: que salgas impecable.'}
          </p>
        </header>

        {error ? (
          <ErrorState
            message={error}
            title="No pudimos cargar al equipo"
            onRetry={onRetry}
          />
        ) : null}

        {loading ? (
          <div className="barber-scroller" aria-busy="true" aria-label="Cargando barberos">
            {[0, 1].map((item) => (
              <div className="barber-card barber-card--skeleton" key={item}>
                <div className="skeleton skeleton--photo" />
                <div className="barber-card__body">
                  <div className="skeleton skeleton--line skeleton--short" />
                  <div className="skeleton skeleton--line" />
                  <div className="skeleton skeleton--button" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {!loading && !error ? (
          <>
            <div
              className={`barber-scroller ${isSingleBarber ? 'barber-scroller--single' : ''}`}
              role="list"
              aria-label="Barberos disponibles"
            >
              {barbers.map((barber, index) => {
                const isSelected = selectedBarberId === barber.id;
                return (
                  <article
                    className={`barber-card ${isSelected ? 'is-selected' : ''}`}
                    key={barber.id}
                    role="listitem"
                  >
                    <img
                      className="barber-card__photo"
                      src={barber.photo}
                      alt={`${barber.name}, ${barber.specialty}`}
                    />
                    <div className="barber-card__shade" aria-hidden="true" />

                    <div className="barber-card__top">
                      <span className="barber-card__number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="barber-card__rating">
                        <Star size={11} fill="currentColor" />
                        {barber.rating}
                      </span>
                    </div>

                    <div className="barber-card__body">
                      <div className="barber-card__availability">
                        <span aria-hidden="true" />
                        Disponible
                      </div>
                      <span className="barber-card__specialty">{barber.specialty}</span>
                      <h2>{barber.name}</h2>
                      <p>{barber.experience}</p>

                      <button
                        type="button"
                        className="barber-card__cta"
                        onClick={() => handleSelect(barber)}
                        aria-pressed={isSelected}
                      >
                        <span>
                          {isSelected
                            ? isSingleBarber
                              ? 'Continuar'
                              : 'Elegido'
                            : 'Agendar cita'}
                        </span>
                        <span className="barber-card__cta-icon" aria-hidden="true">
                          {isSelected ? (
                            <Check size={16} />
                          ) : (
                            <ArrowUpRight size={17} />
                          )}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {!isSingleBarber ? (
              <p className="swipe-cue">
                <MoveHorizontal size={14} />
                Desliza para conocer al equipo
              </p>
            ) : null}

            <a
              className="support-card"
              href={supportUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="support-card__icon">
                <WhatsAppIcon size={21} />
              </span>
              <span className="support-card__copy">
                <small>Asesoría personalizada</small>
                <strong>Ayuda por WhatsApp</strong>
              </span>
              <ChevronRight size={19} aria-hidden="true" />
            </a>
          </>
        ) : null}
      </div>

      {flashBarber ? <BarberSelectionFlash barber={flashBarber} /> : null}
    </section>
  );
}

function BarberSelectionFlash({ barber }: { barber: Barber }) {
  return (
    <div className="select-flash" aria-live="assertive">
      <div className="select-flash__rings" aria-hidden="true" />
      <div className="select-flash__content">
        <span className="select-flash__eyebrow">Buena elección</span>
        <div className="select-flash__photo">
          <img src={barber.photo} alt="" />
          <span className="select-flash__check">
            <Check size={18} strokeWidth={3} />
          </span>
        </div>
        <h2>{barber.name}</h2>
        <p>{barber.specialty}</p>
        <div className="select-flash__loading" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
