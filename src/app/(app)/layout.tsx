'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { GlobalSearch } from '@/components/ui/GlobalSearch'
import type { SectionWithGroups, ProgressMap } from '@/types'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  const [sections, setSections] = useState<SectionWithGroups[]>([])
  const [progressMap, setProgressMap] = useState<ProgressMap>({})

  // Redirect if not authenticated once loading is complete
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [loading, user, router])

  // Fetch sections + progress once user is confirmed
  useEffect(() => {
    if (loading || !user) return

    const load = async () => {
      try {
        const [sectionsRes, progressRes] = await Promise.all([
          fetch('/api/sections', { credentials: 'include' }),
          fetch('/api/progress', { credentials: 'include' }),
        ])

        if (sectionsRes.ok) {
          const data = await sectionsRes.json()
          setSections(data.sections ?? [])
        }

        if (progressRes.ok) {
          const data = await progressRes.json()
          setProgressMap(data.progress ?? {})
        }
      } catch {
        // Silently continue — UI degrades gracefully
      }
    }

    load()
  }, [loading, user])

  if (loading || !user) {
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
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <span style={{ fontSize: 36 }}>🧠</span>
          <div
            style={{
              width: 32,
              height: 32,
              border: '3px solid var(--surf-3)',
              borderTopColor: 'var(--ds)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  const sectionStats = sections.map((s) => {
    let total = 0
    let completed = 0
    for (const g of s.groups) {
      for (const t of g.topics) {
        total++
        if (progressMap[t._id.toString()]) completed++
      }
    }
    const colorMap: Record<string, string> = {
      alg: '#e8984a',
      ds: '#58a8e0',
      pat: '#9b80e8',
    }
    const colorVarMap: Record<string, string> = {
      alg: 'var(--alg)',
      ds: 'var(--ds)',
      pat: 'var(--pat)',
    }
    const bgVarMap: Record<string, string> = {
      alg: 'var(--alg-dim)',
      ds: 'var(--ds-dim)',
      pat: 'var(--pat-dim)',
    }
    const labelMap: Record<string, string> = {
      algorithms: 'Alg',
      'data-structures': 'DS',
      patterns: 'Pat',
    }
    return {
      key: s.key,
      label: labelMap[s.key] ?? s.name.slice(0, 3),
      color: colorMap[s.color] ?? '#7e9ab8',
      colorVar: colorVarMap[s.color] ?? 'var(--t2)',
      bgVar: bgVarMap[s.color] ?? 'var(--surf-2)',
      completed,
      total,
    }
  })

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Global search overlay — available on all app pages */}
      <GlobalSearch />
      <Sidebar sections={sections} progressMap={progressMap} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header
          user={{
            name: user.name,
            email: user.email,
            role: user.role,
          }}
          sectionStats={sectionStats}
          isSynced={true}
        />
        <main
          style={{
            flex: 1,
            padding: '28px',
            overflowY: 'auto',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
