export type MonthKey = string;

const pad = (value: number): string => String(value).padStart(2, '0');

export const monthKeyOf = (date: Date): MonthKey => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export const monthStart = (key: MonthKey): Date => {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1);
};

export const monthEnd = (key: MonthKey): Date => {
  const start = monthStart(key);
  return new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59, 999);
};

export const daysInMonth = (key: MonthKey): number => monthEnd(key).getDate();

export const shiftMonth = (key: MonthKey, offset: number): MonthKey => {
  const { start } = periodBounds(key);
  const shifted = new Date(start.getFullYear(), start.getMonth() + offset, start.getDate());
  if (key.split('-').length < 3) return monthKeyOf(shifted);
  return `${shifted.getFullYear()}-${pad(shifted.getMonth() + 1)}-${pad(shifted.getDate())}`;
};

export const lastMonths = (key: MonthKey, count: number): MonthKey[] =>
  Array.from({ length: count }, (_, index) => shiftMonth(key, index - count + 1));

export const elapsedDays = (key: MonthKey, now: Date): number => {
  const { start, end } = periodBounds(key);
  if (now.getTime() <= start.getTime()) return 1;
  if (now.getTime() >= end.getTime()) return periodLengthDays(key);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000) + 1;
};

export const periodLengthDays = (key: MonthKey): number => {
  const { start, end } = periodBounds(key);
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000));
};

export const periodBounds = (key: MonthKey): { start: Date; end: Date } => {
  const parts = key.split('-').map(Number);
  const year = parts[0] ?? 1970;
  const month = parts[1] ?? 1;
  const day = parts[2];
  if (!day) {
    return { start: monthStart(key), end: monthEnd(key) };
  }
  const start = new Date(year, month - 1, day);
  const end = new Date(year, month, day);
  end.setMilliseconds(-1);
  return { start, end };
};

export const inPeriod = (time: number, key: MonthKey): boolean => {
  const { start, end } = periodBounds(key);
  return time >= start.getTime() && time <= end.getTime();
};

const clampStartDay = (startDay: number): number => Math.min(28, Math.max(1, Math.trunc(startDay) || 1));

export const periodContaining = (now: Date, startDay: number): { start: Date; end: Date } => {
  const day = clampStartDay(startDay);
  const startThis = new Date(now.getFullYear(), now.getMonth(), day);
  const start = now.getTime() >= startThis.getTime() ? startThis : new Date(now.getFullYear(), now.getMonth() - 1, day);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, day);
  end.setMilliseconds(-1);
  return { start, end };
};

export const periodKey = (now: Date, startDay = 1): MonthKey => {
  if (clampStartDay(startDay) === 1) return monthKeyOf(now);
  const { start } = periodContaining(now, startDay);
  return `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`;
};

export const shiftPeriod = (now: Date, startDay: number, offset: number): MonthKey => {
  const { start } = periodContaining(now, startDay);
  const shifted = new Date(start.getFullYear(), start.getMonth() + offset, start.getDate());
  return periodKey(shifted, startDay);
};

export const mondayOf = (date: Date): Date => {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
};

const MONTH_NAMES = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
];

const MONTH_NAMES_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

const MONTH_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

const MONTH_PREPOSITIONAL = [
  'январе', 'феврале', 'марте', 'апреле', 'мае', 'июне',
  'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре',
];

export const monthName = (key: MonthKey): string => MONTH_NAMES[monthStart(key).getMonth()] ?? '';

export const periodTitle = (key: MonthKey): string => {
  if (key.split('-').length < 3) {
    const name = monthName(key);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : key;
  }
  const { start, end } = periodBounds(key);
  return `${formatDay(monthKeyOf(start), start.getDate())} — ${formatDay(monthKeyOf(end), end.getDate())}`;
};

export const formatDay = (key: MonthKey, day: number): string =>
  `${day} ${MONTH_GENITIVE[monthStart(key).getMonth()]}`;

export const monthNameShort = (key: MonthKey): string => MONTH_NAMES_SHORT[monthStart(key).getMonth()];

export const monthNameIn = (key: MonthKey): string => MONTH_PREPOSITIONAL[monthStart(key).getMonth()];
