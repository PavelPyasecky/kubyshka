import type { WeekPace } from '@kubyshka/shared';
import { MoneyAmount } from '../../ui/CurrencySign.tsx';
import { plural } from '../../ui/plural.ts';

export const WeekBanner = ({ pace }: { pace: WeekPace }) => {
  const over = pace.left <= 0;
  const used = over || pace.allowance <= 0 ? 100 : Math.min(100, (Math.max(0, pace.spent) / pace.allowance) * 100);

  return (
    <div className="card week-pace">
      <span className="caption">На эту неделю</span>
      <div className="row-between">
        <div className="amount-l" style={{ color: over ? 'var(--expense)' : undefined }}>
          <MoneyAmount minor={pace.left} />
        </div>
        <span className="caption">
          из <MoneyAmount minor={pace.allowance} />
        </span>
      </div>
      <div className="track">
        <b style={{ width: `${used}%`, background: over ? 'var(--expense)' : 'var(--accent)' }} />
      </div>
      <p className="caption">
        Потрачено <MoneyAmount minor={pace.spent} /> · до воскресенья {pace.daysLeft}{' '}
        {plural(pace.daysLeft, 'день', 'дня', 'дней')}
      </p>
      <p className="week-daily">
        {over ? 'На этой неделе лимит выбран' : <>Сегодня около <MoneyAmount minor={pace.daily} /></>}
      </p>
    </div>
  );
};
