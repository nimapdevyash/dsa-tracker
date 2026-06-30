'use client'

import { ITopic } from '@/types'

interface TopicCardProps {
  topic: ITopic
  completed: boolean
  onToggle: () => void
  accentColor: string
}

const DIFFICULTY_CONFIG = {
  easy:   { label: 'Easy', color: 'var(--easy)', bg: 'rgba(74,201,142,0.1)' },
  medium: { label: 'Med',  color: 'var(--med)',  bg: 'rgba(232,200,74,0.1)' },
  hard:   { label: 'Hard', color: 'var(--hard)', bg: 'rgba(232,96,96,0.1)'  },
}

function formatCategory(cat: string): string {
  return cat
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function TopicCard({ topic, completed, onToggle, accentColor }: TopicCardProps) {
  const diff = DIFFICULTY_CONFIG[topic.difficulty] ?? DIFFICULTY_CONFIG.easy

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={completed}
      aria-label={`${completed ? 'Mark incomplete' : 'Mark complete'}: ${topic.name}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        width: '100%',
        textAlign: 'left',
        background: completed
          ? 'rgba(74,201,142,0.05)'
          : 'var(--surf-2)',
        border: `1px solid ${completed ? 'rgba(74,201,142,0.2)' : 'var(--bdr)'}`,
        borderRadius: 'var(--radius-md)',
        padding: '12px',
        cursor: 'pointer',
        transition: 'background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 120ms ease',
        boxShadow: completed ? '0 0 0 0 transparent' : 'none',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget
        el.style.background = completed ? 'rgba(74,201,142,0.09)' : 'var(--surf-3)'
        el.style.borderColor = completed ? 'rgba(74,201,142,0.35)' : accentColor + '55'
        el.style.boxShadow = `0 4px 16px rgba(0,0,0,0.25)`
        el.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget
        el.style.background = completed ? 'rgba(74,201,142,0.05)' : 'var(--surf-2)'
        el.style.borderColor = completed ? 'rgba(74,201,142,0.2)' : 'var(--bdr)'
        el.style.boxShadow = 'none'
        el.style.transform = 'translateY(0)'
      }}
    >
      {/* Top row: checkbox + name + difficulty */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        {/* Custom checkbox */}
        <span
          aria-hidden="true"
          style={{
            flexShrink: 0,
            width: '18px',
            height: '18px',
            marginTop: '1px',
            borderRadius: '5px',
            border: completed ? 'none' : `1.5px solid var(--t3)`,
            background: completed ? 'var(--easy)' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 180ms ease, border 180ms ease',
          }}
        >
          {completed && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path
                d="M1 4L3.8 7L9 1"
                stroke="#09101c"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>

        {/* Topic name */}
        <span
          style={{
            flex: 1,
            fontSize: '13px',
            fontWeight: 500,
            color: completed ? 'var(--t2)' : 'var(--t1)',
            textDecoration: completed ? 'line-through' : 'none',
            textDecorationColor: 'var(--t3)',
            lineHeight: 1.4,
            transition: 'color 180ms ease, text-decoration 180ms ease',
          }}
        >
          {topic.name}
        </span>

        {/* Difficulty badge */}
        <span
          style={{
            flexShrink: 0,
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            color: diff.color,
            background: diff.bg,
            border: `1px solid ${diff.color}33`,
            borderRadius: '4px',
            padding: '2px 6px',
            lineHeight: 1.5,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {diff.label}
        </span>
      </div>

      {/* DS category tags */}
      {topic.dsCategories.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', paddingLeft: '28px' }}>
          {topic.dsCategories.slice(0, 4).map(cat => (
            <span
              key={cat}
              style={{
                fontSize: '10px',
                fontWeight: 500,
                color: 'var(--t3)',
                background: 'var(--surf-1)',
                border: '1px solid var(--bdr)',
                borderRadius: '3px',
                padding: '1px 5px',
                letterSpacing: '0.02em',
              }}
            >
              {formatCategory(cat)}
            </span>
          ))}
          {topic.dsCategories.length > 4 && (
            <span style={{ fontSize: '10px', color: 'var(--t3)', padding: '1px 2px' }}>
              +{topic.dsCategories.length - 4}
            </span>
          )}
        </div>
      )}
    </button>
  )
}
