'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { SectionWithGroups, ProgressMap } from '@/types'
import { GlobalSearchTrigger } from '@/components/ui/GlobalSearch'

interface SidebarProps {
  sections: SectionWithGroups[]
  progressMap: ProgressMap
  currentSectionKey?: string
  /** @deprecated - kept for backward compatibility, not rendered */
  userName?: string | null
  /** @deprecated - kept for backward compatibility, not rendered */
  userEmail?: string | null
}

// Color config per section color key
const COLOR_CONFIG: Record<string, { accent: string; dim: string; border: string }> = {
  alg: { accent: 'var(--alg)', dim: 'var(--alg-dim)', border: 'rgba(232,152,74,0.3)' },
  ds:  { accent: 'var(--ds)',  dim: 'var(--ds-dim)',  border: 'rgba(88,168,224,0.3)' },
  pat: { accent: 'var(--pat)', dim: 'var(--pat-dim)', border: 'rgba(155,128,232,0.3)' },
}

function getColorConfig(color: string) {
  return COLOR_CONFIG[color] ?? {
    accent: color,
    dim: `${color}1a`,
    border: `${color}4d`,
  }
}

function countSectionProgress(section: SectionWithGroups, progressMap: ProgressMap) {
  let total = 0
  let completed = 0
  for (const group of section.groups) {
    for (const topic of group.topics) {
      total++
      if (progressMap[topic._id]) completed++
    }
  }
  return { total, completed }
}

function countGroupProgress(group: SectionWithGroups['groups'][0], progressMap: ProgressMap) {
  let total = 0
  let completed = 0
  for (const topic of group.topics) {
    total++
    if (progressMap[topic._id]) completed++
  }
  return { total, completed }
}

