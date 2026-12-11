import { Check, Scissors, UserRound } from 'lucide-react';
import { Brand } from '../components/Brand';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { BUSINESS } from '../config/business';
import type { AppointmentConfirmation, Barber, Service } from '../types/booking';
import {
  formatDateLong,
  formatDuration,
  formatMoney,
  formatTime,
} from '../utils/format';

interface StepSuccessProps {
  appointment: AppointmentConfirmation;
  barber: Barber;
  services: Service[];
  whatsappUrl: string;
  onReset: () => void;
}

export function StepSuccess({
  appointment,
  barber,
  services,
  whatsappUrl,
  onReset,
}: StepSuccessProps) {
  const firstName = appointment.customerName.trim().split(/\s+/)[0];

  return (
    <section className="success-screen" aria-labelledby="success-title">
      <div className="success-screen__glow" aria-hidden="true" />
      <div className="success-screen__grain" aria-hidden="true" />

      <header className="success-screen__top">
        <Brand compact />
        <span className="success-tag">Reserva confirmada</span>
      </header>

      <div className="success-hero">
        <div className="success-check" aria-hidden="true">
          <span className="success-check__ring" />
          <span className="success-check__ring success-check__ring--two" />
          <Check size={32} strokeWidth={3} />
        </div>

        <div className="eyebrow eyebrow--center">
          <span aria-hidden="true" />
          Todo listo
          <span aria-hidden="true" />
        </div>

        <h1 id="success-title" className="success-title" aria-live="polite">
          ¡Cita{' '}
          <br />
          <span>agendada!</span>
        </h1>

        <p>
          Te esperamos, {firstName}. Tu lugar está reservado y tu barbero ya lo sabe.
        </p>
      </div>

      <article className="ticket" aria-label="Comprobante de tu cita">
        <div className="ticket__header">
          <Brand compact tone="dark" />
          <span className="ticket__folio">FOLIO {appointment.id}</span>
        </div>

        <div className="ticket__headline">
          <div>
            <span className="ticket__label">Tu cita</span>
            <strong className="ticket__time">{formatTime(appointment.time)}</strong>
            <p>{formatDateLong(appointment.date)}</p>
            <p className="ticket__customer">
              <UserRound size={10} aria-hidden="true" />
              A nombre de {appointment.customerName}
            </p>
          </div>
          <div className="ticket__seal" aria-hidden="true">
            <Check size={15} strokeWidth={3} />
            <span>OK</span>
          </div>
        </div>

        <div className="ticket__cut" aria-hidden="true" />

        <div className="ticket__barber">
          <img src={barber.photo} alt="" />
          <div>
            <span>Tu barbero</span>
            <strong>{barber.name}</strong>
            <small>{barber.specialty}</small>
          </div>
          <span className="ticket__rating">★ {barber.rating}</span>
        </div>

        <div className="ticket__services">
          {services.map((service) => (
            <div className="ticket__service" key={service.id}>
              <Scissors size={13} aria-hidden="true" />
              <span>{service.name}</span>
              <small>{formatDuration(service.durationMin)}</small>
              <strong>{formatMoney(service.price)}</strong>
            </div>
          ))}
        </div>

        <div className="ticket__total">
          <span>
            Total
            <small>Pago en la barbería</small>
          </span>
          <strong>{formatMoney(appointment.total)}</strong>
        </div>

        <div className="ticket__footer">
          <div className="ticket__barcode" aria-hidden="true" />
          <span>Muestra este comprobante al llegar</span>
        </div>
      </article>

      <div className="success-actions">
        <a className="btn btn--primary btn--full" href={whatsappUrl} target="_blank" rel="noreferrer">
          <WhatsAppIcon size={20} />
          Volver a WhatsApp
        </a>
        <button className="success-secondary" type="button" onClick={onReset}>
          Agendar otra cita
        </button>
      </div>

      <p className="success-footnote">
        Guarda tu folio <strong>{appointment.id}</strong> · {BUSINESS.name}
      </p>
    </section>
  );
}
