'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import type { SectionWithGroups, GroupWithTopics, ITopic, ProgressMap } from '@/types'

type Difficulty = 'easy' | 'medium' | 'hard'

function getDifficultyColor(d: string): string {
  switch (d) {
    case 'easy':   return 'var(--easy)'
    case 'medium': return 'var(--med)'
    case 'hard':   return 'var(--hard)'
    default:       return 'var(--t3)'
  }
}

function getDifficultyBg(d: string): string {
  switch (d) {
    case 'easy':   return 'rgba(74,201,142,0.1)'
    case 'medium': return 'rgba(232,200,74,0.1)'
    case 'hard':   return 'rgba(232,96,96,0.1)'
    default:       return 'var(--surf-3)'
  }
}

function getSectionColor(color: string): string {
  switch (color) {
    case 'alg': return 'var(--alg)'
    case 'ds':  return 'var(--ds)'
    case 'pat': return 'var(--pat)'
    default:    return color || 'var(--t2)'
  }
}

interface TopicRowProps {
  topic: ITopic
  completed: boolean
  onToggle: (id: string, completed: boolean) => void
  saving: boolean
}

function TopicRow({ topic, completed, onToggle, saving }: TopicRowProps) {
  const diffColor = getDifficultyColor(topic.difficulty)
  const diffBg = getDifficultyBg(topic.difficulty)

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        borderRadius: 'var(--radius-md)',
        background: completed ? 'rgba(74,201,142,0.04)' : 'var(--surf-2)',
        border: `1px solid ${completed ? 'rgba(74,201,142,0.15)' : 'var(--bdr)'}`,
        transition: 'all 150ms ease',
        cursor: saving ? 'wait' : 'default',
      }}
    >
      {/* Checkbox */}
      <button
        onClick={() => !saving && onToggle(topic._id, !completed)}
        aria-label={completed ? 'Mark incomplete' : 'Mark complete'}
        style={{
          width: 20,
          height: 20,
          borderRadius: 6,
          border: `2px solid ${completed ? 'var(--easy)' : 'var(--bdr-3)'}`,
          background: completed ? 'var(--easy)' : 'transparent',
          cursor: saving ? 'wait' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'all 150ms ease',
          outline: 'none',
        }}
      >
        {completed && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M1.5 5L4 7.5L8.5 2.5" stroke="#09101c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      {/* Topic name */}
      <span
        style={{
          flex: 1,
          fontSize: 13,
          color: completed ? 'var(--t3)' : 'var(--t1)',
          textDecoration: completed ? 'line-through' : 'none',
          transition: 'all 150ms ease',
        }}
      >
        {topic.name}
      </span>

      {/* Difficulty badge */}
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          padding: '2px 8px',
          borderRadius: 99,
          background: diffBg,
          color: diffColor,
          textTransform: 'capitalize',
          flexShrink: 0,
        }}
      >
        {topic.difficulty}
      </span>

      {/* Category tags */}
      {topic.dsCategories?.slice(0, 2).map((cat) => (
        <span
          key={cat}
          style={{
            fontSize: 10,
            padding: '1px 6px',
            borderRadius: 99,
            background: 'var(--surf-3)',
            color: 'var(--t3)',
            flexShrink: 0,
          }}
        >
          {cat}
        </span>
      ))}
    </div>
  )
}

interface GroupCardProps {
  group: GroupWithTopics
  progressMap: ProgressMap
  onToggle: (id: string, completed: boolean) => void
  savingIds: Set<string>
  difficultyFilter: Difficulty | 'all'
  searchQuery: string
}

