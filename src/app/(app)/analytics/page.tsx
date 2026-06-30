'use client'

import { useEffect, useState } from 'react'
import type { AnalyticsData, CategoryStat } from '@/types'

function ProgressRing({
  pct,
  size = 80,
  stroke = 7,
  color = 'var(--ds)',
}: {
  pct: number
  size?: number
  stroke?: number
  color?: string
}) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surf-3)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 800ms cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  )
}

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div
      style={{
        background: 'var(--surf-1)',
        border: '1px solid var(--bdr)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <div style={{ fontSize: 11, color: 'var(--t3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color ?? 'var(--t1)', lineHeight: 1.2 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: 12, color: 'var(--t3)' }}>{sub}</div>}
    </div>
  )
}

function HeatMap({ data }: { data: { date: string; count: number }[] }) {
  if (!data || data.length === 0) return null

  const maxCount = Math.max(...data.map((d) => d.count), 1)

  function getCellColor(count: number): string {
    if (count === 0) return 'var(--surf-3)'
    const intensity = count / maxCount
    if (intensity < 0.25) return 'rgba(88,168,224,0.2)'
    if (intensity < 0.5)  return 'rgba(88,168,224,0.4)'
    if (intensity < 0.75) return 'rgba(88,168,224,0.65)'
    return 'rgba(88,168,224,0.9)'
  }

  // Group by weeks (rows = days of week, cols = weeks)
  const weeks: typeof data[] = []
  let currentWeek: typeof data = []
  const firstDay = new Date(data[0].date)
  const startDow = firstDay.getDay() // 0=Sun

  // Pad start
  for (let i = 0; i < startDow; i++) {
    currentWeek.push({ date: '', count: -1 })
  }

  for (const day of data) {
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
    currentWeek.push(day)
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push({ date: '', count: -1 })
    weeks.push(currentWeek)
  }

  const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
        {/* DOW labels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, paddingTop: 18 }}>
          {DOW.map((d, i) => (
            <div key={i} style={{ height: 12, width: 18, fontSize: 9, color: 'var(--t3)', display: 'flex', alignItems: 'center' }}>
              {i % 2 === 1 ? d : ''}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Month labels */}
          <div style={{ display: 'flex', gap: 3, height: 14 }}>
            {weeks.map((week, wi) => {
              const firstNonPad = week.find((d) => d.date)
              if (!firstNonPad) return <div key={wi} style={{ width: 12 }} />
              const d = new Date(firstNonPad.date)
              const isFirstOfMonth = d.getDate() <= 7 && wi > 0
              return (
                <div key={wi} style={{ width: 12, fontSize: 9, color: 'var(--t3)', textAlign: 'center' }}>
                  {isFirstOfMonth ? d.toLocaleString('default', { month: 'short' }) : ''}
                </div>
              )
            })}
          </div>

          {/* Grid (columns = weeks) */}
          <div style={{ display: 'flex', gap: 3 }}>
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {week.map((day, di) => (
                  <div
                    key={di}
                    title={day.date ? `${day.date}: ${day.count} topic${day.count !== 1 ? 's' : ''}` : ''}
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 3,
                      background: day.count === -1 ? 'transparent' : getCellColor(day.count),
                      transition: 'background 200ms ease',
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function DifficultyBar({
  label,
  completed,
  total,
  color,
}: {
  label: string
  completed: number
  total: number
  color: string
}) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color, textTransform: 'capitalize' }}>{label}</span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--t2)' }}>{completed}/{total}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color }}>{pct}%</span>
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--surf-3)', borderRadius: 99, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: color,
            borderRadius: 99,
            transition: 'width 800ms cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
    </div>
  )
}

