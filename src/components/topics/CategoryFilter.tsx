'use client'

import { SectionWithGroups } from '@/types'

export interface FilterState {
  dsCategory: string
  useCase: string
  difficulty: string
  search: string
}

interface CategoryFilterProps {
  filter: FilterState
  onChange: (filter: FilterState) => void
  section: SectionWithGroups
}

const USE_CASES = ['interview', 'competitive', 'general', 'system-design']
const DIFFICULTIES = ['easy', 'medium', 'hard']

function formatLabel(str: string): string {
  return str
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function getUniqueCategories(section: SectionWithGroups): string[] {
  const cats = new Set<string>()
  section.groups.forEach(g =>
    g.topics.forEach(t => t.dsCategories.forEach(c => cats.add(c)))
  )
  return Array.from(cats).sort()
}

const selectStyle: React.CSSProperties = {
  background: 'var(--surf-2)',
  border: '1px solid var(--bdr)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--t2)',
  fontSize: '12px',
  fontWeight: 500,
  padding: '6px 28px 6px 10px',
  cursor: 'pointer',
  appearance: 'none',
  WebkitAppearance: 'none',
  outline: 'none',
  height: '32px',
  minWidth: '0',
  fontFamily: 'inherit',
  letterSpacing: '0.01em',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%234c6580' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 8px center',
}

export function CategoryFilter({ filter, onChange, section }: CategoryFilterProps) {
  const dsCategories = getUniqueCategories(section)

  const activeCount = [
    filter.dsCategory && filter.dsCategory !== 'all',
    filter.useCase && filter.useCase !== 'all',
    filter.difficulty && filter.difficulty !== 'all',
    filter.search.trim().length > 0,
  ].filter(Boolean).length

  const clearAll = () =>
    onChange({ dsCategory: '', useCase: '', difficulty: '', search: '' })

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 0',
      }}
    >
      {/* Search */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <svg
          width="13"
          height="13"
          viewBox="0 0 13 13"
          fill="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '9px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--t3)',
            pointerEvents: 'none',
          }}
        >
          <circle cx="5.5" cy="5.5" r="4.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          placeholder="Search topics…"
          value={filter.search}
          onChange={e => onChange({ ...filter, search: e.target.value })}
          aria-label="Search topics"
          style={{
            background: 'var(--surf-2)',
            border: '1px solid var(--bdr)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--t1)',
            fontSize: '12px',
            padding: '6px 10px 6px 28px',
            height: '32px',
            width: '180px',
            outline: 'none',
            fontFamily: 'inherit',
            transition: 'border-color 150ms ease, width 200ms ease',
          }}
          onFocus={e => {
            e.currentTarget.style.borderColor = 'var(--ds)'
            e.currentTarget.style.width = '220px'
          }}
          onBlur={e => {
            e.currentTarget.style.borderColor = 'var(--bdr)'
            if (!e.currentTarget.value) e.currentTarget.style.width = '180px'
          }}
        />
      </div>

      {/* DS Category */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <label htmlFor="filter-ds" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
          DS Category
        </label>
        <select
          id="filter-ds"
          value={filter.dsCategory || 'all'}
          onChange={e => onChange({ ...filter, dsCategory: e.target.value === 'all' ? '' : e.target.value })}
          style={{
            ...selectStyle,
            borderColor: filter.dsCategory && filter.dsCategory !== 'all' ? 'var(--ds)' : 'var(--bdr)',
            color: filter.dsCategory && filter.dsCategory !== 'all' ? 'var(--ds)' : 'var(--t2)',
          }}
        >
          <option value="all">DS Category</option>
          {dsCategories.map(c => (
            <option key={c} value={c}>{formatLabel(c)}</option>
          ))}
        </select>
      </div>

      {/* Use Case */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <label htmlFor="filter-usecase" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
          Use Case
        </label>
        <select
          id="filter-usecase"
          value={filter.useCase || 'all'}
          onChange={e => onChange({ ...filter, useCase: e.target.value === 'all' ? '' : e.target.value })}
          style={{
            ...selectStyle,
            borderColor: filter.useCase && filter.useCase !== 'all' ? 'var(--ds)' : 'var(--bdr)',
            color: filter.useCase && filter.useCase !== 'all' ? 'var(--ds)' : 'var(--t2)',
          }}
        >
          <option value="all">Use Case</option>
          {USE_CASES.map(u => (
            <option key={u} value={u}>{formatLabel(u)}</option>
          ))}
        </select>
      </div>

      {/* Difficulty */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <label htmlFor="filter-difficulty" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
          Difficulty
        </label>
        <select
          id="filter-difficulty"
          value={filter.difficulty || 'all'}
          onChange={e => onChange({ ...filter, difficulty: e.target.value === 'all' ? '' : e.target.value })}
          style={{
            ...selectStyle,
            borderColor: filter.difficulty && filter.difficulty !== 'all' ? 'var(--ds)' : 'var(--bdr)',
            color: filter.difficulty && filter.difficulty !== 'all' ? 'var(--ds)' : 'var(--t2)',
          }}
        >
          <option value="all">Difficulty</option>
          {DIFFICULTIES.map(d => (
            <option key={d} value={d}>{formatLabel(d)}</option>
          ))}
        </select>
      </div>

      {/* Active filter count + clear */}
      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            background: 'rgba(88,168,224,0.08)',
            border: '1px solid rgba(88,168,224,0.2)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--ds)',
            fontSize: '11px',
            fontWeight: 600,
            padding: '5px 10px',
            height: '32px',
            cursor: 'pointer',
            letterSpacing: '0.02em',
            transition: 'background 150ms ease',
            fontFamily: 'inherit',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(88,168,224,0.14)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(88,168,224,0.08)')}
        >
          <span
            style={{
              background: 'var(--ds)',
              color: 'var(--bg)',
              borderRadius: '99px',
              width: '16px',
              height: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '9px',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {activeCount}
          </span>
          Clear filters
        </button>
      )}
    </div>
  )
}
