import React from 'react';

export default function Button2D({
  children,
  variant = 'navy',
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  style = {},
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn-2d btn-2d--${variant} ${className}`.trim()}
      style={style}
    >
      {children}
    </button>
  );
}
