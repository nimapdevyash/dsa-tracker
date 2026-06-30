'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// ─── Types ────────────────────────────────────────────────────────────────

interface SearchResult {
  topic: {
    _id: string
    name: string
    difficulty: 'easy' | 'medium' | 'hard'
    tags: string[]
    dsCategories: string[]
  }
  section: {
    name: string
    key: string
    color: string
    emoji: string
  }
  group: {
    name: string
  }
}

// ─── Internal hook ────────────────────────────────────────────────────────

function useGlobalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const open = useCallback(() => {
    setIsOpen(true)
    setQuery('')
    setResults([])
    setSelectedIndex(0)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    setQuery('')
    setResults([])
    setSelectedIndex(0)
  }, [])

  // Keyboard shortcut + CustomEvent listener
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
        if (!isOpen) {
          setQuery('')
          setResults([])
          setSelectedIndex(0)
        }
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const handleCustomEvent = () => open()

    document.addEventListener('keydown', handleKeydown)
    document.addEventListener('open-global-search', handleCustomEvent)
    return () => {
      document.removeEventListener('keydown', handleKeydown)
      document.removeEventListener('open-global-search', handleCustomEvent)
    }
  }, [open, isOpen])

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (query.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.results ?? [])
        } else {
          setResults([])
        }
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  // Reset selectedIndex when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [results])

  return {
    isOpen,
    open,
    close,
    query,
    setQuery,
    results,
    loading,
    selectedIndex,
    setSelectedIndex,
  }
}

// ─── Difficulty dot ───────────────────────────────────────────────────────

function DifficultyDot({ difficulty }: { difficulty: 'easy' | 'medium' | 'hard' }) {
  const colors: Record<string, string> = {
    easy: 'var(--easy)',
    medium: 'var(--med)',
    hard: 'var(--hard)',
  }
  return (
    <span
      style={{
        display: 'inline-block',
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        flexShrink: 0,
        background: colors[difficulty] ?? 'var(--t3)',
      }}
    />
  )
}

// ─── Highlight matched text ───────────────────────────────────────────────

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query || query.length < 2) return <>{text}</>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <strong style={{ color: 'var(--ds)', fontWeight: 700 }}>
        {text.slice(idx, idx + query.length)}
      </strong>
      {text.slice(idx + query.length)}
    </>
  )
}

// ─── Section badge ────────────────────────────────────────────────────────

function SectionBadge({ section }: { section: SearchResult['section'] }) {
  const colorVars: Record<string, { text: string; bg: string; border: string }> = {
    alg: { text: 'var(--alg)', bg: 'var(--alg-dim)', border: 'rgba(232,152,74,0.3)' },
    ds:  { text: 'var(--ds)',  bg: 'var(--ds-dim)',  border: 'rgba(88,168,224,0.3)' },
    pat: { text: 'var(--pat)', bg: 'var(--pat-dim)', border: 'rgba(155,128,232,0.3)' },
  }
  const cfg = colorVars[section.color] ?? {
    text: 'var(--t2)',
    bg: 'var(--surf-3)',
    border: 'var(--bdr)',
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '3px',
        padding: '1px 6px',
        borderRadius: '99px',
        fontSize: '10px',
        fontWeight: 600,
        color: cfg.text,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        flexShrink: 0,
        whiteSpace: 'nowrap',
      }}
    >
      {section.emoji} {section.name}
    </span>
  )
}

// ─── Main GlobalSearch component ──────────────────────────────────────────

