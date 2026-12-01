import { useFamily } from '../../data/hooks.ts';
import { persist } from '../../db/repo.ts';
import { closeOverlay } from '../../app/navigation.ts';
import { Switch } from '../../ui/Switch.tsx';
import type { Family } from '@kubyshka/shared';

const save = (family: Family, patch: Partial<Pick<Family, 'monthStartDay' | 'weeklyPace' | 'categoryLimits' | 'categoryGoals'>>) =>
  void persist('families', {
    ...family,
    monthStartDay: family.monthStartDay ?? 1,
    weeklyPace: family.weeklyPace ?? false,
    savingsNormPercent: family.savingsNormPercent ?? 0,
    savingsNormMode: family.savingsNormMode ?? 'amount',
    categoryLimits: family.categoryLimits ?? true,
    categoryGoals: family.categoryGoals ?? false,
    ...patch,
  });

export const FeaturesScreen = () => {
  const family = useFamily();
  const day = family?.monthStartDay ?? 1;
  const pace = family?.weeklyPace ?? false;
  const limits = family?.categoryLimits !== false;
  const goals = family?.categoryGoals === true;

  return (
    <div className="screen overlay">
      <div className="scroll">
        <button type="button" className="nav-back" onClick={closeOverlay}>
          ‹ Ещё
        </button>
        <div className="title-row">
          <h1>Возможности</h1>
        </div>

        <div className="card">
          <div className="row-between">
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Начало месяца</b>
              <p className="note">Отсчёт идёт до такого же числа следующего месяца. 1 — обычный календарь.</p>
            </div>
            <div className="stepper">
              <button type="button" aria-label="Раньше" disabled={!family || day <= 1} onClick={() => family && save(family, { monthStartDay: day - 1 })}>
                −
              </button>
              <span>{day}</span>
              <button type="button" aria-label="Позже" disabled={!family || day >= 28} onClick={() => family && save(family, { monthStartDay: day + 1 })}>
                +
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="row-between" style={{ alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Недельный темп</b>
              <p className="note">Делит доступные деньги по календарным неделям и показывает, сколько можно сегодня.</p>
            </div>
            <Switch checked={pace} label="Недельный темп" onChange={(weeklyPace) => family && save(family, { weeklyPace })} />
          </div>
        </div>

        <div className="card">
          <div className="row-between" style={{ alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Лимиты по категориям</b>
              <p className="note">Потолок трат по категории на период. Сумма или процент от прихода.</p>
            </div>
            <Switch checked={limits} label="Лимиты по категориям" onChange={(categoryLimits) => family && save(family, { categoryLimits })} />
          </div>
        </div>

        <div className="card">
          <div className="row-between" style={{ alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Цели по категориям</b>
              <p className="note">Полоса на главной, если на категорию задана цель.</p>
            </div>
            <Switch checked={goals} label="Цели по категориям" onChange={(categoryGoals) => family && save(family, { categoryGoals })} />
          </div>
        </div>
      </div>
    </div>
  );
};
