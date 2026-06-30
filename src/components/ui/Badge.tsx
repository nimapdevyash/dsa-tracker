import React from 'react'

type BadgeVariant = 'easy' | 'medium' | 'hard' | 'alg' | 'ds' | 'pat' | 'default'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
  style?: React.CSSProperties
}

const variantConfig: Record<BadgeVariant, { color: string; bg: string; border: string }> = {
  easy:    { color: 'var(--easy)', bg: 'rgba(74, 201, 142, 0.12)', border: 'rgba(74, 201, 142, 0.25)' },
  medium:  { color: 'var(--med)',  bg: 'rgba(232, 200, 74, 0.12)', border: 'rgba(232, 200, 74, 0.25)' },
  hard:    { color: 'var(--hard)', bg: 'rgba(232, 96, 96, 0.12)',  border: 'rgba(232, 96, 96, 0.25)'  },
  alg:     { color: 'var(--alg)', bg: 'var(--alg-dim)',            border: 'rgba(232, 152, 74, 0.3)'  },
  ds:      { color: 'var(--ds)',  bg: 'var(--ds-dim)',             border: 'rgba(88, 168, 224, 0.3)'  },
  pat:     { color: 'var(--pat)', bg: 'var(--pat-dim)',            border: 'rgba(155, 128, 232, 0.3)' },
  default: { color: 'var(--t2)', bg: 'var(--surf-2)',              border: 'var(--bdr)'               },
}

export function Badge({ children, variant = 'default', className, style }: BadgeProps) {
  const cfg = variantConfig[variant]

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 8px',
        borderRadius: '99px',
        fontSize: '11px',
        fontWeight: 500,
        letterSpacing: '0.02em',
        lineHeight: '18px',
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        ...style,
      }}
    >
      {children}
    </span>
  )
}
