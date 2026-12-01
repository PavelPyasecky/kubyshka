import { useState } from 'react';
import {
  elapsedDays,
  periodTitle,
  shiftPeriod,
  monthNameIn,
  monthNameShort,
  roundToRubles,
  savingsSnapshot,
  withFamilyNorm,
  sharePercent,
  shiftMonth,
  spentByAccount,
  spentByCategory,
  spentByMember,
  topExpenses,
} from '@kubyshka/shared';
import { byId, useAccounts, useCategories, useFamily, useTransactions } from '../../data/hooks.ts';
import { openEntry, openTransaction } from '../../app/navigation.ts';
import { sessionStore } from '../../state/session.ts';
import { EmptyState } from '../../ui/EmptyState.tsx';
import { MoneyAmount } from '../../ui/CurrencySign.tsx';

const RADIUS = 15.9;

const barShare = (part: number, whole: number): number => {
  if (part <= 0 || whole <= 0) return 0;
  const percent = sharePercent(part, whole);
  return percent === 0 ? 2 : percent;
};

const deltaNote = (current: number, previous: number, previousName: string) => {
  if (previous === 0) return 'в прошлом месяце не было';
  if (current === previous) return `как в ${previousName}`;
  const delta = current - previous;
  return delta > 0 ? (
    <>
      на <MoneyAmount minor={delta} /> больше
    </>
  ) : (
    <>
      на <MoneyAmount minor={-delta} /> меньше
    </>
  );
};

