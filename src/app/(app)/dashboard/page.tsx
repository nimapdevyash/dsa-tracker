'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { SectionWithGroups, ProgressMap } from '@/types'

function getSectionColor(color: string): { main: string; dim: string } {
  switch (color) {
    case 'alg': return { main: 'var(--alg)', dim: 'rgba(232,152,74,0.12)' }
    case 'ds':  return { main: 'var(--ds)',  dim: 'rgba(88,168,224,0.12)' }
    case 'pat': return { main: 'var(--pat)', dim: 'rgba(155,128,232,0.12)' }
    default:    return { main: 'var(--t2)',  dim: 'var(--surf-2)' }
  }
}

interface SectionProgress {
  section: SectionWithGroups
  total: number
  completed: number
  pct: number
}

function buildSectionProgress(sections: SectionWithGroups[], progressMap: ProgressMap): SectionProgress[] {
  return sections.map((section) => {
    let total = 0
    let completed = 0
    for (const group of section.groups) {
      for (const topic of group.topics) {
        total++
        if (progressMap[topic._id.toString()]) completed++
      }
    }
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0
    return { section, total, completed, pct }
  })
}

function ProgressRing({ pct, size = 96, stroke = 8, color = 'var(--ds)' }: { pct: number; size?: number; stroke?: number; color?: string }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surf-3)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 600ms ease' }}
      />
    </svg>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [sections, setSections] = useState<SectionWithGroups[]>([])
  const [progressMap, setProgressMap] = useState<ProgressMap>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [sectionsRes, progressRes] = await Promise.all([
          fetch('/api/sections'),
          fetch('/api/progress'),
        ])

        if (!sectionsRes.ok) throw new Error('Failed to load sections')
        if (!progressRes.ok) throw new Error('Failed to load progress')

        const sectionsData = await sectionsRes.json()
        const progressData = await progressRes.json()

        setSections(sectionsData.sections ?? [])
        setProgressMap(progressData.progress ?? {})
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const sectionProgress = buildSectionProgress(sections, progressMap)
  const totalTopics = sectionProgress.reduce((s, sp) => s + sp.total, 0)
  const totalCompleted = sectionProgress.reduce((s, sp) => s + sp.completed, 0)
  const overallPct = totalTopics > 0 ? Math.round((totalCompleted / totalTopics) * 100) : 0

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Skeleton */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div className="skeleton" style={{ width: 120, height: 120, borderRadius: '50%' }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="skeleton" style={{ height: 28, width: '60%', borderRadius: 6 }} />
            <div className="skeleton" style={{ height: 16, width: '40%', borderRadius: 6 }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 160, borderRadius: 12 }} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        style={{
          padding: 24,
          borderRadius: 12,
          background: 'rgba(232,96,96,0.08)',
          border: '1px solid rgba(232,96,96,0.2)',
          color: 'var(--hard)',
          fontSize: 14,
        }}
      >
        {error}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Hero */}
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid var(--bdr)',
          borderRadius: 'var(--radius-xl)',
          padding: '32px 36px',
          display: 'flex',
          alignItems: 'center',
          gap: 36,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: -60,
            right: -60,
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(88,168,224,0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Progress ring */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <ProgressRing pct={overallPct} size={120} stroke={10} color="var(--ds)" />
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
            <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--t1)', lineHeight: 1 }}>
              {overallPct}%
            </span>
            <span style={{ fontSize: 10, color: 'var(--t3)', marginTop: 2 }}>done</span>
          </div>
        </div>

        {/* Text */}
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--t1)', marginBottom: 6, letterSpacing: '-0.02em' }}>
            DSA Journey Tracker
          </h1>
          <p style={{ fontSize: 14, color: 'var(--t2)', marginBottom: 16, lineHeight: 1.6 }}>
            Track your progress across algorithms, data structures, and coding patterns.
          </p>
          <div style={{ display: 'flex', gap: 24 }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--t1)' }}>{totalCompleted}</div>
              <div style={{ fontSize: 12, color: 'var(--t3)' }}>Completed</div>
            </div>
            <div style={{ width: 1, background: 'var(--bdr)' }} />
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--t1)' }}>{totalTopics - totalCompleted}</div>
              <div style={{ fontSize: 12, color: 'var(--t3)' }}>Remaining</div>
            </div>
            <div style={{ width: 1, background: 'var(--bdr)' }} />
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--t1)' }}>{totalTopics}</div>
              <div style={{ fontSize: 12, color: 'var(--t3)' }}>Total Topics</div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Cards */}
      <div>
        <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--t2)', marginBottom: 14, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Sections
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {sectionProgress.map(({ section, total, completed, pct }) => {
            const { main: color, dim } = getSectionColor(section.color)
            const groupCount = section.groups.length

            return (
              <button
                key={section._id}
                onClick={() => router.push(`/section/${section.key}`)}
                style={{
                  textAlign: 'left',
                  background: 'var(--surf-1)',
                  border: '1px solid var(--bdr)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '24px',
                  cursor: 'pointer',
                  transition: 'all 180ms ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = color
                  e.currentTarget.style.boxShadow = `0 4px 24px rgba(0,0,0,0.3), 0 0 0 1px ${color}20`
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--bdr)'
                  e.currentTarget.style.boxShadow = 'none'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                {/* Glow accent */}
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: `linear-gradient(90deg, ${color}, transparent)`,
                    opacity: pct > 0 ? 1 : 0.3,
                  }}
                />

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 28 }}>{section.emoji}</span>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--t1)' }}>{section.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--t3)' }}>
                        {groupCount} group{groupCount !== 1 ? 's' : ''} · {total} topics
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 700, color }}>{pct}%</span>
                </div>

                {/* Progress bar */}
                <div style={{ height: 6, background: 'var(--surf-3)', borderRadius: 99, overflow: 'hidden', marginBottom: 12 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                      borderRadius: 99,
                      transition: 'width 600ms ease',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--t3)' }}>
                  <span>{completed} completed</span>
                  <span>{total - completed} remaining</span>
                </div>

                {/* Category pills */}
                {section.groups.length > 0 && (
                  <div style={{ marginTop: 14, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {section.groups.slice(0, 3).map((g) => (
                      <span
                        key={g._id}
                        style={{
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 99,
                          background: dim,
                          color,
                          border: `1px solid ${color}25`,
                        }}
                      >
                        {g.emoji} {g.name}
                      </span>
                    ))}
                    {section.groups.length > 3 && (
                      <span
                        style={{
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 99,
                          background: 'var(--surf-3)',
                          color: 'var(--t3)',
                        }}
                      >
                        +{section.groups.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Quick Summary */}
      {totalCompleted > 0 && (
        <div
          style={{
            background: 'var(--surf-1)',
            border: '1px solid var(--bdr)',
            borderRadius: 'var(--radius-xl)',
            padding: '20px 24px',
          }}
        >
          <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--t2)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Difficulty Breakdown
          </h2>
          <div style={{ display: 'flex', gap: 24 }}>
            {(['easy', 'medium', 'hard'] as const).map((diff) => {
              const colorVar = diff === 'easy' ? 'var(--easy)' : diff === 'medium' ? 'var(--med)' : 'var(--hard)'
              let total = 0
              let done = 0
              for (const sp of sectionProgress) {
                for (const g of sp.section.groups) {
                  for (const t of g.topics) {
                    if (t.difficulty === diff) {
                      total++
                      if (progressMap[t._id.toString()]) done++
                    }
                  }
                }
              }
              const pct = total > 0 ? Math.round((done / total) * 100) : 0
              return (
                <div key={diff} style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: colorVar, fontWeight: 600, textTransform: 'capitalize' }}>{diff}</span>
                    <span style={{ fontSize: 12, color: 'var(--t3)' }}>{done}/{total}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--surf-3)', borderRadius: 99, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: colorVar,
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
      )}
    </div>
  )
}
