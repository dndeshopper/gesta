export type PublicAvailabilitySlot = {
  giorno_settimana: number;
  ora_inizio: string;
  ora_fine: string;
  slot_minuti: number;
};

const WEEKDAY_LABELS = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"] as const;

export { WEEKDAY_LABELS };

function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m ?? 0);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function toDatetimeLocalValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function isDateSelectable(
  date: Date,
  availability: PublicAvailabilitySlot[]
): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const candidate = new Date(date);
  candidate.setHours(0, 0, 0, 0);
  if (candidate < today) return false;

  if (availability.length === 0) return true;

  return availability.some((s) => s.giorno_settimana === date.getDay());
}

export function getTimeSlotsForDate(
  date: Date,
  availability: PublicAvailabilitySlot[]
): string[] {
  const day = date.getDay();
  const rules =
    availability.length === 0
      ? [{ giorno_settimana: day, ora_inizio: "09:00", ora_fine: "18:00", slot_minuti: 60 }]
      : availability.filter((s) => s.giorno_settimana === day);

  const slots: string[] = [];

  for (const rule of rules) {
    const start = parseTimeToMinutes(rule.ora_inizio.slice(0, 5));
    const end = parseTimeToMinutes(rule.ora_fine.slice(0, 5));
    const step = rule.slot_minuti > 0 ? rule.slot_minuti : 60;

    for (let m = start; m + step <= end; m += step) {
      slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
    }
  }

  return [...new Set(slots)].sort();
}

export function buildStartsAtIso(date: Date, time: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(date);
  d.setHours(h, m ?? 0, 0, 0);
  return toDatetimeLocalValue(d);
}

export function getCalendarDays(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = (first.getDay() + 6) % 7;
  const days: (Date | null)[] = Array.from({ length: startPad }, () => null);

  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(year, month, d));
  }

  while (days.length % 7 !== 0) days.push(null);
  return days;
}

export const MONTH_NAMES = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
] as const;

export const WEEKDAY_HEADERS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"] as const;
