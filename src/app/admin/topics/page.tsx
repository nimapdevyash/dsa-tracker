'use client'

import { useEffect, useState, useCallback } from 'react'
import type { ITopic, ISection, IGroup, SectionWithGroups } from '@/types'
import { TopicForm } from '@/components/admin/TopicForm'

type Difficulty = 'easy' | 'medium' | 'hard'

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
          maxWidth: 580,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid var(--bdr)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--t1)' }}>{title}</h2>
          <button
            onClick={onClose}
            style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid var(--bdr)', background: 'var(--surf-2)', color: 'var(--t3)', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '20px 24px 24px' }}>{children}</div>
      </div>
    </div>
  )
}

function ConfirmDialog({ message, onConfirm, onCancel, loading }: { message: string; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(9,16,28,0.85)' }}>
      <div style={{ background: 'var(--surf-1)', border: '1px solid rgba(232,96,96,0.3)', borderRadius: 'var(--radius-xl)', padding: '28px 32px', maxWidth: 380, textAlign: 'center', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
        <p style={{ fontSize: 14, color: 'var(--t1)', marginBottom: 20, lineHeight: 1.6 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={onCancel} disabled={loading} style={{ padding: '9px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--bdr-2)', background: 'transparent', color: 'var(--t2)', fontSize: 13, cursor: 'pointer' }}>Cancel</button>
          <button onClick={onConfirm} disabled={loading} style={{ padding: '9px 20px', borderRadius: 'var(--radius-md)', border: 'none', background: loading ? 'var(--surf-3)' : 'var(--hard)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: loading ? 'wait' : 'pointer' }}>
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

function getDifficultyColor(d: string): string {
  return d === 'easy' ? 'var(--easy)' : d === 'medium' ? 'var(--med)' : 'var(--hard)'
}
function getDifficultyBg(d: string): string {
  return d === 'easy' ? 'rgba(74,201,142,0.1)' : d === 'medium' ? 'rgba(232,200,74,0.1)' : 'rgba(232,96,96,0.1)'
}

interface TopicRow {
  topic: ITopic
  sectionName: string
  sectionEmoji: string
  groupName: string
  groupEmoji: string
}

export default function AdminTopicsPage() {
  const [sections, setSections] = useState<SectionWithGroups[]>([])
  const [topicRows, setTopicRows] = useState<TopicRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [sectionFilter, setSectionFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all')

  // Modal state
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingTopic, setEditingTopic] = useState<ITopic | null>(null)
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [selectedSectionId, setSelectedSectionId] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<ITopic | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/sections')
      if (!res.ok) throw new Error('Failed to load')
      const data = await res.json()
      const secs: SectionWithGroups[] = data.sections ?? []
      setSections(secs)

      const rows: TopicRow[] = []
      for (const sec of secs) {
        for (const grp of sec.groups) {
          for (const topic of grp.topics) {
            rows.push({
              topic,
              sectionName: sec.name,
              sectionEmoji: sec.emoji,
              groupName: grp.name,
              groupEmoji: grp.emoji,
            })
          }
        }
      }
      setTopicRows(rows)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleSave() {
    setModalMode(null)
    setEditingTopic(null)
    setSelectedGroupId('')
    setSelectedSectionId('')
    await fetchData()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/topics/${deleteTarget._id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Delete failed')
      }
      setDeleteTarget(null)
      await fetchData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  // Filtered rows
  const filteredRows = topicRows.filter((row) => {
    if (sectionFilter !== 'all' && row.topic.sectionId !== sectionFilter) return false
    if (difficultyFilter !== 'all' && row.topic.difficulty !== difficultyFilter) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!row.topic.name.toLowerCase().includes(q) && !row.groupName.toLowerCase().includes(q)) return false
    }
    return true
  })

  // All groups for "add topic" selector
  const allGroups: Array<{ group: IGroup; section: ISection }> = []
  for (const sec of sections) {
    for (const grp of sec.groups) {
      allGroups.push({ group: grp as IGroup, section: sec as ISection })
    }
  }

  // Find group for creating topic
  const createGroup = allGroups.find((g) => g.group._id === selectedGroupId)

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
    padding: '11px 14px',
    fontSize: 13,
    color: 'var(--t1)',
    borderBottom: '1px solid var(--bdr)',
    verticalAlign: 'middle',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--t1)', marginBottom: 4 }}>Topics</h1>
          <p style={{ fontSize: 13, color: 'var(--t3)' }}>
            {topicRows.length} total topics across {sections.length} sections
          </p>
        </div>
        <button
          onClick={() => setModalMode('create')}
          style={{
            padding: '9px 18px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'var(--ds)',
            color: '#fff',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          + Add Topic
        </button>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(232,96,96,0.1)', color: 'var(--hard)', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search topics or groups…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: '1 1 200px',
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--bdr-2)',
            background: 'var(--surf-1)',
            color: 'var(--t1)',
            fontSize: 13,
            outline: 'none',
            fontFamily: 'inherit',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />

        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--bdr-2)',
            background: 'var(--surf-1)',
            color: 'var(--t1)',
            fontSize: 13,
            outline: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <option value="all">All Sections</option>
          {sections.map((s) => (
            <option key={s._id} value={s._id}>{s.emoji} {s.name}</option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--bdr-2)',
            background: 'var(--surf-1)',
            color: 'var(--t1)',
            fontSize: 13,
            outline: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <option value="all">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {/* Results count */}
      <div style={{ fontSize: 12, color: 'var(--t3)' }}>
        Showing {filteredRows.length} of {topicRows.length} topics
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surf-1)', border: '1px solid var(--bdr)', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div style={{ width: 28, height: 28, border: '3px solid var(--surf-3)', borderTopColor: 'var(--ds)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto' }} />
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={headCell}>Topic</th>
                  <th style={headCell}>Section</th>
                  <th style={headCell}>Group</th>
                  <th style={headCell}>Difficulty</th>
                  <th style={headCell}>Categories</th>
                  <th style={{ ...headCell, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ ...bodyCell, textAlign: 'center', color: 'var(--t3)', padding: 40 }}>
                      No topics match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map(({ topic, sectionName, sectionEmoji, groupName, groupEmoji }) => (
                    <tr
                      key={topic._id}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--surf-2)' }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent' }}
                    >
                      <td style={{ ...bodyCell, fontWeight: 500 }}>{topic.name}</td>
                      <td style={bodyCell}>
                        <span style={{ fontSize: 12, color: 'var(--t3)' }}>{sectionEmoji} {sectionName}</span>
                      </td>
                      <td style={bodyCell}>
                        <span style={{ fontSize: 12, color: 'var(--t2)' }}>{groupEmoji} {groupName}</span>
                      </td>
                      <td style={bodyCell}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: 99,
                            background: getDifficultyBg(topic.difficulty),
                            color: getDifficultyColor(topic.difficulty),
                            textTransform: 'capitalize',
                          }}
                        >
                          {topic.difficulty}
                        </span>
                      </td>
                      <td style={bodyCell}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {topic.dsCategories?.slice(0, 2).map((c) => (
                            <span key={c} style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: 'var(--surf-3)', color: 'var(--t3)', textTransform: 'capitalize' }}>
                              {c.replace(/-/g, ' ')}
                            </span>
                          ))}
                          {(topic.dsCategories?.length ?? 0) > 2 && (
                            <span style={{ fontSize: 10, color: 'var(--t3)' }}>+{topic.dsCategories.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td style={{ ...bodyCell, textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => { setEditingTopic(topic); setSelectedGroupId(topic.groupId); setSelectedSectionId(topic.sectionId); setModalMode('edit') }}
                            style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--bdr-2)', background: 'var(--surf-2)', color: 'var(--t2)', fontSize: 12, cursor: 'pointer', transition: 'all 120ms ease' }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--t1)' }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--t2)' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteTarget(topic)}
                            style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid rgba(232,96,96,0.2)', background: 'rgba(232,96,96,0.06)', color: 'var(--hard)', fontSize: 12, cursor: 'pointer', transition: 'all 120ms ease' }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(232,96,96,0.12)' }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(232,96,96,0.06)' }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {modalMode === 'edit' && editingTopic && (
        <Modal
          title={`Edit Topic: ${editingTopic.name}`}
          onClose={() => { setModalMode(null); setEditingTopic(null) }}
        >
          <TopicForm
            topic={editingTopic}
            groupId={editingTopic.groupId}
            sectionId={editingTopic.sectionId}
            onSave={handleSave}
            onCancel={() => { setModalMode(null); setEditingTopic(null) }}
          />
        </Modal>
      )}

      {/* Create Modal: first select section+group */}
      {modalMode === 'create' && (
        <Modal title="Add New Topic" onClose={() => { setModalMode(null); setSelectedGroupId('') }}>
          {!selectedGroupId ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p style={{ fontSize: 13, color: 'var(--t3)' }}>
                First select the section and group this topic belongs to:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {allGroups.map(({ group, section }) => (
                  <button
                    key={group._id}
                    onClick={() => { setSelectedGroupId(group._id); setSelectedSectionId(section._id) }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--bdr)',
                      background: 'var(--surf-2)',
                      color: 'var(--t1)',
                      fontSize: 13,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 120ms ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--ds)'; e.currentTarget.style.background = 'var(--surf-3)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--bdr)'; e.currentTarget.style.background = 'var(--surf-2)' }}
                  >
                    <span style={{ fontSize: 16 }}>{group.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>{group.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--t3)' }}>{section.emoji} {section.name}</div>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--t3)' }}>→</span>
                  </button>
                ))}
                {allGroups.length === 0 && (
                  <p style={{ color: 'var(--t3)', fontSize: 13 }}>No groups found. Create sections and groups first.</p>
                )}
              </div>
              <button
                onClick={() => setModalMode(null)}
                style={{ marginTop: 4, padding: '9px 18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--bdr-2)', background: 'transparent', color: 'var(--t2)', fontSize: 13, cursor: 'pointer', alignSelf: 'flex-end' }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div>
              {/* Breadcrumb */}
              <div style={{ marginBottom: 16, fontSize: 12, color: 'var(--t3)' }}>
                Adding to: <strong style={{ color: 'var(--t2)' }}>{createGroup?.section.name}</strong> → <strong style={{ color: 'var(--t1)' }}>{createGroup?.group.name}</strong>
                <button
                  onClick={() => setSelectedGroupId('')}
                  style={{ marginLeft: 8, fontSize: 11, color: 'var(--ds)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  Change
                </button>
              </div>
              <TopicForm
                groupId={selectedGroupId}
                sectionId={selectedSectionId}
                onSave={handleSave}
                onCancel={() => { setModalMode(null); setSelectedGroupId('') }}
              />
            </div>
          )}
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmDialog
          message={`Delete topic "${deleteTarget.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
