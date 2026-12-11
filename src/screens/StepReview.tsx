import { useRef, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { BottomAction } from '../components/BottomAction';
import { InlineError } from '../components/ErrorState';
import { FlowHeader } from '../components/FlowHeader';
import { BUSINESS } from '../config/business';
import type { Barber, ConfirmStatus, Service } from '../types/booking';
import {
  formatDateShort,
  formatDuration,
  formatMoney,
  formatTime,
} from '../utils/format';

interface StepReviewProps {
  barber: Barber;
  services: Service[];
  date: string;
  time: string;
  customerName: string;
  total: number;
  confirmStatus: ConfirmStatus;
  confirmError: string | null;
  onBack: () => void;
  onNameChange: (name: string) => void;
  onConfirm: () => void;
}

export function StepReview({
  barber,
  services,
  date,
  time,
  customerName,
  total,
  confirmStatus,
  confirmError,
  onBack,
  onNameChange,
  onConfirm,
}: StepReviewProps) {
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isNameInvalid = customerName.trim().length < 2;

  function handleConfirm() {
    if (isNameInvalid) {
      setTouched(true);
      inputRef.current?.focus();
      return;
    }
    onConfirm();
  }

  const label =
    confirmStatus === 'submitting'
      ? 'Confirmando...'
      : confirmStatus === 'confirmed'
        ? '¡Confirmada!'
        : 'Confirmar cita';

  const actionStatus =
    confirmStatus === 'submitting'
      ? 'loading'
      : confirmStatus === 'confirmed'
        ? 'success'
        : 'idle';

  return (
    <section className="screen flow-screen flow-screen--with-dock" aria-labelledby="review-title">
      <FlowHeader step={4} onBack={onBack} />

      <div className="page">
        <header className="page-head page-head--compact">
          <div className="eyebrow">
            <span aria-hidden="true" />
            Último paso
          </div>
          <h1 id="review-title" className="display-title">
            Revisa y{' '}
            <br />
            <span>confirma.</span>
          </h1>
          <p className="page-lede">Verifica los detalles y nos vemos en la silla.</p>
        </header>

        <article className="review-card" aria-label="Resumen de tu cita">
          <div className="review-card__barber">
            <img src={barber.photo} alt={`${barber.name}, ${barber.specialty}`} />
            <div>
              <span>Tu barbero</span>
              <h2>{barber.name}</h2>
              <p>{barber.specialty}</p>
            </div>
            <span className="verified-badge">
              <ShieldCheck size={14} />
              Verificado
            </span>
          </div>

          <div className="review-schedule">
            <div className="review-schedule__item">
              <span className="review-schedule__icon" aria-hidden="true">
                <CalendarDays size={17} />
              </span>
              <span>
                <small>Fecha</small>
                <strong>{formatDateShort(date)}</strong>
              </span>
            </div>
            <div className="review-schedule__item">
              <span className="review-schedule__icon" aria-hidden="true">
                <Clock3 size={17} />
              </span>
              <span>
                <small>Hora</small>
                <strong>{formatTime(time)}</strong>
              </span>
            </div>
          </div>

          <div className="review-services">
            <div className="review-services__heading">
              <span>Servicios</span>
              <em>{services.length}</em>
            </div>
            {services.map((service) => (
              <div className="review-services__row" key={service.id}>
                <div>
                  <strong>{service.name}</strong>
                  <span>{formatDuration(service.durationMin)}</span>
                </div>
                <span>{formatMoney(service.price)}</span>
              </div>
            ))}
          </div>

          <div className="review-total">
            <span>
              Total
              <small>Pago en la barbería</small>
            </span>
            <strong>{formatMoney(total)}</strong>
          </div>
        </article>

        <div className={`name-card ${touched && isNameInvalid ? 'has-error' : ''}`}>
          <label htmlFor="customer-name">¿A nombre de quién?</label>
          <div className="name-card__control">
            <UserRound size={19} aria-hidden="true" />
            <input
              ref={inputRef}
              id="customer-name"
              name="customerName"
              type="text"
              placeholder="Escribe tu nombre"
              autoComplete="name"
              autoCapitalize="words"
              enterKeyHint="done"
              maxLength={60}
              value={customerName}
              onChange={(event) => onNameChange(event.target.value)}
              onBlur={() => setTouched(true)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') handleConfirm();
              }}
              aria-invalid={touched && isNameInvalid}
              aria-describedby="customer-name-help"
            />
          </div>
          <p id="customer-name-help">Así te recibiremos en la barbería.</p>
          {touched && isNameInvalid ? (
            <InlineError message="Escribe tu nombre para confirmar la cita." />
          ) : null}
        </div>

        {confirmError ? <InlineError message={confirmError} /> : null}

        <div className="review-guarantee">
          <ShieldCheck size={17} />
          <p>
            Reserva segura. Sin cargos anticipados.
            <span> Pagas directamente en {BUSINESS.name}.</span>
          </p>
        </div>
      </div>

      <BottomAction
        label={label}
        hint={
          confirmStatus === 'submitting'
            ? 'Estamos reservando tu lugar'
            : confirmStatus === 'confirmed'
              ? 'Nos vemos pronto'
              : `${formatDateShort(date)} · ${formatTime(time)}`
        }
        amount={formatMoney(total)}
        status={actionStatus}
        onClick={handleConfirm}
        note="Al confirmar aceptas nuestra política de cancelación."
      />
    </section>
  );
}
