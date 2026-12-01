import { measureIsSet, measureTarget, periodKey, periodTitle, savingsSnapshot, spentByCategory } from '@kubyshka/shared';
import type { Budget, BudgetKind, Category } from '@kubyshka/shared';
import { MoneyAmount } from '../../ui/CurrencySign.tsx';
import { useBudgets, useCategories, useFamily, useTransactions } from '../../data/hooks.ts';
import { persist } from '../../db/repo.ts';
import { closeOverlay, openCategories } from '../../app/navigation.ts';
import { EmptyState } from '../../ui/EmptyState.tsx';
import { UnitField } from '../../ui/UnitField.tsx';

const copy = {
  limit: {
    title: 'Лимиты',
    empty: 'Добавьте категорию расхода, и для неё можно задать потолок.',
    hint: 'Потолок по категории на',
  },
  goal: {
    title: 'Цели',
    empty: 'Добавьте категорию расхода, и для неё можно задать цель.',
    hint: 'Цель по категории на',
  },
} as const;

type RowProps = {
  category: Category;
  budget: Budget | undefined;
  spent: number;
  month: string;
  kind: BudgetKind;
  income: number;
};

const BudgetRow = ({ category, budget, spent, month, kind, income }: RowProps) => {
  const mode = budget?.mode ?? 'amount';
  const amount = budget?.amount ?? 0;
  const percent = budget?.percent ?? 0;
  const ceiling = measureTarget({ mode, amount, percent }, income);
  const active = measureIsSet({ mode, amount, percent });
  const over = ceiling > 0 && spent > ceiling;

  return (
    <div className="budget-row">
      <UnitField
        label={
          <>
            {category.icon} {category.name}
          </>
        }
        mode={mode}
        amount={amount}
        percent={percent}
        onCommit={(next) => {
          void persist('budgets', {
            ...(budget ?? {}),
            categoryId: category.id,
            periodMonth: month,
            kind,
            amount: next.amount,
            percent: next.percent,
            mode: next.mode,
          });
        }}
      />
      {active && (
        <>
          <div className="track">
            <b
              style={{
                width: `${ceiling <= 0 ? 0 : Math.min(100, (spent / ceiling) * 100)}%`,
                background: over ? 'var(--expense)' : 'var(--label-2)',
              }}
            />
          </div>
          <span className="caption">
            <MoneyAmount minor={spent} /> из <MoneyAmount minor={ceiling} />
            {mode === 'percent' ? ` · ${percent}%` : ''}
          </span>
        </>
      )}
    </div>
  );
};

export const LimitsScreen = ({ kind }: { kind: BudgetKind }) => {
  const categories = useCategories().filter((category) => category.flow === 'expense' && !category.archived);
  const budgets = useBudgets();
  const transactions = useTransactions();
  const family = useFamily();
  const text = copy[kind];

  const month = periodKey(new Date(), family?.monthStartDay ?? 1);
  const spent = spentByCategory(transactions, month);
  const income = savingsSnapshot({
    entries: transactions,
    month,
    now: new Date(),
    expectedIncome: family?.expectedIncome ?? 0,
    norm: 0,
  }).forecastIncome;

  if (categories.length === 0) {
    return (
      <div className="screen overlay">
        <div className="scroll">
          <button type="button" className="nav-back" onClick={closeOverlay}>
            ‹ Ещё
          </button>
          <div className="title-row">
            <h1>{text.title}</h1>
          </div>
          <EmptyState title="Сначала нужна категория" text={text.empty} action="К категориям" onAction={openCategories} />
        </div>
      </div>
    );
  }

  return (
    <div className="screen overlay">
      <div className="scroll">
        <button type="button" className="nav-back" onClick={closeOverlay}>
          ‹ Ещё
        </button>
        <div className="title-row">
          <h1>{text.title}</h1>
        </div>
        <p className="caption">
          {text.hint} {periodTitle(month)}. Пустое поле — без ограничения. Процент считается от прихода.
        </p>

        <div className="card" style={{ padding: 0, marginTop: 14 }}>
          {categories.map((category) => (
            <BudgetRow
              key={category.id}
              category={category}
              budget={budgets.find((item) => item.categoryId === category.id && item.periodMonth === month && (item.kind ?? 'limit') === kind)}
              spent={spent.get(category.id) ?? 0}
              month={month}
              kind={kind}
              income={income}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
