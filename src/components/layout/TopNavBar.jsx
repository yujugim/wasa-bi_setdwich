import React from 'react';
import { SCREENS, SCREEN_META } from '../../constants/routes';
import { useApp } from '../../context/AppContext';
import Logo from '../common/Logo';

const NAV_ITEMS = [
  SCREENS.HOME,
  SCREENS.REAL_ECONOMY,
  SCREENS.PRICELESS,
  SCREENS.WHAT_IF,
  SCREENS.LOADING,
];

export default function TopNavBar() {
  const { currentScreen, navigateTo, user, logoutUser } = useApp();

  if (currentScreen === SCREENS.AUTH) {
    return null;
  }

  return (
    <header className="top-nav">
      <div className="top-nav__left">
        <button
          type="button"
          onClick={() => navigateTo(SCREENS.HOME)}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
          }}
          aria-label="메인 홈으로 이동"
        >
          <Logo variant="light" size="sm" />
        </button>

        <nav className="top-nav__pills" aria-label="화면 이동">
          {NAV_ITEMS.map((screenKey) => {
            const meta = SCREEN_META[screenKey];
            const isActive = currentScreen === screenKey;
            return (
              <button
                key={screenKey}
                type="button"
                onClick={() =>
                  navigateTo(
                    screenKey,
                    screenKey === SCREENS.LOADING
                      ? { withLoading: false }
                      : { withLoading: false }
                  )
                }
                className={`nav-pill ${isActive ? 'nav-pill--active' : ''}`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span
          style={{
            fontSize: '0.88rem',
            fontFamily: 'var(--font-display)',
            color: 'var(--yellow-300)',
          }}
        >
          {user.nickname}님
        </span>
        <button
          type="button"
          onClick={logoutUser}
          className="nav-pill"
          style={{ borderColor: 'rgba(255,255,255,0.35)' }}
        >
          로그아웃
        </button>
      </div>
    </header>
  );
}