export const AnalyticsScreen = () => {
  const transactions = useTransactions();
  const categories = byId(useCategories());
  const accounts = byId(useAccounts());
  const family = useFamily();
  const state = sessionStore.use();
  const members = state.status === 'ready' ? state.members : [];
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const now = new Date();
  const startDay = family?.monthStartDay ?? 1;
  const month = shiftPeriod(now, startDay, offset);
  const previous = shiftMonth(month, -1);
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

  const currentSpend = spentByCategory(transactions, month);
  const previousSpend = spentByCategory(transactions, previous);
  const totals = [...currentSpend.entries()]
    .map(([categoryId, amount]) => ({ category: categories.get(categoryId), amount, previous: previousSpend.get(categoryId) ?? 0 }))
    .sort((a, b) => b.amount - a.amount);
  const peakShare = totals[0]?.amount ?? 0;
  const rest = totals.slice(5).reduce((sum, item) => sum + item.amount, 0);
  const chart = [
    ...totals.slice(0, 5).map((item) => ({
      id: item.category?.id ?? 'none',
      amount: item.amount,
      color: item.category?.color ?? '#8E8E93',
    })),
    ...(rest > 0 ? [{ id: 'rest', amount: rest, color: '#C7C7CC' }] : []),
  ];

  const months = Array.from({ length: 12 }, (_, index) => shiftMonth(month, index - 11));
  const flows = months.map((key) =>
    savingsSnapshot({ entries: transactions, month: key, now, expectedIncome: 0, norm: 0 }),
  );
  const peak = flows.reduce((max, item) => Math.max(max, item.income, item.expense), 0);
  const largest = topExpenses(transactions, month, 10);
  const byMember = [...spentByMember(transactions, month).entries()].sort((a, b) => b[1] - a[1]);
  const byAccount = [...spentByAccount(transactions, month).entries()].sort((a, b) => b[1] - a[1]);
  const perDay = roundToRubles(Number(BigInt(snapshot.expense) / BigInt(Math.max(1, elapsedDays(month, now)))));
  let dashOffset = 25;

  return (
    <div className="scroll">
      <div className="month-nav">
        <button type="button" onClick={() => { setPicked(null); setOffset(offset - 1); }} aria-label="Предыдущий месяц">
          ‹
        </button>
        <span>{periodTitle(month)}</span>
        <button type="button" onClick={() => { setPicked(null); setOffset(Math.min(0, offset + 1)); }} aria-label="Следующий месяц" disabled={offset >= 0}>
          ›
        </button>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          title="Пока нечего сравнивать"
          text="Запишите расходы за пару недель, и здесь будет видно, на что уходят деньги."
          action="Добавить операцию"
          onAction={() => openEntry()}
        />
      ) : (
        <>
          <div className="card totals">
            <div>
              <span className="caption">Пришло</span>
              <strong style={{ color: 'var(--income)' }}>
                <MoneyAmount minor={snapshot.income} />
              </strong>
            </div>
            <div>
              <span className="caption">Ушло</span>
              <strong>
                <MoneyAmount minor={snapshot.expense} />
              </strong>
            </div>
            <div>
              <span className="caption">Разница</span>
              <strong style={{ color: snapshot.saved >= 0 ? 'var(--income)' : 'var(--expense)' }}>
                <MoneyAmount minor={snapshot.saved} />
              </strong>
            </div>
          </div>

          {totals.length === 0 ? (
            <EmptyState
              title="В этом месяце расходов нет"
              text="Запишите трату, и она появится в кольце категорий."
              action="Добавить операцию"
              onAction={() => openEntry()}
            />
          ) : (
            <div className="card">
              <div className="donut-wrap">
                <svg width="190" height="190" viewBox="0 0 42 42">
                  {chart.map((slice) => {
                    const share = snapshot.expense === 0 ? 0 : (slice.amount / snapshot.expense) * 100;
                    const circle = (
                      <circle
                        key={slice.id}
                        cx="21"
                        cy="21"
                        r={RADIUS}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth="5.5"
                        strokeDasharray={`${share} ${100 - share}`}
                        strokeDashoffset={dashOffset}
                        opacity={picked && picked !== slice.id ? 0.35 : 1}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setPicked(picked === slice.id ? null : slice.id)}
                      />
                    );
                    dashOffset -= share;
                    return circle;
                  })}
                </svg>
                <div className="donut-center">
                  <span className="caption">Расходы</span>
                  <b>
                    <MoneyAmount minor={snapshot.expense} />
                  </b>
                </div>
              </div>

              <div style={{ margin: '0 -14px' }}>
                {totals.map(({ category, amount, previous: previousAmount }) => {
                  const id = category?.id ?? 'none';
                  const color = category?.color ?? '#8E8E93';
                  return (
                    <div className={picked === id ? 'cat-row picked' : 'cat-row'} key={id}>
                      <div className="name">
                        <i style={{ background: color }} />
                        {category?.name ?? 'Без категории'}
                      </div>
                      <div className="share">
                        <b style={{ width: `${peakShare === 0 ? 0 : (amount / peakShare) * 100}%`, background: color }} />
                      </div>
                      <div className="val">
                        <MoneyAmount minor={amount} />
                      </div>
                      <div className="sub">
                        {sharePercent(amount, snapshot.expense)}%, {deltaNote(amount, previousAmount, monthNameIn(previous))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="card">
            <span className="caption">Доходы и расходы за год</span>
            <div className="bars" aria-hidden="true">
              {flows.map((item, index) => (
                <div key={months[index]}>
                  <div className="pair">
                    <u style={{ height: `${barShare(item.income, peak)}%`, background: 'var(--income)' }} />
                    <u style={{ height: `${barShare(item.expense, peak)}%`, background: 'var(--label-3)' }} />
                  </div>
                  <span>{monthNameShort(months[index] ?? month)}</span>
                </div>
              ))}
            </div>
          </div>

          {largest.length > 0 && (
            <div className="card" style={{ padding: 0 }}>
              <div className="section-head" style={{ padding: '12px 14px 0' }}>
                <h2>Крупные траты</h2>
              </div>
              {largest.map((transaction) => {
                const category = transaction.categoryId ? categories.get(transaction.categoryId) : undefined;
                return (
                  <button type="button" className="op" key={transaction.id} onClick={() => openTransaction(transaction.id)}>
                    <div className="ic" style={{ background: `${category?.color ?? '#8E8E93'}1A` }}>
                      {category?.icon ?? '•'}
                    </div>
                    <div className="txt">
                      <b>{category?.name ?? 'Без категории'}</b>
                      <span>{transaction.note || periodTitle(month)}</span>
                    </div>
                    <div className="sum">
                      <MoneyAmount minor={-transaction.amount} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="card">
            <span className="caption">По людям</span>
            {byMember.length === 0 ? (
              <p className="note">Расходов за месяц нет</p>
            ) : (
              byMember.map(([memberId, amount]) => (
                <div className="cat-row" key={memberId}>
                  <div className="name">{members.find((member) => member.id === memberId)?.name ?? 'Участник'}</div>
                  <div className="val">
                    <MoneyAmount minor={amount} />
                  </div>
                  <div className="sub">{sharePercent(amount, snapshot.expense)}%</div>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <span className="caption">По счетам</span>
            {byAccount.length === 0 ? (
              <p className="note">Расходов за месяц нет</p>
            ) : (
              byAccount.map(([accountId, amount]) => (
                <div className="cat-row" key={accountId}>
                  <div className="name">{accounts.get(accountId)?.name ?? 'Счёт'}</div>
                  <div className="val">
                    <MoneyAmount minor={amount} />
                  </div>
                  <div className="sub">{sharePercent(amount, snapshot.expense)}%</div>
                </div>
              ))
            )}
          </div>

          {offset === 0 && snapshot.expense > 0 && (
            <p className="note" style={{ padding: '0 4px 12px' }}>
              В среднем <MoneyAmount minor={perDay} /> в день, к концу месяца около <MoneyAmount minor={snapshot.forecastExpense} />
            </p>
          )}
        </>
      )}
    </div>
  );
};
