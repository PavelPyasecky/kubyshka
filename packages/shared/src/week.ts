import type { Money } from './money.ts';
import { roundToRubles } from './money.ts';
import { mondayOf } from './period.ts';

export type WeekPace = {
  allowance: Money;
  spent: Money;
  left: Money;
  daily: Money;
  daysLeft: number;
};

const addDays = (date: Date, days: number): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const dayStart = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const weekPace = ({
  available,
  expenses,
  now,
  periodStart,
  periodEnd,
}: {
  available: Money;
  expenses: { amount: Money; occurredAt: number }[];
  now: Date;
  periodStart: Date;
  periodEnd: Date;
}): WeekPace => {
  const weekStart = mondayOf(now);
  const spent = expenses.reduce((sum, item) => {
    if (item.occurredAt < Math.max(weekStart.getTime(), periodStart.getTime())) return sum;
    if (item.occurredAt > Math.min(now.getTime(), periodEnd.getTime())) return sum;
    return sum + item.amount;
  }, 0);

  let weeksLeft = 0;
  for (let cursor = weekStart; cursor.getTime() <= periodEnd.getTime(); cursor = addDays(cursor, 7)) {
    if (addDays(cursor, 7).getTime() - 1 >= periodStart.getTime()) weeksLeft += 1;
  }

  const allowance = roundToRubles(Math.round((available + spent) / Math.max(1, weeksLeft)));
  const left = allowance - spent;
  const sunday = addDays(weekStart, 6);
  const last = periodEnd.getTime() < sunday.getTime() ? periodEnd : sunday;
  const today = dayStart(now);
  const lastDay = dayStart(last);
  const daysLeft = Math.max(1, Math.round((lastDay.getTime() - today.getTime()) / 86_400_000) + 1);

  return {
    allowance,
    spent,
    left,
    daily: left > 0 ? roundToRubles(Math.round(left / daysLeft)) : 0,
    daysLeft,
  };
};
