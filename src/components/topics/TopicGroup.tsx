'use client'

import { GroupWithTopics, ITopic, ProgressMap } from '@/types'
import { TopicCard } from './TopicCard'

interface FilterState {
  dsCategory: string
  useCase: string
  difficulty: string
  search: string
}

interface TopicGroupProps {
  group: GroupWithTopics
  progressMap: ProgressMap
  sectionColor: string
  isOpen: boolean
  onToggle: () => void
  onTopicToggle: (topicId: string, completed: boolean) => void
  filter: FilterState
}

const ACCENT_MAP: Record<string, { color: string; dim: string; glow: string }> = {
  alg: { color: 'var(--alg)', dim: 'var(--alg-dim)', glow: 'rgba(232,152,74,0.12)' },
  ds:  { color: 'var(--ds)',  dim: 'var(--ds-dim)',  glow: 'rgba(88,168,224,0.12)'  },
  pat: { color: 'var(--pat)', dim: 'var(--pat-dim)', glow: 'rgba(155,128,232,0.12)' },
}

function applyFilter(topics: ITopic[], filter: FilterState): ITopic[] {
  return topics.filter(t => {
    if (filter.difficulty && filter.difficulty !== 'all' && t.difficulty !== filter.difficulty) return false
    if (filter.dsCategory && filter.dsCategory !== 'all' && !t.dsCategories.includes(filter.dsCategory)) return false
    if (filter.useCase && filter.useCase !== 'all' && !t.useCaseCategories.includes(filter.useCase)) return false
    if (filter.search) {
      const q = filter.search.toLowerCase()
      if (!t.name.toLowerCase().includes(q) && !t.dsCategories.some((c: string) => c.includes(q))) return false
    }
    return true
  })
}

export function TopicGroup({
  group,
  progressMap,
  sectionColor,
  isOpen,
  onToggle,
  onTopicToggle,
  filter,
}: TopicGroupProps) {
  const accent = ACCENT_MAP[sectionColor] ?? ACCENT_MAP.ds
  const visibleTopics = applyFilter(group.topics, filter)
  const total = visibleTopics.length
  const completed = visibleTopics.filter(t => progressMap[t._id]).length
  const allDone = total > 0 && completed === total
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  // Don't render if no topics pass the filter
  if (total === 0) return null

  return (
    <div
      style={{
        background: 'var(--surf-1)',
        border: `1px solid ${allDone ? 'rgba(74,201,142,0.2)' : 'var(--bdr)'}`,
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        transition: 'border-color 300ms ease, box-shadow 300ms ease',
        boxShadow: allDone
          ? '0 0 24px rgba(74,201,142,0.08), 0 0 48px rgba(74,201,142,0.04)'
          : 'none',
      }}
    >
      {/* Group header */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          width: '100%',
          padding: '14px 16px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          borderBottom: isOpen ? `1px solid var(--bdr)` : 'none',
          transition: 'background 150ms ease',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surf-2)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        {/* Emoji */}
        <span style={{ fontSize: '18px', lineHeight: 1, flexShrink: 0 }} aria-hidden="true">
          {group.emoji}
        </span>

        {/* Name */}
        <span
          style={{
            flex: 1,
            fontSize: '14px',
            fontWeight: 600,
            color: 'var(--t1)',
            letterSpacing: '-0.01em',
          }}
        >
          {group.name}
        </span>

        {/* Progress badge */}
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: allDone ? 'var(--easy)' : accent.color,
            background: allDone ? 'rgba(74,201,142,0.1)' : accent.dim,
            border: `1px solid ${allDone ? 'rgba(74,201,142,0.25)' : accent.color + '33'}`,
            borderRadius: '20px',
            padding: '2px 9px',
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0,
            transition: 'color 300ms ease, background 300ms ease, border-color 300ms ease',
          }}
        >
          {completed}/{total}
        </span>

        {/* Chevron */}
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
          style={{
            flexShrink: 0,
            color: 'var(--t3)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 220ms cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <path d="M2.5 5L7 9.5L11.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Progress bar strip (always visible under header) */}
      <div
        style={{
          height: '2px',
          background: 'var(--surf-3)',
          borderBottom: isOpen ? `1px solid var(--bdr)` : 'none',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: allDone
              ? 'linear-gradient(90deg, var(--easy), #6edba6)'
              : `linear-gradient(90deg, ${accent.color}, ${accent.color}cc)`,
            transition: 'width 500ms cubic-bezier(0.4,0,0.2,1), background 300ms ease',
            borderRadius: '0 2px 2px 0',
          }}
        />
      </div>

      {/* Topic grid */}
      {isOpen && (
        <div
          style={{
            padding: '14px 16px 16px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '8px',
          }}
        >
          {visibleTopics.map(topic => (
            <TopicCard
              key={topic._id}
              topic={topic}
              completed={!!progressMap[topic._id]}
              onToggle={() => onTopicToggle(topic._id, !progressMap[topic._id])}
              accentColor={accent.color}
            />
          ))}
        </div>
      )}
    </div>
  )
}
