'use client'

import { useEffect, useState, useCallback } from 'react'
import type { ISection, SectionWithGroups } from '@/types'
import { SectionForm } from '@/components/admin/SectionForm'

// Modal wrapper
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: 'rgba(9,16,28,0.8)',
        backdropFilter: 'blur(4px)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid var(--bdr-2)',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: 560,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 24px',
            borderBottom: '1px solid var(--bdr)',
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--t1)' }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              border: '1px solid var(--bdr)',
              background: 'var(--surf-2)',
              color: 'var(--t3)',
              cursor: 'pointer',
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 120ms ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--t1)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--t3)' }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '20px 24px 24px' }}>{children}</div>
      </div>
    </div>
  )
}

// Confirm dialog
function ConfirmDialog({
  message,
  onConfirm,
  onCancel,
  loading,
}: {
  message: string
  onConfirm: () => void
  onCancel: () => void
  loading: boolean
}) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(9,16,28,0.85)',
      }}
    >
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid rgba(232,96,96,0.3)',
          borderRadius: 'var(--radius-xl)',
          padding: '28px 32px',
          maxWidth: 380,
          textAlign: 'center',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
        <p style={{ fontSize: 14, color: 'var(--t1)', marginBottom: 20, lineHeight: 1.6 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: '9px 20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--bdr-2)',
              background: 'transparent',
              color: 'var(--t2)',
              fontSize: 13,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            style={{
              padding: '9px 20px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: loading ? 'var(--surf-3)' : 'var(--hard)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

function getSectionColor(color: string): string {
  switch (color) {
    case 'alg': return 'var(--alg)'
    case 'ds':  return 'var(--ds)'
    case 'pat': return 'var(--pat)'
    default:    return color || 'var(--t2)'
  }
}

export default function AdminSectionsPage() {
  const [sections, setSections] = useState<SectionWithGroups[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingSection, setEditingSection] = useState<ISection | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<SectionWithGroups | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchSections = useCallback(async () => {
    try {
      const res = await fetch('/api/sections')
      if (!res.ok) throw new Error('Failed to load')
      const data = await res.json()
      setSections(data.sections ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sections')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSections() }, [fetchSections])

  async function handleSave(formData: Partial<ISection>) {
    if (modalMode === 'edit' && editingSection) {
      const res = await fetch(`/api/sections/${editingSection._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Update failed')
      }
    } else {
      const res = await fetch('/api/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Create failed')
      }
    }
    setModalMode(null)
    setEditingSection(null)
    await fetchSections()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/sections/${deleteTarget._id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Delete failed')
      }
      setDeleteTarget(null)
      await fetchSections()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  const headCell: React.CSSProperties = {
    padding: '10px 14px',
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--t3)',
    textAlign: 'left',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid var(--bdr)',
    background: 'var(--surf-2)',
    whiteSpace: 'nowrap',
  }

  const bodyCell: React.CSSProperties = {
    padding: '12px 14px',
    fontSize: 13,
    color: 'var(--t1)',
    borderBottom: '1px solid var(--bdr)',
    verticalAlign: 'middle',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--t1)', marginBottom: 4 }}>Sections</h1>
          <p style={{ fontSize: 13, color: 'var(--t3)' }}>Manage DSA sections (Algorithms, Data Structures, Patterns)</p>
        </div>
        <button
          onClick={() => { setEditingSection(null); setModalMode('create') }}
          style={{
            padding: '9px 18px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'var(--ds)',
            color: '#fff',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          + Add Section
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(232,96,96,0.1)', color: 'var(--hard)', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid var(--bdr)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
        }}
      >
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div
              style={{
                width: 28,
                height: 28,
                border: '3px solid var(--surf-3)',
                borderTopColor: 'var(--ds)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
                margin: '0 auto',
              }}
            />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={headCell}>Section</th>
                  <th style={headCell}>Key</th>
                  <th style={headCell}>Color</th>
                  <th style={headCell}>Order</th>
                  <th style={headCell}>Groups</th>
                  <th style={headCell}>Topics</th>
                  <th style={headCell}>Status</th>
                  <th style={{ ...headCell, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sections.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ ...bodyCell, textAlign: 'center', color: 'var(--t3)', padding: 40 }}>
                      No sections yet. Add one or seed the database.
                    </td>
                  </tr>
                ) : (
                  sections.map((section) => {
                    const totalTopics = section.groups.reduce((acc, g) => acc + g.topics.length, 0)
                    const color = getSectionColor(section.color)
                    return (
                      <tr
                        key={section._id}
                        style={{ transition: 'background 120ms ease' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--surf-2)' }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent' }}
                      >
                        <td style={bodyCell}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 18 }}>{section.emoji}</span>
                            <span style={{ fontWeight: 600 }}>{section.name}</span>
                          </div>
                        </td>
                        <td style={bodyCell}>
                          <code style={{ fontSize: 11, padding: '2px 6px', borderRadius: 4, background: 'var(--surf-3)', color: 'var(--t2)', fontFamily: 'monospace' }}>
                            {section.key}
                          </code>
                        </td>
                        <td style={bodyCell}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 12, height: 12, borderRadius: '50%', background: color, flexShrink: 0 }} />
                            <span style={{ fontSize: 11, color: 'var(--t2)', textTransform: 'uppercase' }}>{section.color}</span>
                          </div>
                        </td>
                        <td style={bodyCell}>{section.order}</td>
                        <td style={bodyCell}>{section.groups.length}</td>
                        <td style={bodyCell}>{totalTopics}</td>
                        <td style={bodyCell}>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              padding: '3px 8px',
                              borderRadius: 99,
                              background: section.isActive ? 'rgba(74,201,142,0.1)' : 'rgba(232,96,96,0.1)',
                              color: section.isActive ? 'var(--easy)' : 'var(--hard)',
                              border: `1px solid ${section.isActive ? 'rgba(74,201,142,0.2)' : 'rgba(232,96,96,0.2)'}`,
                            }}
                          >
                            {section.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ ...bodyCell, textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            <button
                              onClick={() => { setEditingSection(section as ISection); setModalMode('edit') }}
                              style={{
                                padding: '5px 12px',
                                borderRadius: 6,
                                border: '1px solid var(--bdr-2)',
                                background: 'var(--surf-2)',
                                color: 'var(--t2)',
                                fontSize: 12,
                                cursor: 'pointer',
                                transition: 'all 120ms ease',
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--t1)'; e.currentTarget.style.borderColor = 'var(--bdr-3)' }}
                              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--t2)'; e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setDeleteTarget(section)}
                              style={{
                                padding: '5px 12px',
                                borderRadius: 6,
                                border: '1px solid rgba(232,96,96,0.2)',
                                background: 'rgba(232,96,96,0.06)',
                                color: 'var(--hard)',
                                fontSize: 12,
                                cursor: 'pointer',
                                transition: 'all 120ms ease',
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(232,96,96,0.12)' }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(232,96,96,0.06)' }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalMode && (
        <Modal
          title={modalMode === 'edit' ? `Edit Section: ${editingSection?.name}` : 'Add New Section'}
          onClose={() => { setModalMode(null); setEditingSection(null) }}
        >
          <SectionForm
            section={editingSection}
            onSave={handleSave}
            onCancel={() => { setModalMode(null); setEditingSection(null) }}
          />
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmDialog
          message={`Delete section "${deleteTarget.name}"? This will also delete all ${deleteTarget.groups.length} groups and their topics.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
