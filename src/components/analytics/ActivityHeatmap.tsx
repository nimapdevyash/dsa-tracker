'use client'

import { useMemo, useState } from 'react'

interface ActivityHeatmapProps {
  recentActivity: { date: string; count: number }[]
  completedDates: string[]
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function getCellColor(count: number): { bg: string; shadow: string } {
  if (count === 0) return { bg: 'var(--surf-3)', shadow: 'none' }
  if (count === 1) return { bg: 'rgba(88,168,224,0.25)', shadow: 'none' }
  if (count <= 3) return { bg: 'rgba(88,168,224,0.55)', shadow: '0 0 4px rgba(88,168,224,0.3)' }
  return { bg: 'var(--ds)', shadow: '0 0 8px rgba(88,168,224,0.5)' }
}

export function ActivityHeatmap({ recentActivity, completedDates }: ActivityHeatmapProps) {
  const [tooltip, setTooltip] = useState<{ date: string; count: number; x: number; y: number } | null>(null)

  const { weeks, monthLabels } = useMemo(() => {
    const activityMap = new Map<string, number>()
    recentActivity.forEach(a => activityMap.set(a.date, a.count))
    completedDates.forEach(d => {
      if (!activityMap.has(d)) activityMap.set(d, 1)
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Go back 90 days
    const startDate = addDays(today, -89)
    // Align to Sunday
    const startDay = startDate.getDay()
    const gridStart = addDays(startDate, -startDay)

    const totalCells = Math.ceil((90 + startDay) / 7) * 7
    const cells: { date: string; count: number; isFuture: boolean }[] = []

    for (let i = 0; i < totalCells; i++) {
      const d = addDays(gridStart, i)
      const dateStr = formatDate(d)
      cells.push({
        date: dateStr,
        count: activityMap.get(dateStr) ?? 0,
        isFuture: d > today,
      })
    }

    // Group into weeks (columns)
    const numWeeks = totalCells / 7
    const weeksArr: typeof cells[] = []
    for (let w = 0; w < numWeeks; w++) {
      weeksArr.push(cells.slice(w * 7, w * 7 + 7))
    }

    // Month labels — track where month changes
    const monthLabelsArr: { label: string; col: number }[] = []
    let lastMonth = -1
    weeksArr.forEach((week, wi) => {
      const firstDay = new Date(week[0].date + 'T00:00:00')
      const m = firstDay.getMonth()
      if (m !== lastMonth) {
        monthLabelsArr.push({ label: MONTHS[m], col: wi })
        lastMonth = m
      }
    })

    return { weeks: weeksArr, monthLabels: monthLabelsArr }
  }, [recentActivity, completedDates])

  const CELL = 11
  const GAP  = 3
  const numWeeks = weeks.length

  return (
    <div style={{ position: 'relative', overflowX: 'auto' }}>
      {/* Tooltip */}
      {tooltip && (
        <div
          role="tooltip"
          style={{
            position: 'fixed',
            left: tooltip.x + 8,
            top: tooltip.y - 36,
            background: 'var(--surf-4)',
            border: '1px solid var(--bdr-2)',
            borderRadius: 'var(--radius-sm)',
            padding: '4px 8px',
            fontSize: '11px',
            color: 'var(--t1)',
            fontWeight: 500,
            pointerEvents: 'none',
            zIndex: 50,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          }}
        >
          {tooltip.date}: {tooltip.count} {tooltip.count === 1 ? 'completion' : 'completions'}
        </div>
      )}

      <div style={{ display: 'inline-block', minWidth: 'max-content' }}>
        {/* Month labels */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${numWeeks}, ${CELL}px)`,
            gap: `0 ${GAP}px`,
            marginBottom: '4px',
            paddingLeft: '28px',
          }}
        >
          {Array.from({ length: numWeeks }).map((_, wi) => {
            const label = monthLabels.find(m => m.col === wi)
            return (
              <div
                key={wi}
                style={{
                  fontSize: '9px',
                  fontWeight: 600,
                  color: 'var(--t3)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  height: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gridColumn: wi + 1,
                }}
              >
                {label?.label ?? ''}
              </div>
            )
          })}
        </div>

        {/* Day labels + grid */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {/* Day-of-week labels */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: `${GAP}px`,
              paddingTop: '1px',
            }}
          >
            {DAYS_OF_WEEK.map((d, i) => (
              <div
                key={d}
                style={{
                  fontSize: '9px',
                  color: i % 2 === 0 ? 'var(--t3)' : 'transparent',
                  fontWeight: 500,
                  height: CELL,
                  display: 'flex',
                  alignItems: 'center',
                  width: '22px',
                  letterSpacing: '0.02em',
                }}
                aria-hidden="true"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${numWeeks}, ${CELL}px)`,
              gridTemplateRows: `repeat(7, ${CELL}px)`,
              gap: `${GAP}px`,
              gridAutoFlow: 'column',
            }}
          >
            {weeks.map((week, wi) =>
              week.map((cell, di) => {
                const { bg, shadow } = getCellColor(cell.isFuture ? 0 : cell.count)
                return (
                  <div
                    key={`${wi}-${di}`}
                    aria-label={cell.isFuture ? undefined : `${cell.date}: ${cell.count} completions`}
                    style={{
                      width: CELL,
                      height: CELL,
                      borderRadius: '2px',
                      background: cell.isFuture ? 'var(--surf-2)' : bg,
                      boxShadow: cell.isFuture ? 'none' : shadow,
                      opacity: cell.isFuture ? 0.3 : 1,
                      cursor: cell.isFuture || cell.count === 0 ? 'default' : 'pointer',
                      transition: 'transform 100ms ease',
                    }}
                    onMouseEnter={e => {
                      if (!cell.isFuture) {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setTooltip({ date: cell.date, count: cell.count, x: rect.left, y: rect.top })
                        e.currentTarget.style.transform = 'scale(1.3)'
                      }
                    }}
                    onMouseLeave={e => {
                      setTooltip(null)
                      e.currentTarget.style.transform = 'scale(1)'
                    }}
                  />
                )
              })
            )}
          </div>
        </div>

        {/* Legend */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginTop: '10px',
            paddingLeft: '28px',
          }}
        >
          <span style={{ fontSize: '9px', color: 'var(--t3)', fontWeight: 500 }}>Less</span>
          {[0, 1, 2, 4, 5].map(n => {
            const { bg } = getCellColor(n)
            return (
              <div
                key={n}
                aria-hidden="true"
                style={{
                  width: CELL,
                  height: CELL,
                  borderRadius: '2px',
                  background: bg,
                }}
              />
            )
          })}
          <span style={{ fontSize: '9px', color: 'var(--t3)', fontWeight: 500 }}>More</span>
        </div>
      </div>
    </div>
  )
}
