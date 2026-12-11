const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

/** Carga backend/.env en local sin depender de paquetes externos. */
function loadLocalEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadLocalEnv();

const PORT = Number(process.env.PORT) || 3000;
const FRONTEND_URL = (process.env.FRONTEND_URL || '*').trim();
const WHATSAPP_NUMBER = (process.env.WHATSAPP_NUMBER || '584163596609').replace(/[^\d]/g, '');

const BUSINESS = {
  name: 'ManuBarbershop',
  currency: 'USD',
  timezone: 'America/Caracas',
  closedWeekdays: [1], // 0 = domingo, 1 = lunes
};

const BARBERS = [
  {
    id: 'manu-mendoza',
    name: 'Manu Mendoza',
    specialty: 'Cortes clásicos & barba',
    photo: '/images/barber-1.jpg',
    experience: 'Fundador de ManuBarbershop',
    rating: 4.9,
    reviews: 128,
    available: true,
  },
];

const SERVICES = [
  {
    id: 'corte-clasico',
    name: 'Corte clásico',
    description: 'Tijera, máquina y acabado a navaja.',
    durationMin: 45,
    price: 5,
    icon: 'scissors',
  },
  {
    id: 'corte-barba',
    name: 'Corte con barba',
    description: 'El combo completo: corte, perfilado y ritual de barba.',
    durationMin: 75,
    price: 6,
    icon: 'crown',
    popular: true,
  },
  {
    id: 'diseno-barba',
    name: 'Diseño de barba',
    description: 'Perfilado, textura y aceites para un acabado limpio.',
    durationMin: 30,
    price: 1,
    icon: 'droplets',
  },
  {
    id: 'perfilado',
    name: 'Perfilado',
    description: 'Líneas nítidas para mantener tu corte impecable.',
    durationMin: 20,
    price: 1,
    icon: 'zap',
  },
  {
    id: 'el-ritual',
    name: 'El ritual',
    description: 'Afeitado tradicional con toalla caliente y bálsamo.',
    durationMin: 50,
    price: 3,
    icon: 'sparkles',
  },
  {
    id: 'limpieza-facial',
    name: 'Limpieza facial',
    description: 'Exfoliación, vapor y mascarilla de carbón.',
    durationMin: 35,
    price: 2,
    icon: 'leaf',
  },
];

const SLOT_DEFINITIONS = [
  { time: '09:00', period: 'morning' },
  { time: '09:45', period: 'morning' },
  { time: '10:30', period: 'morning' },
  { time: '11:15', period: 'morning' },
  { time: '12:00', period: 'morning' },
  { time: '14:00', period: 'afternoon' },
  { time: '14:45', period: 'afternoon' },
  { time: '15:30', period: 'afternoon' },
  { time: '16:15', period: 'afternoon' },
  { time: '17:00', period: 'afternoon' },
  { time: '17:45', period: 'afternoon' },
  { time: '18:30', period: 'afternoon' },
  { time: '19:15', period: 'afternoon' },
];

/** Almacén temporal en memoria para pruebas rápidas. */
const appointments = [];

function pad(value) {
  return String(value).padStart(2, '0');
}

function toMinutes(time) {
  const [hours, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function getCaracasNowParts() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);

  return {
    dateKey: `${map.year}-${map.month}-${map.day}`,
    minutesOfDay: hour * 60 + minute,
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
  };
}

function buildUtcDateInfo(year, month, day, offsetDays) {
  const date = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return {
    dateKey: `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`,
    weekday: date.getUTCDay(),
  };
}

function hasOverlap(barberId, dateKey, slotStartMin, durationMin) {
  const slotEndMin = slotStartMin + durationMin;
  return appointments.some((appt) => {
    if (appt.barberId !== barberId || appt.date !== dateKey || appt.status !== 'confirmed') {
      return false;
    }
    return slotStartMin < appt.endMin && slotEndMin > appt.startMin;
  });
}

function buildAvailability(barberId, serviceIds, daysCount) {
  const chosenServices = SERVICES.filter((service) => serviceIds.includes(service.id));
  const requestedDuration = chosenServices.reduce((sum, service) => sum + service.durationMin, 0) || 45;
  const nowParts = getCaracasNowParts();

  return {
    days: Array.from({ length: daysCount }, (_, index) => {
      const { dateKey, weekday } = buildUtcDateInfo(
        nowParts.year,
        nowParts.month,
        nowParts.day,
        index,
      );
      const isClosed = BUSINESS.closedWeekdays.includes(weekday);

      const slots = SLOT_DEFINITIONS.map(({ time, period }) => {
        const slotStartMin = toMinutes(time);
        const isPast = dateKey === nowParts.dateKey && slotStartMin <= nowParts.minutesOfDay + 60;
        const isBooked = hasOverlap(barberId, dateKey, slotStartMin, requestedDuration);

        return {
          time,
          period,
          available: !isClosed && !isPast && !isBooked,
        };
      });

      return {
        date: dateKey,
        available: !isClosed && slots.some((slot) => slot.available),
        slots,
      };
    }),
  };
}

