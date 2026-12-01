import { contentKeys, type SyncTable } from './sync-tables.ts';

export const sealContent = (table: SyncTable, entity: object): Record<string, unknown> => {
  const source = entity as Record<string, unknown>;
  const content: Record<string, unknown> = {};
  for (const key of contentKeys[table]) content[key] = source[key];
  return content;
};

const missingDefaults: Partial<Record<SyncTable, Record<string, unknown>>> = {
  families: {
    monthStartDay: 1,
    weeklyPace: false,
    savingsNormPercent: 0,
    savingsNormMode: 'amount',
    categoryLimits: true,
    categoryGoals: false,
  },
  budgets: { percent: 0, mode: 'amount', kind: 'limit' },
};

export const openContent = (table: SyncTable, value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('payload');
  const source = value as Record<string, unknown>;
  const defaults = missingDefaults[table] ?? {};
  const content: Record<string, unknown> = {};
  for (const key of contentKeys[table]) {
    if (Object.prototype.hasOwnProperty.call(source, key)) content[key] = source[key];
    else if (Object.prototype.hasOwnProperty.call(defaults, key)) content[key] = defaults[key];
    else throw new Error('payload');
  }
  return content;
};
