import { useEffect, useState } from 'react';
import { inviteLink } from '../crypto/link.ts';
import { closeNotice, noticeStore } from '../state/notice.ts';
import { CountdownRing } from '../ui/CountdownRing.tsx';
import { entryStore, overlayStore, tabStore } from './navigation.ts';
import { sessionStore } from '../state/session.ts';
import { lockStore } from '../state/lock.ts';
import { onboardingStore } from '../state/onboarding.ts';
import { recoveryStore } from '../state/recovery.ts';
import { TabBar } from '../ui/TabBar.tsx';
import { HomeScreen } from '../features/home/HomeScreen.tsx';
import { TransactionsScreen } from '../features/transactions/TransactionsScreen.tsx';
import { AnalyticsScreen } from '../features/analytics/AnalyticsScreen.tsx';
import { MoreScreen } from '../features/more/MoreScreen.tsx';
import { SavingsScreen } from '../features/savings/SavingsScreen.tsx';
import { LimitsScreen } from '../features/limits/LimitsScreen.tsx';
import { AccountsScreen } from '../features/accounts/AccountsScreen.tsx';
import { CategoriesScreen } from '../features/categories/CategoriesScreen.tsx';
import { InviteScreen } from '../features/family/InviteScreen.tsx';
import { OnboardingScreen } from '../features/onboarding/OnboardingScreen.tsx';
import { EntrySheet } from '../features/entry/EntrySheet.tsx';
import { TransactionSheet } from '../features/transactions/TransactionSheet.tsx';
import { AuthScreen } from '../features/auth/AuthScreen.tsx';
import { NeedsKeyScreen } from '../features/auth/NeedsKeyScreen.tsx';
import { RecoveryScreen } from '../features/family/RecoveryScreen.tsx';
import { LockScreen } from '../features/lock/LockScreen.tsx';
import { UpdateBanner } from '../features/update/UpdateBanner.tsx';
import { BootScreen } from '../features/boot/BootScreen.tsx';
import { LandingScreen } from '../features/landing/LandingScreen.tsx';
import { AboutScreen } from '../features/about/AboutScreen.tsx';
import { FeaturesScreen } from '../features/features/FeaturesScreen.tsx';

const SCREENS = {
  home: HomeScreen,
  transactions: TransactionsScreen,
  analytics: AnalyticsScreen,
  more: MoreScreen,
};

export const App = () => {
  const session = sessionStore.use();
  const lock = lockStore.use();
  const onboarding = onboardingStore.use();
  const recovery = recoveryStore.use();
  const tab = tabStore.use();
  const overlay = overlayStore.use();
  const entry = entryStore.use();
  const notice = noticeStore.use();
  const [entered, setEntered] = useState(() => inviteLink().code.length > 0);

  useEffect(() => {
    if (!notice?.undo) return;
    const timer = setTimeout(closeNotice, 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const removed = (text: string, undo: () => void) => noticeStore.set({ text, undo });

  if (session.status === 'loading' || lock === 'unknown' || recovery === 'unknown') {
    return (
      <div className="screen">
        <BootScreen />
      </div>
    );
  }

  if (session.status === 'anonymous') {
    const showLanding = !session.needsBootstrap && !entered;
    return (
      <div className="screen">
        <UpdateBanner />
        {showLanding ? (
          <LandingScreen onEnter={() => setEntered(true)} />
        ) : (
          <AuthScreen
            needsBootstrap={session.needsBootstrap}
            needsSetupCode={session.needsSetupCode}
            initialMode={
              session.needsBootstrap ? 'bootstrap' : inviteLink().purpose === 'app' ? 'start' : inviteLink().code ? 'join' : 'restore'
            }
            onBack={session.needsBootstrap ? undefined : () => setEntered(false)}
          />
        )}
      </div>
    );
  }

  if (lock === 'locked') {
    return (
      <div className="screen">
        <UpdateBanner />
        <LockScreen />
      </div>
    );
  }

  if (session.status === 'needs-key') {
    return (
      <div className="screen">
        <UpdateBanner />
        <NeedsKeyScreen />
      </div>
    );
  }

  if (recovery === 'pending') {
    return (
      <div className="screen">
        <UpdateBanner />
        <RecoveryScreen mode="acknowledge" />
      </div>
    );
  }

  if (onboarding === 'needed') {
    return (
      <div className="screen">
        <UpdateBanner />
        <OnboardingScreen />
      </div>
    );
  }

  const Screen = SCREENS[tab];

  return (
    <div className="screen">
      <UpdateBanner />
      <Screen />
      <TabBar active={tab} />
      {overlay?.kind === 'savings' && <SavingsScreen />}
      {overlay?.kind === 'limits' && <LimitsScreen kind="limit" />}
      {overlay?.kind === 'goals' && <LimitsScreen kind="goal" />}
      {overlay?.kind === 'accounts' && <AccountsScreen />}
      {overlay?.kind === 'categories' && <CategoriesScreen />}
      {overlay?.kind === 'invite' && <InviteScreen purpose={overlay.purpose} />}
      {overlay?.kind === 'recovery' && <RecoveryScreen mode="reveal" />}
      {overlay?.kind === 'about' && <AboutScreen />}
      {overlay?.kind === 'features' && <FeaturesScreen />}
      {overlay?.kind === 'transaction' && <TransactionSheet id={overlay.id} onRemoved={removed} />}
      {entry && <EntrySheet key={entry.id ?? 'new'} seed={entry} onSaved={(text) => noticeStore.set({ text })} />}
      {notice && (
        <div className="toast" onClick={notice.undo ? undefined : closeNotice} role="status">
          <span>{notice.text}</span>
          {notice.undo ? (
            <button
              type="button"
              onClick={() => {
                notice.undo?.();
                closeNotice();
              }}
            >
              Отменить
            </button>
          ) : (
            <CountdownRing key={notice.text} onDone={closeNotice} />
          )}
        </div>
      )}
    </div>
  );
};
