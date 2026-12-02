import { useEffect, useState, type ReactNode } from 'react';
import { minorToRaw, parseAmount } from '@kubyshka/shared';
import type { MeasureMode } from '@kubyshka/shared';
import { CurrencySign, MoneyAmount } from './CurrencySign.tsx';

const parsePercent = (input: string): number => {
  const digits = input.replace(/\D/g, '');
  if (!digits) return 0;
  return Math.min(100, Number.parseInt(digits, 10));
};

const shown = (mode: MeasureMode, amount: number, percent: number): string =>
  mode === 'percent' ? (percent === 0 ? '' : String(percent)) : amount === 0 ? '' : minorToRaw(amount);

export const UnitField = ({
  label,
  mode,
  amount,
  percent,
  onCommit,
}: {
  label: ReactNode;
  mode: MeasureMode;
  amount: number;
  percent: number;
  onCommit: (next: { mode: MeasureMode; amount: number; percent: number }) => void;
}) => {
  const [draft, setDraft] = useState(() => shown(mode, amount, percent));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) setDraft(shown(mode, amount, percent));
  }, [mode, amount, percent, dirty]);

  const commit = (nextMode: MeasureMode, text: string) => {
    const next =
      nextMode === 'percent'
        ? { mode: nextMode, amount, percent: parsePercent(text) }
        : { mode: nextMode, amount: parseAmount(text || '0'), percent };
    if (next.mode === mode && next.amount === amount && next.percent === percent) return;
    onCommit(next);
  };

  const switchMode = (nextMode: MeasureMode) => {
    if (nextMode === mode) return;
    const saved =
      mode === 'percent'
        ? { amount, percent: parsePercent(draft) }
        : { amount: parseAmount(draft || '0'), percent };
    setDirty(false);
    setDraft(shown(nextMode, saved.amount, saved.percent));
    onCommit({ mode: nextMode, ...saved });
  };

  return (
    <div className="field unit-field">
      <span>{label}</span>
      <input
        className="money quiet"
        inputMode={mode === 'percent' ? 'numeric' : 'decimal'}
        placeholder="0"
        value={draft}
        onChange={(event) => {
          setDirty(true);
          const raw = event.target.value;
          setDraft(mode === 'percent' ? (raw.replace(/\D/g, '') === '' ? '' : String(parsePercent(raw))) : raw);
        }}
        onBlur={() => {
          setDirty(false);
          commit(mode, draft);
        }}
      />
      <div className="segmented compact">
        <button
          type="button"
          aria-label="Белорусский рубль"
          aria-pressed={mode === 'amount'}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => switchMode('amount')}
        >
          <CurrencySign />
        </button>
        <button type="button" aria-pressed={mode === 'percent'} onPointerDown={(event) => event.preventDefault()} onClick={() => switchMode('percent')}>
          %
        </button>
      </div>
    </div>
  );
};

export const NormCaption = ({ mode, percent, amount }: { mode: MeasureMode; percent: number; amount: number }) =>
  mode === 'percent' ? (
    <>
      норма {percent}% · <MoneyAmount minor={amount} />
    </>
  ) : (
    <>
      норма <MoneyAmount minor={amount} />
    </>
  );
