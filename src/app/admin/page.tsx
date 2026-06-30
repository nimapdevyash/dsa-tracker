'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { AdminAnalytics } from '@/types'

function StatCard({ label, value, color, icon }: { label: string; value: number; color: string; icon: string }) {
  return (
    <div
      style={{
        background: 'var(--surf-1)',
        border: '1px solid var(--bdr)',
        borderRadius: 'var(--radius-xl)',
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-lg)',
          background: `${color}15`,
          border: `1px solid ${color}30`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--t1)', lineHeight: 1 }}>
          {value.toLocaleString()}
        </div>
        <div style={{ fontSize: 12, color: 'var(--t3)', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  )
}

const QUICK_LINKS = [
  { href: '/admin/sections', label: 'Manage Sections', desc: 'Add, edit, or remove sections', icon: '◫', color: 'var(--alg)' },
  { href: '/admin/topics', label: 'Manage Topics', desc: 'Edit topics, difficulty, categories', icon: '≡', color: 'var(--ds)' },
  { href: '/admin/users', label: 'Manage Users', desc: 'View users, change roles', icon: '◉', color: 'var(--pat)' },
]

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [seeding, setSeeding] = useState(false)
  const [seedMsg, setSeedMsg] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/admin/users')
        if (!res.ok) throw new Error('Failed to load admin data')
        const data = await res.json()
        // Build summary from users list
        const userCount = data.users?.length ?? 0

        const [sectionsRes, analyticsRes] = await Promise.all([
          fetch('/api/sections'),
          fetch('/api/analytics'),
        ])

        const sectionsData = sectionsRes.ok ? await sectionsRes.json() : { sections: [] }
        const analyticsData = analyticsRes.ok ? await analyticsRes.json() : {}

        const sections = sectionsData.sections ?? []
        const totalGroups = sections.reduce(
          (acc: number, s: { groups: unknown[] }) => acc + (s.groups?.length ?? 0),
          0
        )
        const totalTopics = sections.reduce(
          (acc: number, s: { groups: Array<{ topics: unknown[] }> }) =>
            acc + s.groups.reduce((ga, g) => ga + (g.topics?.length ?? 0), 0),
          0
        )

        setStats({
          totalUsers: userCount,
          totalSections: sections.length,
          totalGroups,
          totalTopics,
          avgCompletion: analyticsData.overall?.percentage ?? 0,
          activeUsers: userCount,
          topicsCompletedAllTime: analyticsData.overall?.completed ?? 0,
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function handleSeed() {
    if (seeding) return
    const confirmed = window.confirm('Seed the database with default DSA content? Existing data is preserved.')
    if (!confirmed) return
    setSeeding(true)
    setSeedMsg('')
    try {
      const res = await fetch('/api/admin/seed', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Seed failed')
      setSeedMsg(`Success! ${data.message ?? 'Database seeded.'}`)
    } catch (err) {
      setSeedMsg(err instanceof Error ? err.message : 'Seed failed')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--t1)', marginBottom: 4 }}>Admin Overview</h1>
        <p style={{ fontSize: 14, color: 'var(--t3)' }}>Manage your DSA Journey Tracker database</p>
      </div>

      {/* Stats */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 90, borderRadius: 12 }} />
          ))}
        </div>
      ) : error ? (
        <div style={{ padding: 16, borderRadius: 8, background: 'rgba(232,96,96,0.08)', color: 'var(--hard)', fontSize: 14 }}>
          {error}
        </div>
      ) : stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
          <StatCard label="Total Users" value={stats.totalUsers} color="var(--pat)" icon="👥" />
          <StatCard label="Sections" value={stats.totalSections} color="var(--alg)" icon="📚" />
          <StatCard label="Groups" value={stats.totalGroups} color="var(--ds)" icon="📁" />
          <StatCard label="Topics" value={stats.totalTopics} color="var(--easy)" icon="📝" />
        </div>
      ) : null}

      {/* Seed card */}
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid rgba(232,152,74,0.2)',
          borderRadius: 'var(--radius-xl)',
          padding: '24px 28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(232,152,74,0.1)',
              border: '1px solid rgba(232,152,74,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              flexShrink: 0,
            }}
          >
            🌱
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--t1)', marginBottom: 6 }}>Seed Database</h2>
            <p style={{ fontSize: 13, color: 'var(--t3)', marginBottom: 14, lineHeight: 1.6 }}>
              Populate the database with a curated set of DSA topics covering Algorithms, Data Structures, and Patterns.
              Existing sections and topics will not be overwritten.
            </p>
            <button
              onClick={handleSeed}
              disabled={seeding}
              style={{
                padding: '9px 18px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(232,152,74,0.4)',
                background: seeding ? 'var(--surf-3)' : 'rgba(232,152,74,0.12)',
                color: seeding ? 'var(--t3)' : 'var(--alg)',
                fontSize: 13,
                fontWeight: 600,
                cursor: seeding ? 'wait' : 'pointer',
                transition: 'all 120ms ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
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
                'Run Seed'
              )}
            </button>
            {seedMsg && (
              <div
                style={{
                  marginTop: 10,
                  fontSize: 13,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: seedMsg.toLowerCase().includes('success')
                    ? 'rgba(74,201,142,0.1)'
                    : 'rgba(232,96,96,0.1)',
                  color: seedMsg.toLowerCase().includes('success') ? 'var(--easy)' : 'var(--hard)',
                  display: 'inline-block',
                }}
              >
                {seedMsg}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 style={{ fontSize: 13, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 14 }}>
          Quick Actions
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {QUICK_LINKS.map(({ href, label, desc, icon, color }) => (
            <Link
              key={href}
              href={href}
              style={{
                background: 'var(--surf-1)',
                border: '1px solid var(--bdr)',
                borderRadius: 'var(--radius-xl)',
                padding: '18px 20px',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                transition: 'all 150ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = color
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--bdr)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <span style={{ fontSize: 22 }}>{icon}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--t1)', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 12, color: 'var(--t3)' }}>{desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
