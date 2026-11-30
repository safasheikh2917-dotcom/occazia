import { Booking, BudgetTier, TimeSlot } from '../types';

export function formatPkr(amount: number): string {
  return `PKR ${new Intl.NumberFormat('en-PK').format(Math.round(amount))}`;
}

export function formatCompactPkr(amount: number): string {
  if (amount >= 1000000) {
    return `PKR ${(amount / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (amount >= 1000) {
    return `PKR ${Math.round(amount / 1000)}k`;
  }
  return `PKR ${amount}`;
}

/**
 * Validates mobile/phone numbers (accepts 03XX-XXXXXXX, +923XXXXXXXXX, or any 10-15 digit phone number).
 */
export function isValidPakistaniMobile(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function formatPakistaniMobileHint(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('03')) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return phone.trim();
}

function formatLocalDateInput(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(): string {
  return formatLocalDateInput(new Date());
}

export function getTomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatLocalDateInput(d);
}

export function isFutureDate(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = new Date(`${dateStr}T00:00:00`);
  return !Number.isNaN(selected.getTime()) && selected >= today;
}

export function matchesBudgetTier(minPrice: number, maxPrice: number, tier?: BudgetTier | 'all'): boolean {
  if (!tier || tier === 'all') return true;
  switch (tier) {
    case 'under-100k':
      return minPrice < 100000;
    case '100k-300k':
      return maxPrice >= 100000 && minPrice <= 300000;
    case '300k-750k':
      return maxPrice >= 300000 && minPrice <= 750000;
    case '750k-plus':
      return maxPrice >= 750000;
    default:
      return true;
  }
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-PK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getSlotHours(slot: TimeSlot): { start: string; end: string } {
  switch (slot) {
    case 'Morning':
      return { start: '090000', end: '130000' };
    case 'Afternoon':
      return { start: '130000', end: '170000' };
    case 'Evening':
      return { start: '180000', end: '230000' };
    case 'Full day':
    default:
      return { start: '100000', end: '220000' };
  }
}

export function downloadBookingIcs(booking: Booking): void {
  const dateCompact = booking.eventDate.replace(/-/g, '');
  const { start, end } = getSlotHours(booking.timeSlot);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Occazia.pk//Booking Request//EN',
    'BEGIN:VEVENT',
    `UID:${booking.referenceNumber}@occazia.pk`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dateCompact}T${start}`,
    `DTEND:${dateCompact}T${end}`,
    `SUMMARY:${escapeText(`${booking.eventType} — ${booking.targetName} (Request ${booking.referenceNumber})`)}`,
    `LOCATION:${escapeText(booking.targetName)}`,
    `DESCRIPTION:${escapeText(
      `Booking Request Reference: ${booking.referenceNumber}\nStatus: ${booking.status} (Manager will contact to confirm)\nGuests: ${booking.guestCount}\nEstimated Total: ${formatPkr(
        booking.estimatedPricePkr
      )}\nNotes: ${booking.notes || 'None'}`
    )}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${booking.referenceNumber}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