function GroupCard({ group, progressMap, onToggle, savingIds, difficultyFilter, searchQuery }: GroupCardProps) {
  const [expanded, setExpanded] = useState(true)

  const filteredTopics = group.topics.filter((t) => {
    const matchDiff = difficultyFilter === 'all' || t.difficulty === difficultyFilter
    const matchSearch = !searchQuery || t.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchDiff && matchSearch
  })

  if (filteredTopics.length === 0) return null

  const total = filteredTopics.length
  const completed = filteredTopics.filter((t) => progressMap[t._id]).length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div
      style={{
        background: 'var(--surf-1)',
        border: '1px solid var(--bdr)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
      }}
    >
      {/* Group header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 20px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          transition: 'background 150ms ease',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surf-2)' }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
      >
        <span style={{ fontSize: 20 }}>{group.emoji}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--t1)', marginBottom: 2 }}>
            {group.name}
          </div>
          {group.description && (
            <div style={{ fontSize: 12, color: 'var(--t3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {group.description}
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: pct === 100 ? 'var(--easy)' : 'var(--t1)' }}>
              {pct}%
            </div>
            <div style={{ fontSize: 11, color: 'var(--t3)' }}>{completed}/{total}</div>
          </div>
          <svg
            width="14" height="14" viewBox="0 0 14 14" fill="none"
            style={{
              color: 'var(--t3)',
              transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 200ms ease',
              flexShrink: 0,
            }}
          >
            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>

      {/* Progress bar */}
      <div style={{ height: 3, background: 'var(--surf-3)', margin: '0 20px' }}>
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: pct === 100 ? 'var(--easy)' : 'var(--ds)',
            borderRadius: 99,
            transition: 'width 400ms ease',
          }}
        />
      </div>

      {/* Topics list */}
      {expanded && (
        <div style={{ padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filteredTopics.map((topic) => (
            <TopicRow
              key={topic._id}
              topic={topic}
              completed={!!progressMap[topic._id]}
              onToggle={onToggle}
              saving={savingIds.has(topic._id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function SectionPage() {
  const params = useParams()
  const sectionKey = typeof params.key === 'string' ? params.key : ''

  const [section, setSection] = useState<SectionWithGroups | null>(null)
  const [progressMap, setProgressMap] = useState<ProgressMap>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set())
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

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

        const found = (sectionsData.sections as SectionWithGroups[]).find(
          (s) => s.key === sectionKey
        )

        if (!found) {
          setError(`Section "${sectionKey}" not found.`)
        } else {
          setSection(found)
        }

        setProgressMap(progressData.progress ?? {})
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [sectionKey])

  const handleToggle = useCallback(async (topicId: string, completed: boolean) => {
    // Optimistic update
    setProgressMap((prev) => ({ ...prev, [topicId]: completed }))
    setSavingIds((prev) => new Set([...prev, topicId]))

    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, completed }),
      })

      if (!res.ok) {
        // Revert on failure
        setProgressMap((prev) => ({ ...prev, [topicId]: !completed }))
      }
    } catch {
      setProgressMap((prev) => ({ ...prev, [topicId]: !completed }))
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev)
        next.delete(topicId)
        return next
      })
    }
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="skeleton" style={{ height: 80, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 180, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 180, borderRadius: 12 }} />
      </div>
    )
  }

  if (error || !section) {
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
        {error || 'Section not found.'}
      </div>
    )
  }

  const sectionColor = getSectionColor(section.color)
  const allTopics = section.groups.flatMap((g) => g.topics)
  const totalTopics = allTopics.length
  const completedTopics = allTopics.filter((t) => progressMap[t._id]).length
  const overallPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

  const difficulties: Array<Difficulty | 'all'> = ['all', 'easy', 'medium', 'hard']
  const diffColors: Record<string, string> = { easy: 'var(--easy)', medium: 'var(--med)', hard: 'var(--hard)', all: sectionColor }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Section header */}
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid var(--bdr)',
          borderRadius: 'var(--radius-xl)',
          padding: '24px 28px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          aria-hidden
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0,
            height: 3,
            background: `linear-gradient(90deg, ${sectionColor}, transparent)`,
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <span style={{ fontSize: 36 }}>{section.emoji}</span>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--t1)', marginBottom: 4 }}>
              {section.name}
            </h1>
            <div style={{ fontSize: 13, color: 'var(--t2)' }}>
              {section.groups.length} groups · {totalTopics} topics
            </div>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: sectionColor }}>{overallPct}%</div>
            <div style={{ fontSize: 12, color: 'var(--t3)' }}>{completedTopics}/{totalTopics}</div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 6, background: 'var(--surf-3)', borderRadius: 99, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${overallPct}%`,
              background: sectionColor,
              borderRadius: 99,
              transition: 'width 600ms ease',
            }}
          />
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Search */}
        <input
          type="text"
          placeholder="Search topics…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: 1,
            minWidth: 200,
            padding: '8px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--bdr-2)',
            background: 'var(--surf-1)',
            color: 'var(--t1)',
            fontSize: 13,
            outline: 'none',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = sectionColor }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />

        {/* Difficulty filter pills */}
        <div style={{ display: 'flex', gap: 6 }}>
          {difficulties.map((d) => {
            const active = difficultyFilter === d
            const color = diffColors[d] ?? 'var(--t2)'
            return (
              <button
                key={d}
                onClick={() => setDifficultyFilter(d)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 99,
                  border: `1px solid ${active ? color : 'var(--bdr-2)'}`,
                  background: active ? `${color}18` : 'transparent',
                  color: active ? color : 'var(--t3)',
                  fontSize: 12,
                  fontWeight: active ? 600 : 400,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all 120ms ease',
                }}
              >
                {d}
              </button>
            )
          })}
        </div>
      </div>

      {/* Groups */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {section.groups.map((group) => (
          <GroupCard
            key={group._id}
            group={group}
            progressMap={progressMap}
            onToggle={handleToggle}
            savingIds={savingIds}
            difficultyFilter={difficultyFilter}
            searchQuery={searchQuery}
          />
        ))}
      </div>

      {section.groups.length === 0 && (
        <div
          style={{
            padding: 48,
            textAlign: 'center',
            color: 'var(--t3)',
            fontSize: 14,
          }}
        >
          No groups in this section yet.
        </div>
      )}
    </div>
  )
}
