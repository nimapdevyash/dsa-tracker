'use client'

import { useState, useCallback } from 'react'
import { SectionWithGroups, ProgressMap } from '@/types'
import { TopicGroup } from './TopicGroup'
import { CategoryFilter, FilterState } from './CategoryFilter'

interface SectionViewProps {
  section: SectionWithGroups
  initialProgress: ProgressMap
  userId: string
}

const ACCENT_MAP: Record<string, string> = {
  alg: 'var(--alg)',
  ds:  'var(--ds)',
  pat: 'var(--pat)',
}

const ACCENT_DIM: Record<string, string> = {
  alg: 'var(--alg-dim)',
  ds:  'var(--ds-dim)',
  pat: 'var(--pat-dim)',
}

function countSectionTotals(section: SectionWithGroups, progressMap: ProgressMap) {
  let total = 0
  let completed = 0
  section.groups.forEach(g => {
    g.topics.forEach(t => {
      total++
      if (progressMap[t._id]) completed++
    })
  })
  return { total, completed }
}

export function SectionView({ section, initialProgress, userId }: SectionViewProps) {
  const [progressMap, setProgressMap] = useState<ProgressMap>(initialProgress)
  const [filter, setFilter] = useState<FilterState>({
    dsCategory: '',
    useCase: '',
    difficulty: '',
    search: '',
  })
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => {
    // Open first group by default
    const first = section.groups[0]?._id
    return first ? new Set([first]) : new Set()
  })

  const accentColor = ACCENT_MAP[section.color] ?? 'var(--ds)'
  const accentDim   = ACCENT_DIM[section.color] ?? 'var(--ds-dim)'

  const { total, completed } = countSectionTotals(section, progressMap)
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  const toggleGroup = useCallback((groupId: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      return next
    })
  }, [])

  const handleTopicToggle = useCallback(
    async (topicId: string, newCompleted: boolean) => {
      // Optimistic update
      setProgressMap(prev => ({ ...prev, [topicId]: newCompleted }))

      try {
        const res = await fetch('/api/progress', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topicId, completed: newCompleted }),
        })
        if (!res.ok) throw new Error('Failed to update progress')
      } catch {
        // Revert on failure
        setProgressMap(prev => ({ ...prev, [topicId]: !newCompleted }))
      }
    },
    []
  )

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0',
        minHeight: 0,
      }}
    >
      {/* Section header + progress chip */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'var(--bg)',
          borderBottom: '1px solid var(--bdr)',
          paddingBottom: '0',
        }}
      >
        {/* Title row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 0 10px',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '22px', lineHeight: 1 }} aria-hidden="true">
            {section.emoji}
          </span>
          <h1
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: 'var(--t1)',
              letterSpacing: '-0.02em',
              flex: 1,
            }}
          >
            {section.name}
          </h1>

          {/* Progress chip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: accentDim,
              border: `1px solid ${accentColor}33`,
              borderRadius: '20px',
              padding: '4px 12px 4px 8px',
            }}
          >
            {/* Mini ring */}
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <circle cx="11" cy="11" r="8" fill="none" stroke="var(--surf-3)" strokeWidth="2.5" />
              <circle
                cx="11"
                cy="11"
                r="8"
                fill="none"
                stroke={accentColor}
                strokeWidth="2.5"
                strokeDasharray={`${2 * Math.PI * 8}`}
                strokeDashoffset={`${2 * Math.PI * 8 * (1 - pct / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 11 11)"
                style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.4,0,0.2,1)' }}
              />
            </svg>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: accentColor,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {completed}/{total}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--t3)', fontWeight: 500 }}>
              {pct}%
            </span>
          </div>
        </div>

        {/* Filter bar */}
        <CategoryFilter filter={filter} onChange={setFilter} section={section} />
      </div>

      {/* Groups list */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          padding: '16px 0 32px',
        }}
      >
        {section.groups.map(group => (
          <TopicGroup
            key={group._id}
            group={group}
            progressMap={progressMap}
            sectionColor={section.color}
            isOpen={openGroups.has(group._id)}
            onToggle={() => toggleGroup(group._id)}
            onTopicToggle={handleTopicToggle}
            filter={filter}
          />
        ))}

        {/* Empty state when all groups filtered out */}
        {section.groups.every(g => {
          // check if this group would have 0 visible
          const vis = g.topics.filter(t => {
            if (filter.difficulty && filter.difficulty !== 'all' && t.difficulty !== filter.difficulty) return false
            if (filter.dsCategory && filter.dsCategory !== 'all' && !t.dsCategories.includes(filter.dsCategory)) return false
            if (filter.useCase && filter.useCase !== 'all' && !t.useCaseCategories.includes(filter.useCase)) return false
            if (filter.search) {
              const q = filter.search.toLowerCase()
              if (!t.name.toLowerCase().includes(q) && !t.dsCategories.some(c => c.includes(q))) return false
            }
            return true
          })
          return vis.length === 0
        }) && (
          <div
            style={{
              textAlign: 'center',
              padding: '48px 24px',
              color: 'var(--t3)',
              fontSize: '13px',
            }}
          >
            <div style={{ fontSize: '28px', marginBottom: '10px' }} aria-hidden="true">
              &#9680;
            </div>
            No topics match the current filters.
          </div>
        )}
      </div>
    </div>
  )
}
