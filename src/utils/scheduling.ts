import { Barber, Service, TimeSlot } from '../types';

export function generateTimeSlots(
  barber: Barber,
  date: string,
  service: Service
): TimeSlot[] {
  const dayOfWeek = new Date(date + 'T12:00:00').getDay();
  if (!barber.workDays.includes(dayOfWeek)) return [];

  const slots: TimeSlot[] = [];
  const [startH, startM] = barber.workHoursStart.split(':').map(Number);
  const [endH, endM] = barber.workHoursEnd.split(':').map(Number);

  const lunchStart = barber.lunchStart
    ? parseInt(barber.lunchStart.split(':')[0]) * 60 + parseInt(barber.lunchStart.split(':')[1])
    : -1;
  const lunchEnd = barber.lunchEnd
    ? parseInt(barber.lunchEnd.split(':')[0]) * 60 + parseInt(barber.lunchEnd.split(':')[1])
    : -1;

  let cur = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (cur + service.duration <= end) {
    const h = Math.floor(cur / 60);
    const m = cur % 60;
    const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const slotEnd = cur + service.duration;

    const duringLunch = lunchStart >= 0 && lunchEnd >= 0 && cur < lunchEnd && slotEnd > lunchStart;

    const now = new Date();
    const slotDate = new Date(date + 'T12:00:00');
    const isToday =
      slotDate.getFullYear() === now.getFullYear() &&
      slotDate.getMonth() === now.getMonth() &&
      slotDate.getDate() === now.getDate();
    const isPast = isToday && (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes()));

    slots.push({ time, available: !duringLunch && !isPast });
    cur += 30;
  }

  return slots;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatPhone(phone: string): string {
  const c = phone.replace(/\D/g, '');
  if (c.length === 11) return `(${c.slice(0, 2)}) ${c.slice(2, 7)}-${c.slice(7)}`;
  if (c.length === 10) return `(${c.slice(0, 2)}) ${c.slice(2, 6)}-${c.slice(6)}`;
  return phone;
}

// Numero da barbearia para onde o pedido sera enviado
const SHOP_WHATSAPP = '5511999999999';

export function buildWhatsAppLink(data: {
  clientName: string;
  clientPhone: string;
  service: Service;
  barber: Barber;
  date: string;
  time: string;
  notes: string;
}): string {
  const dateFormatted = new Date(data.date + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const lines = [
    `*Novo Agendamento -- BarberPro*`,
    ``,
    `*Cliente:* ${data.clientName}`,
    `*Telefone:* ${formatPhone(data.clientPhone)}`,
    ``,
    `*Servico:* ${data.service.name}`,
    `*Barbeiro:* ${data.barber.name}`,
    `*Data:* ${dateFormatted}`,
    `*Horario:* ${data.time}`,
    `*Duracao:* ${data.service.duration} min`,
    `*Valor:* ${formatCurrency(data.service.price)}`,
  ];

  if (data.notes.trim()) {
    lines.push(`*Obs:* ${data.notes.trim()}`);
  }

  lines.push('', 'Enviado pelo sistema BarberPro');

  return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
}
