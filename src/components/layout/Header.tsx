'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

interface SectionStat {
  key: string
  label: string
  color: string
  colorVar: string
  bgVar: string
  completed: number
  total: number
}

interface HeaderUser {
  name: string
  email: string
  role: string
}

interface HeaderProps {
  user: HeaderUser
  sectionStats?: SectionStat[]
  isSynced?: boolean
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Algorithms', href: '/section/algorithms' },
  { label: 'Data Structures', href: '/section/data-structures' },
  { label: 'Patterns', href: '/section/patterns' },
]

export function Header({ user, sectionStats = [], isSynced = true }: HeaderProps) {
  const pathname = usePathname()
  const auth = useAuth()
  const [userMenuOpen, setUserMenuOpen] = React.useState(false)
  const [signing, setSigning] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const defaultStats: SectionStat[] = sectionStats.length > 0 ? sectionStats : [
    { key: 'algorithms',      label: 'Alg', color: '#e8984a', colorVar: 'var(--alg)', bgVar: 'var(--alg-dim)', completed: 0, total: 0 },
    { key: 'data-structures', label: 'DS',  color: '#58a8e0', colorVar: 'var(--ds)',  bgVar: 'var(--ds-dim)',  completed: 0, total: 0 },
    { key: 'patterns',        label: 'Pat', color: '#9b80e8', colorVar: 'var(--pat)', bgVar: 'var(--pat-dim)', completed: 0, total: 0 },
  ]

  // Close menu on outside click
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSignOut = async () => {
    setSigning(true)
    await auth.logout()
  }

  return (
    <header
      style={{
        height: '54px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        background: 'var(--surf-1)',
        borderBottom: '1px solid var(--bdr)',
        gap: '8px',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        flexShrink: 0,
      }}
    >
      {/* Nav tabs */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1, overflow: 'hidden' }}>
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '32px',
                padding: '0 12px',
                borderRadius: '7px',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--t1)' : 'var(--t3)',
                background: isActive ? 'var(--surf-3)' : 'transparent',
                border: isActive ? '1px solid var(--bdr-2)' : '1px solid transparent',
                textDecoration: 'none',
                transition: 'color 150ms ease, background 150ms ease, border-color 150ms ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'var(--t2)'
                  e.currentTarget.style.background = 'var(--surf-2)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'var(--t3)'
                  e.currentTarget.style.background = 'transparent'
                }
              }}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Section completion chips */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {defaultStats.map((stat) => (
          <div
            key={stat.key}
            title={`${stat.label}: ${stat.completed}/${stat.total} completed`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: '99px',
              background: stat.bgVar,
              border: `1px solid ${stat.color}30`,
              fontSize: '11px',
              fontWeight: 500,
              color: stat.colorVar,
              cursor: 'default',
              whiteSpace: 'nowrap',
            }}
          >
            <span>{stat.label}</span>
            <span style={{ color: stat.colorVar, opacity: 0.7 }}>
              {stat.completed}/{stat.total}
            </span>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{ width: '1px', height: '20px', background: 'var(--bdr)', flexShrink: 0 }} />

      {/* Sync indicator */}
      <div
        title={isSynced ? 'All changes synced' : 'Offline — changes saved locally'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '11px',
          color: isSynced ? 'var(--easy)' : 'var(--med)',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: isSynced ? 'var(--easy)' : 'var(--med)',
            boxShadow: isSynced
              ? '0 0 6px rgba(74, 201, 142, 0.6)'
              : '0 0 6px rgba(232, 200, 74, 0.6)',
            flexShrink: 0,
          }}
        />
        <span className="hidden sm:inline">{isSynced ? 'Synced' : 'Offline'}</span>
      </div>

      {/* User pill */}
      <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
        <button
          onClick={() => setUserMenuOpen((v) => !v)}
          aria-label="User menu"
          aria-expanded={userMenuOpen}
          aria-haspopup="true"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            padding: '4px 10px 4px 4px',
            borderRadius: '99px',
            background: userMenuOpen ? 'var(--surf-3)' : 'var(--surf-2)',
            border: '1px solid var(--bdr-2)',
            cursor: 'pointer',
            transition: 'background 150ms ease, border-color 150ms ease',
            outline: 'none',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surf-3)' }}
          onMouseLeave={(e) => {
            if (!userMenuOpen) e.currentTarget.style.background = 'var(--surf-2)'
          }}
        >
          {/* Avatar */}
          <span
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--ds), var(--pat))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              fontWeight: 700,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {getInitials(user.name || user.email)}
          </span>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--t2)',
              maxWidth: '120px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {user.name || user.email}
          </span>
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            style={{
              color: 'var(--t3)',
              transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 150ms ease',
              flexShrink: 0,
            }}
          >
            <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Dropdown */}
        {userMenuOpen && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 6px)',
              right: 0,
              minWidth: '200px',
              background: 'var(--surf-1)',
              border: '1px solid var(--bdr-2)',
              borderRadius: '10px',
              boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
              overflow: 'hidden',
              animation: 'slideUp 120ms ease',
              zIndex: 50,
            }}
          >
            {/* User info */}
            <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--bdr)' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--t1)', marginBottom: '2px' }}>
                {user.name || 'User'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--t3)' }}>{user.email}</div>
              {user.role === 'admin' && (
                <div
                  style={{
                    marginTop: '6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '1px 7px',
                    borderRadius: '99px',
                    background: 'var(--alg-dim)',
                    border: '1px solid rgba(232,152,74,0.25)',
                    fontSize: '10px',
                    fontWeight: 600,
                    color: 'var(--alg)',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                  }}
                >
                  Admin
                </div>
              )}
            </div>

            {/* Sign out */}
            <button
              onClick={handleSignOut}
              disabled={signing}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: 'transparent',
                border: 'none',
                color: signing ? 'var(--t3)' : 'var(--hard)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: signing ? 'default' : 'pointer',
                transition: 'background 150ms ease',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(232,96,96,0.08)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 2H2.5A1.5 1.5 0 001 3.5v7A1.5 1.5 0 002.5 12H5M9.5 9.5L13 7m0 0L9.5 4.5M13 7H5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {signing ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
