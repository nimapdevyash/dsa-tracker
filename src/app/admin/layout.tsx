'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'

const ADMIN_NAV = [
  { href: '/admin', label: 'Overview', icon: '⊞', exact: true },
  { href: '/admin/sections', label: 'Sections', icon: '◫' },
  { href: '/admin/topics', label: 'Topics', icon: '≡' },
  { href: '/admin/users', label: 'Users', icon: '◉' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [seeding, setSeeding] = useState(false)
  const [seedMsg, setSeedMsg] = useState('')

  useEffect(() => {
    if (loading) return
    if (!user) {
      router.push('/login')
    } else if (user.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [loading, user, router])

  async function handleSeed() {
    if (seeding) return
    const confirmed = window.confirm(
      'This will seed the database with default sections, groups, and topics. Existing data will not be overwritten. Continue?'
    )
    if (!confirmed) return

    setSeeding(true)
    setSeedMsg('')
    try {
      const res = await fetch('/api/admin/seed', { method: 'POST', credentials: 'include' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Seed failed')
      setSeedMsg(`Seeded successfully! ${data.message ?? ''}`)
    } catch (err) {
      setSeedMsg(err instanceof Error ? err.message : 'Seed failed')
    } finally {
      setSeeding(false)
    }
  }

  if (loading || !user || user.role !== 'admin') {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg)',
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            border: '3px solid var(--surf-3)',
            borderTopColor: 'var(--alg)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Admin Sidebar */}
      <aside
        style={{
          width: 220,
          minWidth: 220,
          height: '100vh',
          position: 'sticky',
          top: 0,
          background: 'var(--surf-1)',
          borderRight: '1px solid var(--bdr)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        {/* Logo */}
        <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--bdr)', flexShrink: 0 }}>
          <Link href="/admin" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 20 }}>🧠</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--t1)' }}>DSA Journey</div>
                <div style={{ fontSize: 10, color: 'var(--alg)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Admin Panel
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav style={{ padding: '12px 10px', flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--t3)', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '0 6px', marginBottom: 6 }}>
            Manage
          </div>
          {ADMIN_NAV.map(({ href, label, icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: 2,
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  color: active ? 'var(--t1)' : 'var(--t2)',
                  background: active ? 'var(--surf-3)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 120ms ease',
                  border: active ? '1px solid var(--bdr-2)' : '1px solid transparent',
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.background = 'var(--surf-2)'
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.background = 'transparent'
                }}
              >
                <span style={{ fontSize: 15, opacity: 0.8 }}>{icon}</span>
                {label}
              </Link>
            )
          })}

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--bdr)', margin: '12px 0' }} />

          {/* Seed button */}
          <div style={{ padding: '0 4px' }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--t3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
              Database
            </div>
            <button
              onClick={handleSeed}
              disabled={seeding}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(232,152,74,0.3)',
                background: seeding ? 'var(--surf-2)' : 'rgba(232,152,74,0.08)',
                color: seeding ? 'var(--t3)' : 'var(--alg)',
                fontSize: 12,
                fontWeight: 600,
                cursor: seeding ? 'wait' : 'pointer',
                transition: 'all 120ms ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => {
                if (!seeding) e.currentTarget.style.background = 'rgba(232,152,74,0.15)'
              }}
              onMouseLeave={(e) => {
                if (!seeding) e.currentTarget.style.background = 'rgba(232,152,74,0.08)'
              }}
            >
              {seeding ? (
                <>
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      border: '2px solid var(--t3)',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'spin 0.7s linear infinite',
                    }}
                  />
                  Seeding…
                </>
              ) : (
                '🌱 Seed Database'
              )}
            </button>
            {seedMsg && (
              <div
                style={{
                  marginTop: 8,
                  fontSize: 11,
                  padding: '6px 8px',
                  borderRadius: 6,
                  background: seedMsg.includes('fail') || seedMsg.includes('error')
                    ? 'rgba(232,96,96,0.1)'
                    : 'rgba(74,201,142,0.1)',
                  color: seedMsg.includes('fail') || seedMsg.includes('error')
                    ? 'var(--hard)'
                    : 'var(--easy)',
                  lineHeight: 1.4,
                }}
              >
                {seedMsg}
              </div>
            )}
          </div>
        </nav>

        {/* Back to app + sign out */}
        <div style={{ padding: '12px 10px', borderTop: '1px solid var(--bdr)', flexShrink: 0 }}>
          <Link
            href="/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 10px',
              borderRadius: 'var(--radius-md)',
              fontSize: 12,
              color: 'var(--t3)',
              textDecoration: 'none',
              marginBottom: 4,
              transition: 'color 120ms ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--t2)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--t3)' }}
          >
            ← Back to App
          </Link>
          <button
            onClick={logout}
            style={{
              width: '100%',
              padding: '7px 10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--bdr)',
              background: 'transparent',
              color: 'var(--t3)',
              fontSize: 12,
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 120ms ease',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--hard)'
              e.currentTarget.style.color = 'var(--hard)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--bdr)'
              e.currentTarget.style.color = 'var(--t3)'
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <header
          style={{
            height: 52,
            background: 'var(--surf-1)',
            borderBottom: '1px solid var(--bdr)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 28px',
            gap: 12,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 99,
              background: 'rgba(232,152,74,0.12)',
              color: 'var(--alg)',
              border: '1px solid rgba(232,152,74,0.25)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Admin
          </span>
          <span style={{ fontSize: 13, color: 'var(--t2)' }}>
            Signed in as <strong style={{ color: 'var(--t1)' }}>{user.email}</strong>
          </span>
        </header>

        <main style={{ flex: 1, padding: '28px', overflowY: 'auto' }}>
          {children}
        </main>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
