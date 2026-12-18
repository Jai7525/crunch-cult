import { BUSINESS } from "./site-data";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const WEEKDAY_TO_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, m] = hhmm.split(":").map(Number);
  const period = hRaw >= 12 ? "PM" : "AM";
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return m === 0 ? `${h12} ${period}` : `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function getZonedNowParts(now: Date = new Date()): {
  dayIndex: number;
  minutesSinceMidnight: number;
} {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: BUSINESS.timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hourRaw = Number(parts.find((p) => p.type === "hour")?.value ?? "12");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const hour = hourRaw === 24 ? 0 : hourRaw;

  return {
    dayIndex: WEEKDAY_TO_INDEX[weekday] ?? 1,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function getTodayDayIndex(now: Date = new Date()): number {
  return getZonedNowParts(now).dayIndex;
}

export function getOpenStatus(now: Date = new Date()): {
  isOpen: boolean;
  label: string;
  todayHoursLabel: string;
} {
  const { dayIndex, minutesSinceMidnight } = getZonedNowParts(now);
  const todayHours =
    BUSINESS.hours.find((entry) => entry.day === dayIndex) ?? BUSINESS.hours[0];
  const openMins = parseMinutes(todayHours.open);
  const closeMins = parseMinutes(todayHours.close);
  const isOpen = minutesSinceMidnight >= openMins && minutesSinceMidnight < closeMins;

  if (isOpen) {
    return {
      isOpen: true,
      label: `Open now · closes ${formatTime12h(todayHours.close)}`,
      todayHoursLabel: `${formatTime12h(todayHours.open)} – ${formatTime12h(todayHours.close)}`,
    };
  }

  const nextDayIndex = minutesSinceMidnight >= closeMins ? (dayIndex + 1) % 7 : dayIndex;
  const nextHours =
    BUSINESS.hours.find((entry) => entry.day === nextDayIndex) ?? todayHours;

  return {
    isOpen: false,
    label: `Closed · opens ${formatTime12h(nextHours.open)}`,
    todayHoursLabel: `${formatTime12h(todayHours.open)} – ${formatTime12h(todayHours.close)}`,
  };
}

export function getPickupSlots(now: Date = new Date()): string[] {
  const { dayIndex, minutesSinceMidnight } = getZonedNowParts(now);
  const todayHours =
    BUSINESS.hours.find((entry) => entry.day === dayIndex) ?? BUSINESS.hours[0];
  const openMins = parseMinutes(todayHours.open);
  const closeMins = parseMinutes(todayHours.close);

  const slots: string[] = ["ASAP (15–20 min)"];

  // Start from the next 30-min boundary if currently open, otherwise from today's opening time.
  const firstSlotBase =
    minutesSinceMidnight >= openMins && minutesSinceMidnight < closeMins
      ? Math.ceil((minutesSinceMidnight + 20) / 30) * 30
      : openMins;

  for (let mins = Math.max(openMins, firstSlotBase); mins <= closeMins; mins += 30) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const hhmm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    slots.push(formatTime12h(hhmm));
  }

  return slots;
}

export function getWeeklyTimings() {
  return BUSINESS.hours.map((entry) => ({
    day: entry.day,
    dayName: DAY_NAMES[entry.day],
    hoursText: `${formatTime12h(entry.open)} – ${formatTime12h(entry.close)}`,
  }));
}
