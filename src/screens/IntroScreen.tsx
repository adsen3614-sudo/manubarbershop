import { ArrowUpRight, Clock3, MapPin, Star } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { Brand } from '../components/Brand';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

interface IntroScreenProps {
  onStart: () => void;
  supportUrl: string;
}

export function IntroScreen({ onStart, supportUrl }: IntroScreenProps) {
  return (
    <section className="intro-screen" aria-labelledby="intro-title">
      <div className="intro-screen__media" aria-hidden="true">
        <img src="/images/hero.jpg" alt="" />
      </div>

      <header className="intro-screen__top">
        <Brand />
        <div className="intro-rating" aria-label={`${BUSINESS.rating} de 5 estrellas`}>
          <Star size={12} fill="currentColor" />
          <strong>{BUSINESS.rating}</strong>
          <span>{BUSINESS.reviewCount}+ reseñas</span>
        </div>
      </header>

      <div className="intro-screen__content">
        <div className="eyebrow">
          <span aria-hidden="true" />
          {BUSINESS.city} · {BUSINESS.sinceLabel}
        </div>

        <h1 id="intro-title" className="intro-title">
          Afila{' '}
          <br />
          tu <span>estilo.</span>
        </h1>

        <p className="intro-copy">
          {BUSINESS.tagline} Agenda tu cita y asegura tu lugar en menos de un
          minuto.
        </p>

        <div className="intro-meta">
          <span>
            <MapPin size={14} />
            {BUSINESS.address}
          </span>
          <span>
            <Clock3 size={14} />
            {BUSINESS.todayHoursLabel}
          </span>
        </div>

        <button className="intro-cta" type="button" onClick={onStart}>
          <span>
            <small>Agenda en 4 pasos</small>
            Reservar cita
          </span>
          <span className="intro-cta__icon" aria-hidden="true">
            <ArrowUpRight size={22} strokeWidth={2.2} />
          </span>
        </button>

        <div className="intro-footer">
          <a
            className="intro-whatsapp"
            href={supportUrl}
            target="_blank"
            rel="noreferrer"
          >
            <WhatsAppIcon size={15} />
            ¿Tienes dudas? Escríbenos
          </a>
          <span className="intro-footer__note">{BUSINESS.hoursLabel}</span>
        </div>
      </div>
    </section>
  );
}
