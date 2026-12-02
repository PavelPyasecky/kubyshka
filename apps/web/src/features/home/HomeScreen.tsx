import {
  availableBalance,
  buildInsights,
  elapsedDays,
  measureIsSet,
  measureTarget,
  periodBounds,
  periodKey,
  periodLengthDays,
  periodTitle,
  savingsSnapshot,
  spentByCategory,
  weekPace,
  withFamilyNorm,
} from '@kubyshka/shared';
import { byId, useAccounts, useBudgets, useCategories, useFamily, useTransactions } from '../../data/hooks.ts';
import { openSavings, openTransaction, tabStore } from '../../app/navigation.ts';
import { sessionStore } from '../../state/session.ts';
import { openedOffline } from '../../state/offline.ts';
import { showNotice } from '../../state/notice.ts';
import { TransactionRow } from '../transactions/TransactionRow.tsx';
import { InsightList } from '../insights/InsightList.tsx';
import { WeekBanner } from './WeekBanner.tsx';
import { MoneyAmount } from '../../ui/CurrencySign.tsx';
import { NormCaption } from '../../ui/UnitField.tsx';

export const HomeScreen = () => {
  const accounts = useAccounts();
  const categories = useCategories();
  const transactions = useTransactions();
  const budgets = useBudgets();
  const family = useFamily();
  const state = sessionStore.use();
  const offline = openedOffline.use();

  const now = new Date();
  const startDay = family?.monthStartDay ?? 1;
  const month = periodKey(now, startDay);
  const bounds = periodBounds(month);

  const snapshot = withFamilyNorm(
    savingsSnapshot({
      entries: transactions,
      month,
      now,
      expectedIncome: family?.expectedIncome ?? 0,
      norm: 0,
    }),
    family,
  );
  const limitsOn = family?.categoryLimits !== false;
  const limitBudgets = budgets.filter((budget) => budget.periodMonth === month && (budget.kind ?? 'limit') === 'limit');
  const limit = limitsOn
    ? limitBudgets.reduce((sum, budget) => sum + measureTarget(budget, snapshot.forecastIncome), 0)
    : 0;
  const spent = spentByCategory(transactions, month);
  const goals = family?.categoryGoals
    ? budgets.filter((budget) => budget.periodMonth === month && budget.kind === 'goal' && measureIsSet(budget))
    : [];

  const insights = buildInsights({
    transactions,
    categories,
    budgets: limitsOn ? limitBudgets : [],
    savings: snapshot,
    month,
    now,
  });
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
      {offline && (
        <button
          type="button"
          className="offline-mark"
          onClick={() => showNotice('Сервер не отвечает. Записи остаются на телефоне и уйдут, когда он ответит.')}
        >
          офлайн
        </button>
      )}

      <div className="hero">
        <span className="caption">Доступно</span>
        <div className="amount-xl">
          <MoneyAmount minor={availableBalance(accounts, transactions)} />
        </div>
      </div>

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
            <NormCaption mode={family?.savingsNormMode ?? 'amount'} percent={family?.savingsNormPercent ?? 0} amount={snapshot.norm} />
          </span>
        </button>

        {snapshot.forecastSaved < 0 && (
          <p className="forecast" style={{ color: 'var(--warn)' }}>
            При таком темпе период закончится в минусе
          </p>
        )}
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

      {goals.length > 0 && (
        <div className="card" style={{ padding: 0 }}>
          {goals.map((budget) => {
            const category = categories.find((item) => item.id === budget.categoryId);
            const used = spent.get(budget.categoryId) ?? 0;
            const ceiling = measureTarget(budget, snapshot.forecastIncome);
            const over = ceiling > 0 && used > ceiling;
            return (
              <div className="cat-row" key={budget.id}>
                <div className="name">
                  <i style={{ background: category?.color ?? 'var(--label-3)' }} />
                  {category?.name ?? 'Категория'}
                </div>
                <div className="val">
                  <MoneyAmount minor={used} />
                </div>
                <div className="share">
                  <b
                    style={{
                      width: `${ceiling <= 0 ? 0 : Math.min(100, (used / ceiling) * 100)}%`,
                      background: over ? 'var(--expense)' : (category?.color ?? 'var(--accent)'),
                    }}
                  />
                </div>
                <div className="sub">
                  из <MoneyAmount minor={ceiling} />
                  {(budget.mode ?? 'amount') === 'percent' ? ` · ${budget.percent ?? 0}%` : ''}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
