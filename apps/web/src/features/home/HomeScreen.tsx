import {
  availableBalance,
  buildInsights,
  elapsedDays,
  periodBounds,
  periodKey,
  periodLengthDays,
  periodTitle,
  savingsSnapshot,
  weekPace,
} from '@kubyshka/shared';
import { byId, useAccounts, useBudgets, useCategories, useFamily, useTransactions } from '../../data/hooks.ts';
import { openSavings, openTransaction, tabStore } from '../../app/navigation.ts';
import { sessionStore } from '../../state/session.ts';
import { TransactionRow } from '../transactions/TransactionRow.tsx';
import { InsightList } from '../insights/InsightList.tsx';
import { WeekBanner } from './WeekBanner.tsx';
import { MoneyAmount } from '../../ui/CurrencySign.tsx';

export const HomeScreen = () => {
  const accounts = useAccounts();
  const categories = useCategories();
  const transactions = useTransactions();
  const budgets = useBudgets();
  const family = useFamily();
  const state = sessionStore.use();

  const now = new Date();
  const startDay = family?.monthStartDay ?? 1;
  const month = periodKey(now, startDay);
  const bounds = periodBounds(month);

  const snapshot = savingsSnapshot({
    entries: transactions,
    month,
    now,
    expectedIncome: family?.expectedIncome ?? 0,
    norm: family?.savingsNorm ?? 0,
  });

  const limit = budgets
    .filter((budget) => budget.periodMonth === month)
    .reduce((sum, budget) => sum + budget.amount, 0);

  const insights = buildInsights({ transactions, categories, budgets, savings: snapshot, month, now });
  const members = state.status === 'ready' ? state.members : [];
  const recent = transactions.slice(0, 3);
  const onTrack = snapshot.normProgress >= 1;

  return (
    <div className="scroll">
      <div className="title-row">
        <h1>{periodTitle(month)}</h1>
        <div className="people">
          {members.map((member) => (
            <i key={member.id} style={{ background: member.color }}>
              {member.name.charAt(0)}
            </i>
          ))}
        </div>
      </div>

      <div className="hero">
        <span className="caption">Доступно</span>
        <div className="amount-xl">
          <MoneyAmount minor={availableBalance(accounts, transactions)} />
        </div>
      </div>

      {family?.weeklyPace && (
        <WeekBanner
          pace={weekPace({
            available: availableBalance(accounts, transactions),
            expenses: transactions
              .filter((item) => item.flow === 'expense')
              .map((item) => ({ amount: item.amount, occurredAt: item.occurredAt })),
            now,
            periodStart: bounds.start,
            periodEnd: bounds.end,
          })}
        />
      )}

      <div className="card month">
        <button type="button" onClick={() => tabStore.set('analytics')}>
          <span className="caption">Потрачено</span>
          <div className="amount-m">
            <MoneyAmount minor={snapshot.expense} />
          </div>
          {limit > 0 && (
            <div className="track">
              <b style={{ width: `${Math.min(100, (snapshot.expense / limit) * 100)}%`, background: 'var(--label-2)' }} />
              <u style={{ left: `${(elapsedDays(month, now) / periodLengthDays(month)) * 100}%` }} />
            </div>
          )}
          <span className="caption">{limit > 0 ? <>из <MoneyAmount minor={limit} /></> : periodTitle(month)}</span>
        </button>

        <button type="button" onClick={openSavings}>
          <span className="caption">Отложится</span>
          <div className="amount-m">
            ≈ <MoneyAmount minor={snapshot.forecastSaved} />
          </div>
          <div className="track">
            <b
              style={{
                width: `${Math.max(0, Math.min(100, snapshot.normProgress * 100))}%`,
                background: onTrack ? 'var(--accent)' : 'var(--warn)',
              }}
            />
          </div>
          <span className="caption">
            норма <MoneyAmount minor={snapshot.norm} />
          </span>
        </button>

        <p className="forecast">
          Сейчас отложено{' '}
          <b>
            <MoneyAmount minor={snapshot.saved} />
          </b>
        </p>
      </div>

      <InsightList insights={insights} month={month} />

      <div className="section-head">
        <h2>Последние</h2>
        {transactions.length > 0 && (
          <button type="button" onClick={() => tabStore.set('transactions')}>
            Все
          </button>
        )}
      </div>

      {recent.length === 0 ? (
        <p className="empty">Пока ничего не записано. Нажмите плюс и внесите первую трату.</p>
      ) : (
        <div className="list">
          {recent.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              categories={byId(categories)}
              accounts={byId(accounts)}
              members={members}
              onSelect={() => openTransaction(transaction.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
