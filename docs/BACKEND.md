# Contrato de backend y base de datos

Esta app está preparada para hablar con una API HTTP JSON. Todo el acceso está centralizado en `src/services/api.ts`; los tipos del contrato están en `src/types/booking.ts`.

## Configuración

```env
VITE_USE_MOCKS=false
VITE_API_URL=https://api.tu-barberia.com/v1
VITE_WHATSAPP_NUMBER=584163596609
```

La API debe permitir CORS desde el dominio de la app. Los precios se muestran en `USD` y las fechas se manejan como `YYYY-MM-DD` en la zona horaria del negocio.

> En el esquema SQL los barberos y servicios usan UUID. La API pública puede exponer `slug` como identificador (como en los ejemplos); el servidor se encarga de resolverlo internamente. Mantén el mismo tipo de ID en todas las respuestas.

## Endpoints

### `GET /barbers`

```json
[
  {
    "id": "manu-mendoza",
    "name": "Manu Mendoza",
    "specialty": "Cortes clásicos & barba",
    "photo": "https://cdn.tu-barberia.com/barbers/manu.jpg",
    "experience": "Fundador de ManuBarbershop",
    "rating": 4.9,
    "reviews": 128,
    "available": true
  }
]
```

### `GET /services`

```json
[
  {
    "id": "corte-barba",
    "name": "Corte con barba",
    "description": "El combo completo: corte, perfilado y ritual de barba.",
    "durationMin": 75,
    "price": 6,
    "icon": "crown",
    "popular": true
  }
]
```

`icon` acepta: `scissors`, `sparkles`, `droplets`, `zap`, `crown`, `leaf`.

### `GET /availability`

```text
/availability?barberId=manu-mendoza&serviceIds=corte-barba&days=14
```

```json
{
  "days": [
    {
      "date": "2026-12-11",
      "available": true,
      "slots": [
        { "time": "09:00", "period": "morning", "available": true },
        { "time": "09:45", "period": "morning", "available": false },
        { "time": "14:00", "period": "afternoon", "available": true }
      ]
    }
  ]
}
```

Reglas recomendadas del servidor:

- Generar fechas desde “hoy” en la zona horaria del negocio.
- Descontar días cerrados y bloqueos/vacaciones.
- Calcular la duración total de los servicios seleccionados y no ofrecer un inicio que se solape con otra cita.
- Ocultar o marcar como no disponibles los horarios pasados.
- Usar la fecha/hora real del servidor, no la del cliente.

### `POST /appointments`

```json
{
  "barberId": "manu-mendoza",
  "serviceIds": ["corte-barba"],
  "date": "2026-12-11",
  "time": "10:30",
  "customerName": "Manuel García"
}
```

Respuesta `201`:

```json
{
  "id": "MBS-LTIA",
  "status": "confirmed",
  "barberId": "manu-mendoza",
  "serviceIds": ["corte-barba"],
  "date": "2026-12-11",
  "time": "10:30",
  "customerName": "Manuel García",
  "total": 6,
  "createdAt": "2026-12-11T16:15:00.000Z"
}
```

Errores esperados: `400` para datos incompletos, `409` si el horario acaba de ocuparse, `422` si el barbero no trabaja ese día y `500` para fallos internos. La app muestra el mensaje de `message` o `error` que devuelva la API.

## Esquema PostgreSQL de referencia

```sql
create extension if not exists "pgcrypto";

create table barbers (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  specialty     text not null,
  photo_url     text,
  experience    text,
  rating        numeric(2,1) not null default 5.0,
  review_count  integer not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

create table services (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  description   text not null,
  duration_min  integer not null check (duration_min > 0),
  price_cents   integer not null check (price_cents >= 0),
  icon          text not null default 'scissors',
  is_popular    boolean not null default false,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- Horario semanal recurrente por barbero (0 = domingo)
create table working_hours (
  id            uuid primary key default gen_random_uuid(),
  barber_id     uuid not null references barbers(id) on delete cascade,
  weekday       smallint not null check (weekday between 0 and 6),
  start_time    time not null,
  end_time      time not null,
  unique (barber_id, weekday)
);

-- Excepciones: vacaciones, días libres, bloqueos puntuales
create table time_off (
  id            uuid primary key default gen_random_uuid(),
  barber_id     uuid not null references barbers(id) on delete cascade,
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  reason        text,
  check (ends_at > starts_at)
);

create table appointments (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,
  barber_id      uuid not null references barbers(id),
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  customer_name  text not null,
  customer_phone text,
  status         text not null default 'confirmed'
                 check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  total_cents    integer not null check (total_cents >= 0),
  created_at     timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table appointment_services (
  appointment_id uuid not null references appointments(id) on delete cascade,
  service_id     uuid not null references services(id),
  price_cents    integer not null,
  duration_min   integer not null,
  primary key (appointment_id, service_id)
);

-- Evita que dos citas activas del mismo barbero se solapen
create extension if not exists btree_gist;

alter table appointments
  add constraint appointments_no_overlap
  exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('pending', 'confirmed'));

create index appointments_barber_day
  on appointments (barber_id, starts_at);
```

## Reglas de implementación importantes

1. **Calcular el total en el servidor** a partir de los servicios seleccionados; nunca confiar en el precio del cliente. En la base de datos los precios están en centavos y la API los expone en unidades de la moneda.
2. **Reservar de forma transaccional**: validar el hueco y crear la cita en la misma transacción. La restricción de exclusión anterior es la última barrera contra dos clientes reservando a la vez.
3. **Usar timestamps con zona horaria** y convertir a la zona del negocio (`America/Caracas` en la demo).
4. **Proteger el endpoint público** con rate limiting y, si hace falta, captcha o verificación por teléfono.
5. **No enviar datos sensibles** al cliente. La respuesta de confirmación solo debe contener lo necesario para el ticket.
6. **Integración de WhatsApp**: la demo abre `wa.me` desde el navegador. Un backend puede además enviar una notificación al negocio mediante WhatsApp Cloud API o un proveedor equivalente.
