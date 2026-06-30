interface SectionProgressCardProps {
  sectionKey: string
  data: {
    name: string
    emoji: string
    color: string
    total: number
    completed: number
    percentage: number
  }
}

const ACCENT_MAP: Record<string, { color: string; dim: string; glow: string }> = {
  alg: { color: 'var(--alg)', dim: 'var(--alg-dim)', glow: 'rgba(232,152,74,0.15)'  },
  ds:  { color: 'var(--ds)',  dim: 'var(--ds-dim)',  glow: 'rgba(88,168,224,0.15)'  },
  pat: { color: 'var(--pat)', dim: 'var(--pat-dim)', glow: 'rgba(155,128,232,0.15)' },
}

export function SectionProgressCard({ sectionKey, data }: SectionProgressCardProps) {
  const accent = ACCENT_MAP[data.color] ?? ACCENT_MAP[sectionKey] ?? ACCENT_MAP.ds
  const pct = Math.min(100, Math.max(0, data.percentage))
  const isComplete = pct >= 100

  return (
    <div
      style={{
        background: 'var(--surf-1)',
        border: `1px solid ${isComplete ? 'rgba(74,201,142,0.2)' : 'var(--bdr)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 180ms ease, box-shadow 180ms ease',
        boxShadow: isComplete ? '0 0 24px rgba(74,201,142,0.06)' : 'none',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = isComplete ? 'rgba(74,201,142,0.35)' : 'var(--bdr-2)'
        e.currentTarget.style.boxShadow = `0 4px 24px rgba(0,0,0,0.3), 0 0 40px ${accent.glow}`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = isComplete ? 'rgba(74,201,142,0.2)' : 'var(--bdr)'
        e.currentTarget.style.boxShadow = isComplete ? '0 0 24px rgba(74,201,142,0.06)' : 'none'
      }}
    >
      {/* Background accent gradient */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100px',
          height: '100px',
          background: `radial-gradient(ellipse at top right, ${accent.color}14 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '22px', lineHeight: 1 }} aria-hidden="true">
          {data.emoji}
        </span>
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--t1)',
            letterSpacing: '-0.01em',
            flex: 1,
          }}
        >
          {data.name}
        </span>
        {isComplete && (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              color: 'var(--easy)',
              background: 'rgba(74,201,142,0.1)',
              border: '1px solid rgba(74,201,142,0.25)',
              borderRadius: '99px',
              padding: '2px 8px',
              letterSpacing: '0.04em',
            }}
          >
            DONE
          </span>
        )}
      </div>

      {/* Percentage */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
        <span
          style={{
            fontSize: '40px',
            fontWeight: 700,
            color: isComplete ? 'var(--easy)' : accent.color,
            letterSpacing: '-0.05em',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
            transition: 'color 300ms ease',
          }}
        >
          {pct}
        </span>
        <span
          style={{
            fontSize: '18px',
            fontWeight: 500,
            color: isComplete ? 'rgba(74,201,142,0.7)' : `${accent.color}88`,
            lineHeight: 1,
          }}
        >
          %
        </span>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: '4px',
          background: 'var(--surf-3)',
          borderRadius: '99px',
          overflow: 'hidden',
        }}
        role="progressbar"
        aria-valuenow={data.completed}
        aria-valuemin={0}
        aria-valuemax={data.total}
        aria-label={`${data.name}: ${data.completed} of ${data.total} topics completed`}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: isComplete
              ? 'linear-gradient(90deg, var(--easy), #6edba6)'
              : `linear-gradient(90deg, ${accent.color}, ${accent.color}cc)`,
            borderRadius: '99px',
            boxShadow: pct > 0 ? `0 0 8px ${accent.glow}` : 'none',
            transition: 'width 600ms cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>

      {/* Topic count */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: 'var(--t3)',
          fontWeight: 500,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span>
          <span style={{ color: 'var(--t2)', fontWeight: 600 }}>{data.completed}</span>
          {' / '}
          {data.total} topics
        </span>
        {data.total > 0 && data.completed < data.total && (
          <span style={{ color: 'var(--t3)' }}>
            {data.total - data.completed} left
          </span>
        )}
      </div>
    </div>
  )
}
