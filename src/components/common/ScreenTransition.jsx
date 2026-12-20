import React from 'react';
import { useApp } from '../../context/AppContext';

export default function ScreenTransition({ children }) {
  const { currentScreen, isTransitioning } = useApp();

  return (
    <div
      key={currentScreen}
      className={`screen-transition ${isTransitioning ? 'screen-transition--exiting' : ''}`}
    >
      {children}
    </div>
  );
}