export function Sidebar({ sections, progressMap, currentSectionKey }: SidebarProps) {
  const pathname = usePathname()
  const [search, setSearch] = React.useState('')
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(new Set())
  const [expandedGroups, setExpandedGroups] = React.useState<Set<string>>(new Set())

  const query = search.trim().toLowerCase()

  // Auto-expand sections/groups that match search
  React.useEffect(() => {
    if (!query) return
    const newSections = new Set<string>()
    const newGroups   = new Set<string>()
    for (const section of sections) {
      for (const group of section.groups) {
        for (const topic of group.topics) {
          if (topic.name.toLowerCase().includes(query)) {
            newSections.add(section._id)
            newGroups.add(group._id)
          }
        }
        if (group.name.toLowerCase().includes(query)) {
          newSections.add(section._id)
        }
      }
      if (section.name.toLowerCase().includes(query)) {
        newSections.add(section._id)
      }
    }
    setExpandedSections(newSections)
    setExpandedGroups(newGroups)
  }, [query, sections])

  // Auto-expand the current section on mount
  React.useEffect(() => {
    if (currentSectionKey) {
      const s = sections.find((sec) => sec.key === currentSectionKey)
      if (s) setExpandedSections((prev) => new Set([...prev, s._id]))
    }
  }, [currentSectionKey, sections])

  const toggleSection = (id: string) =>
    setExpandedSections((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const toggleGroup = (id: string) =>
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  // Overall progress
  const overall = React.useMemo(() => {
    let total = 0
    let completed = 0
    for (const section of sections) {
      const p = countSectionProgress(section, progressMap)
      total += p.total
      completed += p.completed
    }
    return { total, completed, pct: total > 0 ? Math.round((completed / total) * 100) : 0 }
  }, [sections, progressMap])

  const filterTopics = (topics: SectionWithGroups['groups'][0]['topics']) =>
    query ? topics.filter((t) => t.name.toLowerCase().includes(query)) : topics

  const groupVisible = (group: SectionWithGroups['groups'][0]) => {
    if (!query) return true
    if (group.name.toLowerCase().includes(query)) return true
    return group.topics.some((t) => t.name.toLowerCase().includes(query))
  }

  const sectionVisible = (section: SectionWithGroups) => {
    if (!query) return true
    if (section.name.toLowerCase().includes(query)) return true
    return section.groups.some((g) => groupVisible(g))
  }

  return (
    <aside
      style={{
        width: '260px',
        minWidth: '260px',
        height: '100%',
        background: 'var(--surf-1)',
        borderRight: '1px solid var(--bdr)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '16px 16px 12px',
          borderBottom: '1px solid var(--bdr)',
          flexShrink: 0,
        }}
      >
        <Link
          href="/dashboard"
          style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none' }}
        >
          <span style={{ fontSize: '20px', lineHeight: 1 }}>🧠</span>
          <div>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--t1)',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              DSA Journey
            </div>
            <div
              style={{
                fontSize: '10px',
                color: 'var(--t3)',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                fontWeight: 500,
              }}
            >
              Tracker
            </div>
          </div>
        </Link>
      </div>

      {/* Global Search trigger */}
      <div style={{ padding: '8px 12px 0', flexShrink: 0, display: 'flex' }}>
        <GlobalSearchTrigger />
      </div>

      {/* Sidebar topic filter */}
      <div style={{ padding: '8px 12px', flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <svg
            width="13"
            height="13"
            viewBox="0 0 13 13"
            fill="none"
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
            <path d="M9 9l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search topics…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              height: '32px',
              padding: '0 28px 0 30px',
              background: 'var(--surf-2)',
              border: '1px solid var(--bdr)',
              borderRadius: '7px',
              color: 'var(--t1)',
              fontSize: '12px',
              fontFamily: 'inherit',
              outline: 'none',
              caretColor: 'var(--ds)',
              transition: 'border-color 150ms ease',
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-3)' }}
            onBlur={(e)  => { e.currentTarget.style.borderColor = 'var(--bdr)'   }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: '7px',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '16px',
                height: '16px',
                border: 'none',
                background: 'var(--surf-4)',
                borderRadius: '50%',
                cursor: 'pointer',
                color: 'var(--t3)',
                padding: 0,
              }}
            >
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                <path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Section navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '4px 8px' }}>
        {sections.filter(sectionVisible).map((section) => {
          const cfg = getColorConfig(section.color)
          const { total, completed } = countSectionProgress(section, progressMap)
          const isExpanded = expandedSections.has(section._id)
          const isActive = pathname.includes(`/section/${section.key}`)
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0

          return (
            <div key={section._id} style={{ marginBottom: '4px' }}>
              {/* Section header */}
              <button
                onClick={() => toggleSection(section._id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '7px 8px',
                  borderRadius: '8px',
                  border: isActive ? `1px solid ${cfg.border}` : '1px solid transparent',
                  background: isActive ? cfg.dim : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 150ms ease, border-color 150ms ease',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'var(--surf-2)'
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'transparent'
                }}
              >
                <span style={{ fontSize: '15px', lineHeight: 1, flexShrink: 0 }}>{section.emoji}</span>

                <Link
                  href={`/section/${section.key}`}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    flex: 1,
                    fontSize: '12px',
                    fontWeight: 600,
                    color: isActive ? cfg.accent : 'var(--t2)',
                    textDecoration: 'none',
                    textAlign: 'left',
                    letterSpacing: '0.01em',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {section.name}
                </Link>

                {/* Progress badge */}
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: cfg.accent,
                    background: cfg.dim,
                    border: `1px solid ${cfg.border}`,
                    borderRadius: '99px',
                    padding: '1px 6px',
                    flexShrink: 0,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {completed}/{total}
                </span>

                {/* Chevron */}
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  style={{
                    color: 'var(--t3)',
                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    transition: 'transform 180ms ease',
                    flexShrink: 0,
                  }}
                >
                  <path
                    d="M3.5 2l3 3-3 3"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {/* Section mini progress bar */}
              <div
                style={{
                  height: '2px',
                  background: 'var(--surf-3)',
                  borderRadius: '99px',
                  margin: '2px 8px 4px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: cfg.accent,
                    borderRadius: '99px',
                    transition: 'width 400ms ease',
                    opacity: 0.7,
                  }}
                />
              </div>

              {/* Groups (expanded) */}
              {isExpanded && (
                <div style={{ paddingLeft: '8px', marginBottom: '4px' }}>
                  {section.groups.filter(groupVisible).map((group) => {
                    const gIsExpanded = expandedGroups.has(group._id)
                    const gProg = countGroupProgress(group, progressMap)
                    const visibleTopics = filterTopics(group.topics)

                    return (
                      <div key={group._id} style={{ marginBottom: '1px' }}>
                        {/* Group header */}
                        <button
                          onClick={() => toggleGroup(group._id)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 8px',
                            borderRadius: '6px',
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            transition: 'background 150ms ease',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surf-2)' }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                        >
                          <span style={{ fontSize: '12px', lineHeight: 1, flexShrink: 0 }}>{group.emoji}</span>
                          <span
                            style={{
                              flex: 1,
                              fontSize: '11px',
                              fontWeight: 500,
                              color: 'var(--t2)',
                              textAlign: 'left',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {group.name}
                          </span>
                          <span
                            style={{
                              fontSize: '9px',
                              color: 'var(--t3)',
                              fontVariantNumeric: 'tabular-nums',
                              flexShrink: 0,
                            }}
                          >
                            {gProg.completed}/{gProg.total}
                          </span>
                          <svg
                            width="8"
                            height="8"
                            viewBox="0 0 10 10"
                            fill="none"
                            style={{
                              color: 'var(--t3)',
                              transform: gIsExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                              transition: 'transform 180ms ease',
                              flexShrink: 0,
                            }}
                          >
                            <path
                              d="M3.5 2l3 3-3 3"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>

                        {/* Topics */}
                        {gIsExpanded && (
                          <div style={{ paddingLeft: '14px', marginBottom: '2px' }}>
                            {visibleTopics.map((topic) => {
                              const isDone = !!progressMap[topic._id]
                              const topicHref = `/section/${section.key}#topic-${topic._id}`

                              return (
                                <Link
                                  key={topic._id}
                                  href={topicHref}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    padding: '4px 8px',
                                    borderRadius: '5px',
                                    textDecoration: 'none',
                                    transition: 'background 120ms ease',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'var(--surf-2)'
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'transparent'
                                  }}
                                >
                                  {/* Dot indicator */}
                                  <span
                                    style={{
                                      width: '6px',
                                      height: '6px',
                                      borderRadius: '50%',
                                      flexShrink: 0,
                                      background: isDone ? 'var(--easy)' : 'transparent',
                                      border: isDone
                                        ? 'none'
                                        : '1.5px solid var(--surf-4)',
                                      boxShadow: isDone
                                        ? '0 0 5px rgba(74,201,142,0.5)'
                                        : 'none',
                                      transition:
                                        'background 200ms ease, box-shadow 200ms ease',
                                    }}
                                  />
                                  <span
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: 400,
                                      color: isDone ? 'var(--t3)' : 'var(--t2)',
                                      textDecoration: isDone ? 'line-through' : 'none',
                                      textDecorationColor: 'var(--t3)',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                      transition: 'color 150ms ease',
                                    }}
                                  >
                                    {topic.name}
                                  </span>
                                </Link>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}

        {/* Empty search state */}
        {query && sections.filter(sectionVisible).length === 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              padding: '32px 16px',
              color: 'var(--t3)',
              textAlign: 'center',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1.5" />
              <path d="M21 21l7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 500,
                  color: 'var(--t2)',
                  marginBottom: '3px',
                }}
              >
                No results
              </div>
              <div style={{ fontSize: '11px' }}>Nothing matched &ldquo;{query}&rdquo;</div>
            </div>
          </div>
        )}
      </nav>

      {/* Overall progress footer */}
      <div
        style={{
          padding: '12px 14px',
          borderTop: '1px solid var(--bdr)',
          flexShrink: 0,
          background: 'var(--surf-1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '7px',
          }}
        >
          <span
            style={{
              fontSize: '10px',
              fontWeight: 600,
              color: 'var(--t3)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            Overall Progress
          </span>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--ds)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {overall.pct}%
          </span>
        </div>

        <div
          style={{
            height: '5px',
            background: 'var(--surf-3)',
            borderRadius: '99px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${overall.pct}%`,
              background: 'linear-gradient(90deg, var(--ds), var(--pat))',
              borderRadius: '99px',
              transition: 'width 500ms cubic-bezier(0.4,0,0.2,1)',
              boxShadow: '0 0 8px rgba(88,168,224,0.4)',
            }}
          />
        </div>

        <div
          style={{
            marginTop: '5px',
            fontSize: '10px',
            color: 'var(--t3)',
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {overall.completed} / {overall.total} topics
        </div>
      </div>
    </aside>
  )
}

// Also export as default for backward compatibility
export default Sidebar