function resolveAllowedOrigin(requestOrigin) {
  if (!FRONTEND_URL || FRONTEND_URL === '*') {
    return '*';
  }

  const allowedList = FRONTEND_URL.split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  if (allowedList.includes('*')) {
    return '*';
  }

  if (!requestOrigin) {
    return allowedList[0] || '*';
  }

  const normalizedRequest = requestOrigin.replace(/\/$/, '');
  return allowedList.includes(normalizedRequest) ? requestOrigin : null;
}

function applyCors(req, res) {
  const allowedOrigin = resolveAllowedOrigin(req.headers.origin);
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    if (allowedOrigin !== '*') {
      res.setHeader('Vary', 'Origin');
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 64 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk;
    });

    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}

function normalizePathname(pathname) {
  if (pathname.startsWith('/api/')) {
    return pathname.slice(4);
  }
  if (pathname === '/api') {
    return '/';
  }
  return pathname;
}

const server = http.createServer(async (req, res) => {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const route = normalizePathname(url.pathname);

  if (req.method === 'GET' && (route === '/' || route === '/health')) {
    sendJson(res, 200, {
      ok: true,
      service: 'manubarbershop-backend',
      business: BUSINESS.name,
      currency: BUSINESS.currency,
      whatsapp: WHATSAPP_NUMBER,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (req.method === 'GET' && route === '/barbers') {
    sendJson(
      res,
      200,
      BARBERS.filter((barber) => barber.available),
    );
    return;
  }

  if (req.method === 'GET' && route === '/services') {
    sendJson(res, 200, SERVICES);
    return;
  }

  if (req.method === 'GET' && route === '/availability') {
    const barberId = url.searchParams.get('barberId') || BARBERS[0].id;
    const rawServices = url.searchParams.get('serviceIds') || '';
    const serviceIds = rawServices
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const requestedDays = Number(url.searchParams.get('days')) || 14;
    const days = Math.min(30, Math.max(1, requestedDays));

    const barber = BARBERS.find((item) => item.id === barberId && item.available);
    if (!barber) {
      sendJson(res, 404, { message: 'Barbero no encontrado o no disponible.' });
      return;
    }

    sendJson(res, 200, buildAvailability(barber.id, serviceIds, days));
    return;
  }

  if (req.method === 'POST' && route === '/appointments') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      const message =
        error.message === 'PAYLOAD_TOO_LARGE'
          ? 'La solicitud excede el tamaño permitido.'
          : 'El cuerpo de la petición no es un JSON válido.';
      sendJson(res, 400, { message });
      return;
    }

    const barberId = typeof body.barberId === 'string' ? body.barberId.trim() : '';
    const serviceIds = Array.isArray(body.serviceIds)
      ? body.serviceIds.filter((item) => typeof item === 'string')
      : [];
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';

    const barber = BARBERS.find((item) => item.id === barberId && item.available);
    if (!barber) {
      sendJson(res, 400, { message: 'Selecciona un barbero válido.' });
      return;
    }

    const chosenServices = SERVICES.filter((service) => serviceIds.includes(service.id));
    if (chosenServices.length === 0) {
      sendJson(res, 400, { message: 'Selecciona al menos un servicio válido.' });
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      sendJson(res, 400, { message: 'Fecha u hora inválida.' });
      return;
    }

    if (customerName.length < 2) {
      sendJson(res, 400, { message: 'Escribe tu nombre para confirmar la cita.' });
      return;
    }

    const [year, month, day] = date.split('-').map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    if (BUSINESS.closedWeekdays.includes(weekday)) {
      sendJson(res, 422, { message: 'La barbería está cerrada ese día.' });
      return;
    }

    const startMin = toMinutes(time);
    const totalDuration = chosenServices.reduce((sum, service) => sum + service.durationMin, 0);
    if (hasOverlap(barber.id, date, startMin, totalDuration)) {
      sendJson(res, 409, {
        message: 'Ese horario se acaba de ocupar. Elige otro horario disponible.',
      });
      return;
    }

    const total = chosenServices.reduce((sum, service) => sum + service.price, 0);
    const code = crypto.randomBytes(2).toString('hex').toUpperCase();
    const confirmation = {
      id: `MBS-${code}`,
      status: 'confirmed',
      barberId: barber.id,
      serviceIds: chosenServices.map((service) => service.id),
      date,
      time,
      customerName,
      total,
      createdAt: new Date().toISOString(),
    };

    appointments.push({
      ...confirmation,
      startMin,
      endMin: startMin + totalDuration,
    });

    sendJson(res, 201, confirmation);
    return;
  }

  sendJson(res, 404, { message: 'Ruta no encontrada.' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`${BUSINESS.name} backend escuchando en http://0.0.0.0:${PORT}`);
});
