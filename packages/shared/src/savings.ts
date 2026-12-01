import { roundToRubles, type Money } from './money.ts';
import type { MonthKey } from './period.ts';
import { elapsedDays, inPeriod, periodLengthDays } from './period.ts';
import type { MeasureMode, Transaction } from './entities.ts';

export type LedgerEntry = Pick<Transaction, 'flow' | 'amount' | 'occurredAt' | 'deleted'>;

export type SavingsSnapshot = {
  income: Money;
  expense: Money;
  saved: Money;
  forecastExpense: Money;
  forecastIncome: Money;
  forecastSaved: Money;
  norm: Money;
  normProgress: number;
};

export type Measure = { mode?: MeasureMode; amount: Money; percent?: number };

export const measureIsSet = (measure: Measure): boolean =>
  (measure.mode ?? 'amount') === 'percent' ? (measure.percent ?? 0) > 0 : measure.amount > 0;

export const measureTarget = (measure: Measure, income: Money): Money => {
  if ((measure.mode ?? 'amount') !== 'percent') return measure.amount;
  const share = Math.min(100, Math.max(0, Math.trunc(measure.percent ?? 0)));
  return roundToRubles(Math.round((income * share) / 100));
};

const inMonth = (entry: LedgerEntry, month: MonthKey): boolean =>
  !entry.deleted && inPeriod(entry.occurredAt, month);

const sumFlow = (entries: LedgerEntry[], month: MonthKey, flow: Transaction['flow']): Money =>
  entries.reduce((total, entry) => (inMonth(entry, month) && entry.flow === flow ? total + entry.amount : total), 0);

export const savingsSnapshot = (input: {
  entries: LedgerEntry[];
  month: MonthKey;
  now: Date;
  expectedIncome: Money;
  norm: Money;
}): SavingsSnapshot => {
  const { entries, month, now, expectedIncome, norm } = input;
  const income = sumFlow(entries, month, 'income');
  const expense = sumFlow(entries, month, 'expense');

  const elapsed = Math.max(1, elapsedDays(month, now));
  // Прогноз округляется до рублей: копейки в оценке создают ложную точность.
  const forecastExpense = Math.round((expense / elapsed) * periodLengthDays(month) / 100) * 100;
  const forecastIncome = Math.max(income, expectedIncome);
  const forecastSaved = forecastIncome - forecastExpense;

  return {
    income,
    expense,
    saved: income - expense,
    forecastExpense,
    forecastIncome,
    forecastSaved,
    norm,
    normProgress: norm > 0 ? forecastSaved / norm : 0,
  };
};

export const withFamilyNorm = (
  snapshot: SavingsSnapshot,
  family: { savingsNorm?: Money; savingsNormPercent?: number; savingsNormMode?: MeasureMode } | undefined,
): SavingsSnapshot => {
  const norm = measureTarget(
    { mode: family?.savingsNormMode, amount: family?.savingsNorm ?? 0, percent: family?.savingsNormPercent },
    snapshot.forecastIncome,
  );
  return { ...snapshot, norm, normProgress: norm > 0 ? snapshot.forecastSaved / norm : 0 };
};

export const savedByMonth = (entries: LedgerEntry[], months: MonthKey[]): Map<MonthKey, Money> =>
  new Map(months.map((month) => [month, sumFlow(entries, month, 'income') - sumFlow(entries, month, 'expense')]));

export const averageSaved = (entries: LedgerEntry[], months: MonthKey[]): Money => {
  if (months.length === 0) return 0;
  const total = [...savedByMonth(entries, months).values()].reduce((sum, value) => sum + value, 0);
  return Math.round(total / months.length);
};
