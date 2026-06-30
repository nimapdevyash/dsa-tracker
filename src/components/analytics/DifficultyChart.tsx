'use client'

import { useEffect, useRef, useState } from 'react'

interface DifficultyChartProps {
  data: {
    easy:   { total: number; completed: number }
    medium: { total: number; completed: number }
    hard:   { total: number; completed: number }
  }
}

const ROWS = [
  { key: 'easy',   label: 'Easy',   color: 'var(--easy)', glow: 'rgba(74,201,142,0.3)'  },
  { key: 'medium', label: 'Medium', color: 'var(--med)',  glow: 'rgba(232,200,74,0.3)'  },
  { key: 'hard',   label: 'Hard',   color: 'var(--hard)', glow: 'rgba(232,96,96,0.3)'   },
] as const

export function DifficultyChart({ data }: DifficultyChartProps) {
  const [widths, setWidths] = useState({ easy: 0, medium: 0, hard: 0 })
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const compute = () => ({
      easy:   data.easy.total > 0   ? (data.easy.completed   / data.easy.total)   * 100 : 0,
      medium: data.medium.total > 0 ? (data.medium.completed / data.medium.total) * 100 : 0,
      hard:   data.hard.total > 0   ? (data.hard.completed   / data.hard.total)   * 100 : 0,
    })

    if (prefersReduced) {
      setWidths(compute())
      return
    }

    // Stagger the bars slightly
    timeoutRef.current = setTimeout(() => setWidths(compute()), 80)
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }
  }, [data])

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      {ROWS.map(({ key, label, color, glow }) => {
        const { total, completed } = data[key]
        const pct = widths[key]

        return (
          <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {/* Label row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: color,
                    flexShrink: 0,
                    boxShadow: `0 0 6px ${glow}`,
                  }}
                />
                <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--t2)' }}>
                  {label}
                </span>
              </div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--t1)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {completed}
                <span style={{ color: 'var(--t3)', fontWeight: 400 }}>/{total}</span>
              </span>
            </div>

            {/* Bar track */}
            <div
              style={{
                position: 'relative',
                height: '6px',
                background: 'var(--surf-3)',
                borderRadius: '99px',
                overflow: 'hidden',
              }}
              role="progressbar"
              aria-valuenow={completed}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label={`${label}: ${completed} of ${total} completed`}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: `${pct}%`,
                  background: color,
                  borderRadius: '99px',
                  boxShadow: pct > 0 ? `0 0 8px ${glow}` : 'none',
                  transition: 'width 700ms cubic-bezier(0.4,0,0.2,1)',
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
