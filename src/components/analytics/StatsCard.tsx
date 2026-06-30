interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon?: string
  color?: string
  trend?: string
}

export function StatsCard({ title, value, subtitle, icon, color = 'var(--ds)', trend }: StatsCardProps) {
  const isTrendPositive = trend?.startsWith('+')
  const isTrendNegative = trend?.startsWith('-')

  return (
    <div
      style={{
        background: 'var(--surf-1)',
        border: '1px solid var(--bdr)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 180ms ease, box-shadow 180ms ease',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget
        el.style.borderColor = 'var(--bdr-2)'
        el.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget
        el.style.borderColor = 'var(--bdr)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* Ambient glow accent */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '80px',
          height: '80px',
          background: `radial-gradient(ellipse at top right, ${color}18 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Title row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--t3)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {title}
        </span>
        {icon && (
          <span
            aria-hidden="true"
            style={{ fontSize: '16px', lineHeight: 1, opacity: 0.8 }}
          >
            {icon}
          </span>
        )}
      </div>

      {/* Value */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
        <span
          style={{
            fontSize: '32px',
            fontWeight: 700,
            color: 'var(--t1)',
            letterSpacing: '-0.04em',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </span>
        {trend && (
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: isTrendPositive ? 'var(--easy)' : isTrendNegative ? 'var(--hard)' : 'var(--t3)',
              letterSpacing: '0.01em',
            }}
          >
            {trend}
          </span>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <span
          style={{
            fontSize: '12px',
            color: 'var(--t2)',
            fontWeight: 400,
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </span>
      )}

      {/* Bottom accent bar */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, ${color}00 0%, ${color}88 50%, ${color}00 100%)`,
        }}
      />
    </div>
  )
}