export function GlobalSearch() {
  const router = useRouter()
  const {
    isOpen,
    close,
    query,
    setQuery,
    results,
    loading,
    selectedIndex,
    setSelectedIndex,
  } = useGlobalSearch()

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  // Scroll selected item into view
  useEffect(() => {
    if (!listRef.current) return
    const item = listRef.current.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement
    if (item) item.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const navigateTo = useCallback(
    (result: SearchResult) => {
      close()
      router.push(`/section/${result.section.key}`)
    },
    [close, router],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) navigateTo(results[selectedIndex])
    } else if (e.key === 'Escape') {
      close()
    }
  }

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  if (!isOpen) return null

  const showResults = query.trim().length >= 2
  const hasResults = results.length > 0

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={close}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9998,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        }}
      />

      {/* Search card */}
      <div
        style={{
          position: 'fixed',
          top: '18%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          width: '100%',
          maxWidth: '520px',
          padding: '0 16px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            background: 'var(--surf-1)',
            border: '1px solid var(--bdr-2, var(--bdr))',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
          }}
        >
          {/* Input row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderBottom: showResults ? '1px solid var(--bdr)' : 'none',
            }}
          >
            {/* Search icon */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              style={{ color: 'var(--t3)', flexShrink: 0 }}
            >
              <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>

            <input
              ref={inputRef}
              type="text"
              placeholder="Search topics, groups, sections…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--t1)',
                fontSize: '15px',
                fontFamily: 'inherit',
                caretColor: 'var(--ds)',
                minWidth: 0,
              }}
            />

            {/* Spinner / shortcut pill */}
            {loading ? (
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  border: '2px solid var(--surf-3)',
                  borderTopColor: 'var(--ds)',
                  borderRadius: '50%',
                  animation: 'gs-spin 0.7s linear infinite',
                  flexShrink: 0,
                }}
              />
            ) : (
              <kbd
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px',
                  padding: '2px 6px',
                  background: 'var(--surf-3)',
                  border: '1px solid var(--bdr)',
                  borderRadius: '5px',
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--t3)',
                  fontFamily: 'inherit',
                  letterSpacing: '0.02em',
                  flexShrink: 0,
                  userSelect: 'none',
                  cursor: 'default',
                }}
              >
                {isMac ? '⌘K' : 'Ctrl K'}
              </kbd>
            )}
          </div>

          {/* Results / states */}
          {showResults && (
            <div
              ref={listRef}
              style={{
                maxHeight: '336px',
                overflowY: 'auto',
                padding: '6px',
              }}
            >
              {hasResults ? (
                results.map((result, i) => {
                  const isSelected = i === selectedIndex
                  return (
                    <div
                      key={result.topic._id}
                      data-index={i}
                      onClick={() => navigateTo(result)}
                      onMouseEnter={() => setSelectedIndex(i)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '9px 10px',
                        borderRadius: '8px',
                        background: isSelected ? 'var(--surf-3)' : 'transparent',
                        cursor: 'pointer',
                        transition: 'background 100ms ease',
                        userSelect: 'none',
                      }}
                    >
                      {/* Difficulty dot */}
                      <DifficultyDot difficulty={result.topic.difficulty} />

                      {/* Topic name */}
                      <span
                        style={{
                          flex: 1,
                          fontSize: '13px',
                          fontWeight: 500,
                          color: 'var(--t1)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          minWidth: 0,
                        }}
                      >
                        <HighlightMatch text={result.topic.name} query={query} />
                      </span>

                      {/* Group name */}
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--t3)',
                          flexShrink: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: '100px',
                        }}
                      >
                        {result.group.name}
                      </span>

                      {/* Section badge */}
                      <SectionBadge section={result.section} />
                    </div>
                  )
                })
              ) : (
                /* No results */
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '28px 16px',
                    color: 'var(--t3)',
                    textAlign: 'center',
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M18.5 18.5l5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M9 12h6M12 9v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--t2)', marginBottom: '3px' }}>
                      No results
                    </div>
                    <div style={{ fontSize: '12px' }}>
                      Nothing matched &ldquo;{query}&rdquo;
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Placeholder / hint when query is short */}
          {!showResults && (
            <div
              style={{
                padding: '20px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ fontSize: '11px', color: 'var(--t3)', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Quick search
              </div>
              <div style={{ fontSize: '12px', color: 'var(--t3)' }}>
                Type at least 2 characters to search topics, groups, and sections
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                {[
                  { key: '↑↓', label: 'Navigate' },
                  { key: '↵', label: 'Go to section' },
                  { key: 'Esc', label: 'Close' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <kbd style={{
                      padding: '2px 5px',
                      background: 'var(--surf-3)',
                      border: '1px solid var(--bdr)',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: 600,
                      color: 'var(--t2)',
                      fontFamily: 'inherit',
                    }}>
                      {key}
                    </kbd>
                    <span style={{ fontSize: '11px', color: 'var(--t3)' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Keyframe for spinner */}
      <style>{`@keyframes gs-spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )
}

// ─── GlobalSearchTrigger ──────────────────────────────────────────────────

export function GlobalSearchTrigger() {
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  const handleClick = () => {
    document.dispatchEvent(new CustomEvent('open-global-search'))
  }

  return (
    <button
      onClick={handleClick}
      aria-label="Open global search"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 10px',
        background: 'var(--surf-2)',
        border: '1px solid var(--bdr)',
        borderRadius: '7px',
        cursor: 'pointer',
        color: 'var(--t3)',
        fontSize: '12px',
        fontFamily: 'inherit',
        transition: 'border-color 150ms ease, background 150ms ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--bdr-3, var(--bdr))'
        e.currentTarget.style.background = 'var(--surf-3)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--bdr)'
        e.currentTarget.style.background = 'var(--surf-2)'
      }}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.3" />
        <path d="M8.5 8.5l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <span>Search</span>
      <kbd
        style={{
          padding: '1px 4px',
          background: 'var(--surf-3)',
          border: '1px solid var(--bdr)',
          borderRadius: '3px',
          fontSize: '9px',
          fontWeight: 600,
          color: 'var(--t3)',
          fontFamily: 'inherit',
          letterSpacing: '0.02em',
          userSelect: 'none',
        }}
      >
        {isMac ? '⌘K' : 'Ctrl K'}
      </kbd>
    </button>
  )
}
