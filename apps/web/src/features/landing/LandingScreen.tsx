const shots = [
  { src: '/landing/home.png', caption: 'Главная: доступные деньги, прогноз и последние записи' },
  { src: '/landing/operation.png', caption: 'Карточка операции' },
  { src: '/landing/limits.png', caption: 'Лимиты по категориям' },
  { src: '/landing/invite.png', caption: 'Ссылка для регистрации' },
];

const points = [
  'Общий бюджет на двоих: оба видят одни счета и могут вносить операции.',
  'Расход записывается в два действия: сумма и категория.',
  'Лимиты показывают, укладываетесь ли вы в месяц.',
  'Накопления считаются сами и показывают, сколько получится отложить к концу месяца.',
];

export const LandingScreen = ({ onEnter }: { onEnter: () => void }) => (
  <div className="scroll landing">
    <div className="title-row">
      <h1>Кубышка</h1>
    </div>
    <p className="lead">Семейный бюджет, который открывается с экрана телефона и не показывает ваши суммы никому, кроме вас.</p>

    <div className="landing-shots">
      {shots.map((shot) => (
        <figure key={shot.src}>
          <img src={shot.src} alt={shot.caption} />
          <figcaption>{shot.caption}</figcaption>
        </figure>
      ))}
    </div>
    <p className="note">На макетах старый знак валюты. В приложении суммы в белорусских рублях.</p>

    <h2>Что умеет</h2>
    <ul>
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>

    <h2>Как попасть</h2>
    <p className="lead">
      Регистрация открывается по ссылке. Её может прислать человек, который уже пользуется Кубышкой, или я после сообщения в
      Telegram.
    </p>
    <div className="form">
      <a className="primary" href="https://t.me/me4TaTe_l">
        Написать в Telegram
      </a>
      <button type="button" className="quiet-button" onClick={onEnter}>
        У меня уже есть доступ
      </button>
    </div>

    <h2>Как хранятся записи</h2>
    <p className="lead">Записи о деньгах закрываются на вашем телефоне до того, как уходят из него.</p>
    <p className="lead">На хранении остаётся набор символов, из которого суммы не прочитать.</p>
    <p className="lead">Прочитать их можно только на телефоне, куда вы сами передали доступ.</p>
    <p className="note">Имя, которым вы представились, видно, чтобы отличать членов семьи. Суммы без телефона семьи не читаются.</p>
  </div>
);
