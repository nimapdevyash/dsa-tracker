'use client'

import React from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const variantStyles: Record<Variant, React.CSSProperties & { '--hover-bg'?: string }> = {
  primary: {
    background: 'var(--ds)',
    color: '#09101c',
    border: '1px solid transparent',
  },
  secondary: {
    background: 'var(--surf-2)',
    color: 'var(--t1)',
    border: '1px solid var(--bdr-2)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--t2)',
    border: '1px solid transparent',
  },
  danger: {
    background: 'rgba(232, 96, 96, 0.12)',
    color: 'var(--hard)',
    border: '1px solid rgba(232, 96, 96, 0.25)',
  },
}

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: { height: '28px', padding: '0 10px', fontSize: '12px', borderRadius: '6px', gap: '5px' },
  md: { height: '36px', padding: '0 14px', fontSize: '13px', borderRadius: '8px', gap: '6px' },
  lg: { height: '44px', padding: '0 20px', fontSize: '14px', borderRadius: '10px', gap: '8px' },
}

const hoverMap: Record<Variant, string> = {
  primary:   'rgba(88, 168, 224, 0.85)',
  secondary: 'var(--surf-3)',
  ghost:     'var(--surf-2)',
  danger:    'rgba(232, 96, 96, 0.2)',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  style,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: ButtonProps) {
  const [hovered, setHovered] = React.useState(false)

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'inherit',
    fontWeight: 500,
    letterSpacing: '-0.01em',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.5 : 1,
    transition: 'background 150ms ease, color 150ms ease, border-color 150ms ease, opacity 150ms ease, transform 80ms ease, box-shadow 150ms ease',
    outline: 'none',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    transform: hovered && !disabled && !loading ? 'translateY(-1px)' : 'translateY(0)',
    boxShadow: hovered && !disabled && !loading && variant === 'primary'
      ? '0 4px 16px rgba(88, 168, 224, 0.28)'
      : 'none',
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...(hovered && !disabled && !loading
      ? { background: hoverMap[variant] }
      : {}),
    ...style,
  }

  return (
    <button
      {...rest}
      disabled={disabled || loading}
      style={baseStyle}
      onMouseEnter={(e) => { setHovered(true); onMouseEnter?.(e) }}
      onMouseLeave={(e) => { setHovered(false); onMouseLeave?.(e) }}
    >
      {loading ? (
        <Spinner size={size} />
      ) : (
        <>
          {leftIcon && <span style={{ display: 'flex', alignItems: 'center' }}>{leftIcon}</span>}
          {children}
          {rightIcon && <span style={{ display: 'flex', alignItems: 'center' }}>{rightIcon}</span>}
        </>
      )}
    </button>
  )
}

function Spinner({ size }: { size: Size }) {
  const dim = size === 'sm' ? 12 : size === 'md' ? 14 : 16
  return (
    <span
      style={{
        width: dim,
        height: dim,
        border: '2px solid currentColor',
        borderTopColor: 'transparent',
        borderRadius: '50%',
        display: 'inline-block',
        animation: 'spin 600ms linear infinite',
      }}
    />
  )
}
