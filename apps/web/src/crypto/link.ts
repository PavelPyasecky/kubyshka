export type InvitePurpose = 'family' | 'app';

type InviteLink = { code: string; recoveryKey: string; purpose: InvitePurpose };

const empty: InviteLink = { code: '', recoveryKey: '', purpose: 'family' };
let captured = empty;

/** Фрагмент после # браузер на сервер не отправляет. Сразу убираем его из адреса. */
export const captureInviteLink = (): void => {
  const raw = location.hash.startsWith('#') ? location.hash.slice(1) : '';
  const params = new URLSearchParams(raw);
  captured = {
    code: (params.get('c') ?? '').replace(/\D/g, '').slice(0, 6),
    recoveryKey: params.get('k') ?? '',
    purpose: params.get('t') === 'app' ? 'app' : 'family',
  };
  if (location.hash) history.replaceState(null, '', `${location.pathname}${location.search}`);
};

export const inviteLink = (): InviteLink => captured;

export const clearInviteLink = (): void => {
  captured = empty;
};

const publicOrigin = 'https://kubyshka-app.by';

export const inviteUrl = (code: string, recoveryKey: string): string => {
  const hash = new URLSearchParams({ c: code, k: recoveryKey.replace(/\s/g, '') }).toString();
  return `${publicOrigin}/#${hash}`;
};

export const appInviteUrl = (code: string): string => {
  const hash = new URLSearchParams({ c: code, t: 'app' }).toString();
  return `${publicOrigin}/#${hash}`;
};
