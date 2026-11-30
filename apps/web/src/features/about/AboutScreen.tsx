import { closeOverlay } from '../../app/navigation.ts';
import { appVersion } from '../../version.ts';

const points = [
  'Общий бюджет семьи и быстрый ввод расхода.',
  'Лимиты по категориям и прогноз накоплений.',
  'Отдельные ссылки: в общую семью и другу на свою кубышку.',
];

export const AboutScreen = () => (
  <div className="screen overlay">
    <div className="scroll about">
      <button type="button" className="nav-back" onClick={closeOverlay}>
        ‹ Ещё
      </button>
      <div className="title-row">
        <h1>О приложении</h1>
      </div>

      <h2>Возможности</h2>
      <ul>
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      <h2>Записи</h2>
      <p className="lead">Суммы закрываются на телефоне. Без вашего телефона их не прочитать.</p>
      <p className="note">Имя участника видно, чтобы отличать членов семьи.</p>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row-between">
          <span className="caption">Версия</span>
          <span className="caption">{appVersion}</span>
        </div>
      </div>

      <div className="form">
        <a className="primary" href="https://t.me/me4TaTe_l">
          Технические вопросы
        </a>
      </div>
    </div>
  </div>
);
