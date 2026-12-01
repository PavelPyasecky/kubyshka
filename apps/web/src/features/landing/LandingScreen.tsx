import { useState } from 'react';

const shots = [
  { src: '/landing/home.png', caption: 'Главная: доступные деньги, прогноз и последние записи', home: true },
  { src: '/landing/operation.png', caption: 'Карточка операции', home: false },
  { src: '/landing/limits.png', caption: 'Лимиты по категориям', home: false },
  { src: '/landing/invite.png', caption: 'Ссылка для регистрации', home: false },
];

const points = [
  'Общий бюджет на двоих: оба видят одни счета и могут вносить операции.',
  'Расход записывается в два действия: сумма и категория.',
  'Лимиты показывают, укладываетесь ли вы в месяц.',
  'Накопления считаются сами и показывают, сколько получится отложить к концу месяца.',
];

const THEME_KEY = 'landing-theme';

const storedTheme = (): 'light' | 'dark' => {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const home = shots[0];

export const LandingScreen = ({ onEnter }: { onEnter: () => void }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(storedTheme);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* тема останется до перезагрузки */
    }
  };

  return (
    <div className={`scroll landing ${theme}`}>
      <div className="landing-frame">
        <div className="title-row">
          <h1>Кубышка</h1>
          <button
            type="button"
            className={`theme-switch ${theme}`}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'light' ? 'Светлая' : 'Чёрная'}
            onClick={toggleTheme}
          >
            <span aria-hidden="true">☀</span>
            <span aria-hidden="true">☾</span>
            <i />
          </button>
        </div>

        <div className="landing-hero">
          <div>
            <p className="lead">
              Семейный бюджет, который открывается с экрана телефона и не показывает ваши суммы никому, кроме вас.
            </p>
            <h2>Что умеет</h2>
            <ul>
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="form">
              <a className="primary" href="https://t.me/me4TaTe_l">
                Написать в Telegram
              </a>
              <button type="button" className="quiet-button" onClick={onEnter}>
                У меня уже есть доступ
              </button>
            </div>
          </div>
          <figure className="landing-hero-phone">
            <img src={home.src} alt={home.caption} />
          </figure>
        </div>

        <div className="landing-shots">
          {shots.map((shot) => (
            <figure key={shot.src} className={shot.home ? 'is-home' : undefined}>
              <img src={shot.src} alt={shot.caption} />
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className="note">На макетах старый знак валюты. В приложении суммы в белорусских рублях.</p>

        <div className="landing-split">
          <section>
            <h2>Как попасть</h2>
            <p className="lead">
              Ссылка в общую семью открывает чужие счета. Ссылка другу заводит отдельную кубышку, и суммы отправителя по ней не
              видны. Такую ссылку может прислать человек из приложения или я после сообщения в Telegram.
            </p>
          </section>
          <section>
            <h2>Как хранятся записи</h2>
            <p className="lead">Записи о деньгах закрываются на вашем телефоне до того, как уходят из него.</p>
            <p className="lead">На хранении остаётся набор символов, из которого суммы не прочитать.</p>
            <p className="lead">Прочитать их можно только на телефоне, куда вы сами передали доступ.</p>
            <p className="note">
              Имя, которым вы представились, видно, чтобы отличать членов семьи. Суммы без телефона семьи не читаются.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
