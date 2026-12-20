import React from 'react';

const baseProps = (size, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className,
});

export function LaptopIcon({ size = 24, className = '', hasAlert = false }) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="4" y="5" width="16" height="11" rx="2" fill="#C5D1D5" fillOpacity="0.45" />
      <path d="M2.5 18.5H21.5" />
      <path d="M8 9.5H13.5" />
      <path d="M8 12.5H11.5" />
      {hasAlert && <circle cx="17.5" cy="7.5" r="2.1" fill="#FEE500" stroke="#3C1E1E" strokeWidth="1.2" />}
    </svg>
  );
}

export function BedIcon({ size = 24, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3 18V8.5" />
      <path d="M21 18V12.5C21 11.1 19.9 10 18.5 10H10V15H3" />
      <rect x="5" y="10" width="4" height="3" rx="1" fill="#B8C2B3" fillOpacity="0.65" />
      <path d="M3 15H21" />
    </svg>
  );
}

export function MailboxIcon({ size = 24, className = '', urgent = false }) {
  return (
    <svg {...baseProps(size, className)}>
      <path
        d="M5 10.5C5 7.46 7.46 5 10.5 5H14.5C17.54 5 20 7.46 20 10.5V15H5V10.5Z"
        fill={urgent ? '#FECDD3' : '#C5D1D5'}
        fillOpacity="0.55"
      />
      <path d="M12.5 15V20" />
      <path d="M8.5 10H13.5" />
      <path d="M16.5 9V5.5L19 6.5" stroke={urgent ? '#E11D48' : 'currentColor'} />
    </svg>
  );
}

export function WorkBagIcon({ size = 24, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3.5" y="7.5" width="17" height="12" rx="3" fill="#B8C2B3" fillOpacity="0.4" />
      <path d="M8.5 7.5V6C8.5 4.9 9.4 4 10.5 4H13.5C14.6 4 15.5 4.9 15.5 6V7.5" />
      <path d="M3.5 12.2H20.5" />
      <circle cx="12" cy="12.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WalletIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3" y="6" width="18" height="12.5" rx="3" fill="#C5D1D5" fillOpacity="0.45" />
      <path d="M15.5 11H21V14H15.5C14.67 14 14 13.33 14 12.5C14 11.67 14.67 11 15.5 11Z" fill="#FEE500" />
    </svg>
  );
}

export function HeartPulseIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path
        d="M12 19.5C12 19.5 4.5 14.8 4.5 9.3C4.5 6.9 6.4 5 8.7 5C10.1 5 11.3 5.7 12 6.8C12.7 5.7 13.9 5 15.3 5C17.6 5 19.5 6.9 19.5 9.3C19.5 14.8 12 19.5 12 19.5Z"
        fill="#B8C2B3"
        fillOpacity="0.55"
      />
      <path d="M7.5 11.5H9.5L10.8 9.2L12.7 13.5L14 11.5H16.2" />
    </svg>
  );
}

export function BillCalendarIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="4" y="4.5" width="16" height="15.5" rx="2.8" fill="#F2F0E9" fillOpacity="0.65" />
      <path d="M4 9.5H20" />
      <path d="M8.5 3V6" />
      <path d="M15.5 3V6" />
      <path d="M8.5 13.5H15.5" />
      <path d="M8.5 16.5H12.5" />
    </svg>
  );
}

export function ClipboardInfoIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="5" y="4.5" width="14" height="16" rx="2.5" fill="#C5D1D5" fillOpacity="0.35" />
      <path d="M9 4.5C9 3.67 9.67 3 10.5 3H13.5C14.33 3 15 3.67 15 4.5V6H9V4.5Z" fill="#F2F0E9" />
      <path d="M8.5 10.5H15.5" />
      <path d="M8.5 14H13.5" />
    </svg>
  );
}

export function TrophyIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M7 4.5H17V9.5C17 12.26 14.76 14.5 12 14.5C9.24 14.5 7 12.26 7 9.5V4.5Z" fill="#FEE500" fillOpacity="0.45" />
      <path d="M7 6.5H4.5C4.5 9.2 5.6 10.5 7 10.5" />
      <path d="M17 6.5H19.5C19.5 9.2 18.4 10.5 17 10.5" />
      <path d="M12 14.5V18.5" />
      <path d="M8.5 19H15.5" />
    </svg>
  );
}

export function SettingsGearIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="3.2" fill="#D9D9D4" fillOpacity="0.6" />
      <path d="M12 3.5V5.3M12 18.7V20.5M4.6 7.8L6.2 8.7M17.8 15.3L19.4 16.2M3.5 12H5.3M18.7 12H20.5M4.6 16.2L6.2 15.3M17.8 8.7L19.4 7.8" />
    </svg>
  );
}

export function BellAlertIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M6.5 15.5V10.5C6.5 7.46 8.96 5 12 5C15.04 5 17.5 7.46 17.5 10.5V15.5L19 17.5H5L6.5 15.5Z" fill="#FEE500" fillOpacity="0.55" />
      <path d="M10.2 19.5C10.6 20.2 11.25 20.5 12 20.5C12.75 20.5 13.4 20.2 13.8 19.5" />
    </svg>
  );
}

export function SavingsJarIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M8 6.5H16L17.5 9V17C17.5 18.66 16.16 20 14.5 20H9.5C7.84 20 6.5 18.66 6.5 17V9L8 6.5Z" fill="#B8C2B3" fillOpacity="0.45" />
      <path d="M9 4H15" />
      <path d="M12 11V16" />
      <path d="M10 13.5H14" />
    </svg>
  );
}

export function HomeAssetIcon({ size = 18, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3.5 11L12 4L20.5 11" />
      <path d="M5.5 10V19.5H18.5V10" fill="#C5D1D5" fillOpacity="0.35" />
      <rect x="10" y="13.5" width="4" height="6" rx="1" fill="#F2F0E9" />
    </svg>
  );
}

export function SparkIdeaIcon({ size = 16, className = '' }) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M9 15.5C7.2 14.3 6 12.3 6 10C6 6.69 8.69 4 12 4C15.31 4 18 6.69 18 10C18 12.3 16.8 14.3 15 15.5L14.5 17.5H9.5L9 15.5Z" fill="#FEE500" fillOpacity="0.55" />
      <path d="M10 20H14" />
    </svg>
  );
}