function CategoryChart({ categories }: { categories: CategoryStat[] }) {
  if (!categories || categories.length === 0) {
    return <p style={{ fontSize: 13, color: 'var(--t3)' }}>No category data yet.</p>
  }

  const sorted = [...categories].sort((a, b) => b.total - a.total).slice(0, 12)
  const maxTotal = Math.max(...sorted.map((c) => c.total), 1)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {sorted.map((cat) => {
        const pct = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0
        const barWidth = (cat.total / maxTotal) * 100
        return (
          <div key={cat.category} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 100, fontSize: 11, color: 'var(--t2)', textAlign: 'right', flexShrink: 0, textTransform: 'capitalize' }}>
              {cat.category.replace(/-/g, ' ')}
            </div>
            <div style={{ flex: 1, position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>
              {/* Background bar (total) */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  width: `${barWidth}%`,
                  height: '100%',
                  background: 'var(--surf-3)',
                  borderRadius: 4,
                }}
              />
              {/* Completed bar */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  width: `${barWidth * (pct / 100)}%`,
                  height: '100%',
                  background: 'var(--ds)',
                  borderRadius: 4,
                  transition: 'width 600ms ease',
                }}
              />
            </div>
            <div style={{ width: 40, fontSize: 11, color: 'var(--t3)', flexShrink: 0 }}>
              {cat.completed}/{cat.total}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const SECTION_COLORS: Record<string, string> = {
  algorithms: 'var(--alg)',
  'data-structures': 'var(--ds)',
  patterns: 'var(--pat)',
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/analytics')
        if (!res.ok) throw new Error('Failed to load analytics')
        const json = await res.json()
        setData(json)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {[160, 120, 200, 180].map((h, i) => (
          <div key={i} className="skeleton" style={{ height: h, borderRadius: 12 }} />
        ))}
      </div>
    )
  }

  if (error || !data) {
    return (
      <div
        style={{
          padding: 32,
          borderRadius: 12,
          background: 'rgba(232,96,96,0.08)',
          border: '1px solid rgba(232,96,96,0.2)',
          color: 'var(--hard)',
          fontSize: 14,
          textAlign: 'center',
        }}
      >
        {error || 'Failed to load analytics.'}
      </div>
    )
  }

  const { overall, bySection, byDifficulty, byCategory, recentActivity, streak } = data

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Row 1: Overall ring + streak + stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16 }}>
        {/* Overall progress */}
        <div
          style={{
            background: 'var(--surf-1)',
            border: '1px solid var(--bdr)',
            borderRadius: 'var(--radius-xl)',
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <ProgressRing pct={overall.percentage} size={140} stroke={12} color="var(--ds)" />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--t1)', lineHeight: 1 }}>
                {overall.percentage}%
              </span>
              <span style={{ fontSize: 11, color: 'var(--t3)', marginTop: 4 }}>overall</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--t1)', marginBottom: 8 }}>
              Overall Progress
            </h2>
            <div style={{ display: 'flex', gap: 20 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--easy)' }}>{overall.completed}</div>
                <div style={{ fontSize: 12, color: 'var(--t3)' }}>Completed</div>
              </div>
              <div style={{ width: 1, background: 'var(--bdr)' }} />
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--t2)' }}>{overall.total - overall.completed}</div>
                <div style={{ fontSize: 12, color: 'var(--t3)' }}>Remaining</div>
              </div>
              <div style={{ width: 1, background: 'var(--bdr)' }} />
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--t1)' }}>{overall.total}</div>
                <div style={{ fontSize: 12, color: 'var(--t3)' }}>Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* Streak card */}
        <div
          style={{
            background: 'var(--surf-1)',
            border: '1px solid var(--bdr)',
            borderRadius: 'var(--radius-xl)',
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            minWidth: 160,
          }}
        >
          <span style={{ fontSize: 36 }}>🔥</span>
          <div style={{ fontSize: 36, fontWeight: 800, color: streak > 0 ? 'var(--alg)' : 'var(--t3)', lineHeight: 1 }}>
            {streak}
          </div>
          <div style={{ fontSize: 12, color: 'var(--t3)', textAlign: 'center' }}>
            Day streak
          </div>
        </div>
      </div>

      {/* Row 2: Section progress cards */}
      <div>
        <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
          By Section
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {Object.entries(bySection).map(([key, stat]) => {
            const color = SECTION_COLORS[key] ?? 'var(--t2)'
            return (
              <div
                key={key}
                style={{
                  background: 'var(--surf-1)',
                  border: '1px solid var(--bdr)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '18px 20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span style={{ fontSize: 20 }}>{stat.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--t1)' }}>{stat.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--t3)' }}>{stat.completed}/{stat.total}</div>
                  </div>
                  <span style={{ fontSize: 16, fontWeight: 700, color }}>{stat.percentage}%</span>
                </div>
                <div style={{ height: 5, background: 'var(--surf-3)', borderRadius: 99, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${stat.percentage}%`,
                      background: color,
                      borderRadius: 99,
                      transition: 'width 600ms ease',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Row 3: Difficulty + Category */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Difficulty */}
        <div
          style={{
            background: 'var(--surf-1)',
            border: '1px solid var(--bdr)',
            borderRadius: 'var(--radius-xl)',
            padding: '20px 24px',
          }}
        >
          <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 16 }}>
            By Difficulty
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <DifficultyBar
              label="Easy"
              completed={byDifficulty.easy.completed}
              total={byDifficulty.easy.total}
              color="var(--easy)"
            />
            <DifficultyBar
              label="Medium"
              completed={byDifficulty.medium.completed}
              total={byDifficulty.medium.total}
              color="var(--med)"
            />
            <DifficultyBar
              label="Hard"
              completed={byDifficulty.hard.completed}
              total={byDifficulty.hard.total}
              color="var(--hard)"
            />
          </div>
        </div>

        {/* Category */}
        <div
          style={{
            background: 'var(--surf-1)',
            border: '1px solid var(--bdr)',
            borderRadius: 'var(--radius-xl)',
            padding: '20px 24px',
            overflow: 'hidden',
          }}
        >
          <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 16 }}>
            By Category
          </h2>
          <CategoryChart categories={byCategory} />
        </div>
      </div>

      {/* Row 4: Activity heatmap */}
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid var(--bdr)',
          borderRadius: 'var(--radius-xl)',
          padding: '20px 24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Activity (Last 90 Days)
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: 'var(--t3)' }}>
            <span>Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <div
                key={v}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  background: v === 0 ? 'var(--surf-3)' : `rgba(88,168,224,${v * 0.9})`,
                }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
        <HeatMap data={recentActivity} />
      </div>
    </div>
  )
}
