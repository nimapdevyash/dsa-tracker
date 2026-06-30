'use client'

import { useEffect, useRef, useState } from 'react'

interface CategoryChartProps {
  data: { category: string; total: number; completed: number }[]
}

function formatCategory(cat: string): string {
  return cat
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function CategoryChart({ data }: CategoryChartProps) {
  const [animated, setAnimated] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sort by total descending, take top 12
  const sorted = [...data]
    .sort((a, b) => b.total - a.total)
    .slice(0, 12)

  const maxTotal = sorted[0]?.total ?? 1

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setAnimated(true)
      return
    }

    timeoutRef.current = setTimeout(() => setAnimated(true), 60)
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }
  }, [])

  if (sorted.length === 0) {
    return (
      <div style={{ textAlign: 'center', color: 'var(--t3)', fontSize: '13px', padding: '24px' }}>
        No category data yet.
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {sorted.map(({ category, total, completed }, i) => {
        const coveragePct  = total > 0 ? (completed / total) * 100 : 0
        const barWidthPct  = total > 0 ? (total / maxTotal) * 100 : 0
        const filledWidthPct = total > 0 ? (completed / maxTotal) * 100 : 0

        // Staggered delay
        const delay = `${i * 40}ms`

        return (
          <div
            key={category}
            style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            {/* Category label */}
            <span
              style={{
                fontSize: '11px',
                fontWeight: 500,
                color: 'var(--t2)',
                width: '110px',
                flexShrink: 0,
                textAlign: 'right',
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              title={formatCategory(category)}
            >
              {formatCategory(category)}
            </span>

            {/* Bar track */}
            <div
              style={{
                flex: 1,
                height: '8px',
                background: 'var(--surf-3)',
                borderRadius: '99px',
                position: 'relative',
                overflow: 'hidden',
              }}
              role="progressbar"
              aria-valuenow={completed}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label={`${formatCategory(category)}: ${completed}/${total}`}
            >
              {/* Total extent (dim) */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: animated ? `${barWidthPct}%` : '0%',
                  background: 'rgba(88,168,224,0.12)',
                  borderRadius: '99px',
                  transition: `width 600ms cubic-bezier(0.4,0,0.2,1) ${delay}`,
                }}
              />
              {/* Completed portion */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: animated ? `${filledWidthPct}%` : '0%',
                  background: 'linear-gradient(90deg, var(--ds), var(--pat))',
                  borderRadius: '99px',
                  boxShadow: filledWidthPct > 0 ? '0 0 6px rgba(88,168,224,0.4)' : 'none',
                  transition: `width 700ms cubic-bezier(0.4,0,0.2,1) ${delay}`,
                }}
              />
            </div>

            {/* Percentage */}
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: coveragePct >= 80 ? 'var(--easy)' : coveragePct >= 50 ? 'var(--t1)' : 'var(--t3)',
                width: '36px',
                flexShrink: 0,
                textAlign: 'right',
                fontVariantNumeric: 'tabular-nums',
                transition: 'color 300ms ease',
              }}
            >
              {Math.round(coveragePct)}%
            </span>
          </div>
        )
      })}
    </div>
  )
}
