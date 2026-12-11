import { useEffect, type ReactNode } from 'react';
import {
  CalendarDays,
  Check,
  Clock3,
  LoaderCircle,
  MoonStar,
  Sun,
} from 'lucide-react';
import { BottomAction } from '../components/BottomAction';
import { ErrorState } from '../components/ErrorState';
import { FlowHeader } from '../components/FlowHeader';
import { BUSINESS } from '../config/business';
import { useAvailability } from '../hooks/useAvailability';
import type { Barber, DayAvailability, Service, TimeSlot } from '../types/booking';
import {
  formatDateLong,
  formatDateShort,
  formatDuration,
  formatTime,
  getDateCellParts,
  pluralize,
} from '../utils/format';

interface StepScheduleProps {
  barber: Barber;
  selectedServices: Service[];
  serviceIds: string[];
  date: string | null;
  time: string | null;
  totalDuration: number;
  onBack: () => void;
  onSelectDate: (date: string) => void;
  onSelectTime: (time: string) => void;
  onContinue: () => void;
}

export function StepSchedule({
  barber,
  selectedServices,
  serviceIds,
  date,
  time,
  totalDuration,
  onBack,
  onSelectDate,
  onSelectTime,
  onContinue,
}: StepScheduleProps) {
  const { data, loading, error, retry } = useAvailability(barber.id, serviceIds);
  const days = data?.days ?? [];
  const selectedDay = days.find((day) => day.date === date);
  const morningSlots = selectedDay?.slots.filter((slot) => slot.period === 'morning') ?? [];
  const afternoonSlots =
    selectedDay?.slots.filter((slot) => slot.period === 'afternoon') ?? [];
  const hasAvailableDay = days.some((day) => day.available);

  useEffect(() => {
    if (!data) return;

    const currentDay = data.days.find((day) => day.date === date);
    if (currentDay?.available) return;

    const firstAvailableDay = data.days.find((day) => day.available);
    if (firstAvailableDay && firstAvailableDay.date !== date) {
      onSelectDate(firstAvailableDay.date);
    }
  }, [data, date, onSelectDate]);

  const actionHint = loading
    ? 'Consultando horarios…'
    : date && time
      ? `${formatDateShort(date)} · ${formatTime(time)}`
      : 'Elige un horario';

  return (
    <section className="screen flow-screen flow-screen--with-dock" aria-labelledby="schedule-title">
      <FlowHeader step={3} onBack={onBack} />

      <div className="page">
        <header className="page-head page-head--compact">
          <div className="eyebrow">
            <span aria-hidden="true" />
            Agenda
          </div>
          <h1 id="schedule-title" className="display-title">
            Día y{' '}
            <br />
            <span>hora.</span>
          </h1>
          <p className="page-lede">Elige el momento que mejor te venga.</p>
        </header>

        <div className="schedule-context">
          <img src={barber.photo} alt="" />
          <div>
            <span>Tu cita con</span>
            <strong>{barber.name}</strong>
            <small>
              {selectedServices.length}{' '}
              {pluralize(selectedServices.length, 'servicio', 'servicios')} ·{' '}
              {formatDuration(totalDuration)}
            </small>
          </div>
          <span className="schedule-context__icon" aria-hidden="true">
            <CalendarDays size={19} />
          </span>
        </div>

        {error ? (
          <ErrorState
            message={error}
            title="No pudimos consultar la agenda"
            onRetry={retry}
          />
        ) : null}

        {loading ? <ScheduleSkeleton /> : null}

        {!loading && !error && !hasAvailableDay ? (
          <div className="state-card">
            <span className="state-card__icon">
              <CalendarDays size={22} />
            </span>
            <h3>Agenda completa</h3>
            <p>
              No quedan horarios disponibles en los próximos días. Vuelve a intentarlo
              más tarde.
            </p>
          </div>
        ) : null}

        {!loading && !error && hasAvailableDay ? (
          <>
            <section className="booking-section" aria-labelledby="day-label">
              <div className="section-heading">
                <h2 id="day-label">Elige el día</h2>
                <span>Próximos 14 días</span>
              </div>

              <div className="date-strip" role="group" aria-label="Fechas disponibles">
                {days.map((day) => (
                  <DateCell
                    key={day.date}
                    day={day}
                    selected={day.date === date}
                    onSelect={onSelectDate}
                  />
                ))}
              </div>
            </section>

            <section className="booking-section booking-section--times" aria-labelledby="time-label">
              <div className="section-heading">
                <h2 id="time-label">Elige la hora</h2>
                {date ? <span>{formatDateShort(date)}</span> : null}
              </div>

              {selectedDay ? (
                <>
                  <SlotGroup
                    title="Mañana"
                    icon={<Sun size={15} />}
                    slots={morningSlots}
                    selectedTime={time}
                    onSelect={onSelectTime}
                  />
                  <SlotGroup
                    title="Tarde"
                    icon={<MoonStar size={15} />}
                    slots={afternoonSlots}
                    selectedTime={time}
                    onSelect={onSelectTime}
                  />
                </>
              ) : null}
            </section>

            {date ? (
              <div className={`schedule-summary ${time ? 'is-complete' : ''}`} aria-live="polite">
                <div className="schedule-summary__item">
                  <span>Día elegido</span>
                  <strong>{formatDateShort(date)}</strong>
                </div>
                <div className="schedule-summary__item">
                  <span>Hora elegida</span>
                  <strong>{time ? formatTime(time) : '—'}</strong>
                </div>
                <span className="schedule-summary__check" aria-hidden="true">
                  {time ? <Check size={16} strokeWidth={3} /> : <Clock3 size={16} />}
                </span>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      <BottomAction
        label="Continuar"
        hint={actionHint}
        disabled={!date || !time || loading || Boolean(error)}
        onClick={onContinue}
        note={`Horario local · ${BUSINESS.city}`}
      />
    </section>
  );
}

interface DateCellProps {
  day: DayAvailability;
  selected: boolean;
  onSelect: (date: string) => void;
}

function DateCell({ day, selected, onSelect }: DateCellProps) {
  const parts = getDateCellParts(day.date);

  return (
    <button
      type="button"
      className={`date-cell ${selected ? 'is-selected' : ''} ${!day.available ? 'is-disabled' : ''}`}
      onClick={() => onSelect(day.date)}
      disabled={!day.available}
      aria-pressed={selected}
      aria-label={`${formatDateLong(day.date)}${day.available ? '' : ', no disponible'}`}
    >
      <span className="date-cell__weekday">{parts.weekday}</span>
      <span className="date-cell__day">{parts.day}</span>
      <span className="date-cell__month">{parts.month}</span>
      {!day.available ? <span className="date-cell__off" aria-hidden="true" /> : null}
    </button>
  );
}

interface SlotGroupProps {
  title: string;
  icon: ReactNode;
  slots: TimeSlot[];
  selectedTime: string | null;
  onSelect: (time: string) => void;
}

function SlotGroup({ title, icon, slots, selectedTime, onSelect }: SlotGroupProps) {
  const availableCount = slots.filter((slot) => slot.available).length;

  return (
    <div className="slot-group">
      <div className="slot-group__heading">
        <span>{icon}</span>
        <h3>{title}</h3>
        <em>
          {availableCount} {availableCount === 1 ? 'lugar' : 'lugares'}
        </em>
      </div>

      <div className="slot-grid">
        {slots.map((slot) => (
          <button
            key={slot.time}
            type="button"
            className={`time-slot ${selectedTime === slot.time ? 'is-selected' : ''}`}
            disabled={!slot.available}
            onClick={() => onSelect(slot.time)}
            aria-pressed={selectedTime === slot.time}
            aria-label={`${formatTime(slot.time)}${slot.available ? '' : ', no disponible'}`}
          >
            {formatTime(slot.time)}
          </button>
        ))}
      </div>
    </div>
  );
}

function ScheduleSkeleton() {
  return (
    <div className="schedule-skeleton" aria-busy="true" aria-label="Consultando disponibilidad">
      <div className="skeleton skeleton--line skeleton--short" />
      <div className="date-strip">
        {[0, 1, 2, 3, 4].map((item) => (
          <div className="date-cell date-cell--skeleton" key={item}>
            <div className="skeleton skeleton--line skeleton--tiny" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        ))}
      </div>
      <div className="schedule-skeleton__loading">
        <LoaderCircle className="spin" size={18} />
        Consultando los mejores horarios…
      </div>
    </div>
  );
}
