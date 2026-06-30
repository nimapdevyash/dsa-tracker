'use client'

import { useEffect, useState, useCallback } from 'react'
import type { IUser } from '@/types'
import { formatDate } from '@/lib/utils'

function ConfirmDialog({
  message,
  onConfirm,
  onCancel,
  loading,
  danger = true,
}: {
  message: string
  onConfirm: () => void
  onCancel: () => void
  loading: boolean
  danger?: boolean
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
          border: `1px solid ${danger ? 'rgba(232,96,96,0.3)' : 'var(--bdr-2)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: '28px 32px',
          maxWidth: 400,
          textAlign: 'center',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ fontSize: 36, marginBottom: 12 }}>{danger ? '⚠️' : '🔄'}</div>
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
              cursor: 'pointer',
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
              background: loading ? 'var(--surf-3)' : danger ? 'var(--hard)' : 'var(--ds)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Processing…' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<IUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<IUser | null>(null)
  const [roleTarget, setRoleTarget] = useState<IUser | null>(null)
  const [processing, setProcessing] = useState(false)

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users')
      if (!res.ok) throw new Error('Failed to load users')
      const data = await res.json()
      setUsers(data.users ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  async function handleRoleChange() {
    if (!roleTarget) return
    setProcessing(true)
    const newRole = roleTarget.role === 'admin' ? 'user' : 'admin'
    try {
      const res = await fetch(`/api/admin/users/${roleTarget._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Role update failed')
      }
      setRoleTarget(null)
      await fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role update failed')
    } finally {
      setProcessing(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setProcessing(true)
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget._id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Delete failed')
      }
      setDeleteTarget(null)
      await fetchUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setProcessing(false)
    }
  }

  const filteredUsers = users.filter((u) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      u.email.toLowerCase().includes(q) ||
      (u.name ?? '').toLowerCase().includes(q)
    )
  })

  function getInitial(u: IUser): string {
    return (u.name || u.email || 'U')[0].toUpperCase()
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--t1)', marginBottom: 4 }}>Users</h1>
          <p style={{ fontSize: 13, color: 'var(--t3)' }}>
            {users.length} registered user{users.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(232,96,96,0.1)', color: 'var(--hard)', fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Search */}
      <input
        type="text"
        placeholder="Search by email or name…"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          maxWidth: 360,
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
                  <th style={headCell}>User</th>
                  <th style={headCell}>Email</th>
                  <th style={headCell}>Role</th>
                  <th style={headCell}>Joined</th>
                  <th style={{ ...headCell, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ ...bodyCell, textAlign: 'center', color: 'var(--t3)', padding: 40 }}>
                      {searchQuery ? 'No users match your search.' : 'No users registered yet.'}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--surf-2)' }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'transparent' }}
                    >
                      {/* Avatar + name */}
                      <td style={bodyCell}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              background: user.role === 'admin'
                                ? 'linear-gradient(135deg, var(--alg), var(--hard))'
                                : 'linear-gradient(135deg, var(--ds), var(--pat))',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 13,
                              fontWeight: 700,
                              color: '#fff',
                              flexShrink: 0,
                            }}
                          >
                            {getInitial(user)}
                          </div>
                          <span style={{ fontWeight: 500 }}>{user.name || '—'}</span>
                        </div>
                      </td>

                      <td style={{ ...bodyCell, color: 'var(--t2)' }}>{user.email}</td>

                      <td style={bodyCell}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '3px 9px',
                            borderRadius: 99,
                            textTransform: 'capitalize',
                            background: user.role === 'admin'
                              ? 'rgba(232,152,74,0.12)'
                              : 'rgba(88,168,224,0.1)',
                            color: user.role === 'admin' ? 'var(--alg)' : 'var(--ds)',
                            border: `1px solid ${user.role === 'admin' ? 'rgba(232,152,74,0.25)' : 'rgba(88,168,224,0.2)'}`,
                          }}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td style={{ ...bodyCell, color: 'var(--t3)', fontSize: 12 }}>
                        {user.createdAt ? formatDate(user.createdAt) : '—'}
                      </td>

                      <td style={{ ...bodyCell, textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => setRoleTarget(user)}
                            title={user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                            style={{
                              padding: '5px 12px',
                              borderRadius: 6,
                              border: `1px solid ${user.role === 'admin' ? 'rgba(232,152,74,0.3)' : 'var(--bdr-2)'}`,
                              background: user.role === 'admin' ? 'rgba(232,152,74,0.08)' : 'var(--surf-2)',
                              color: user.role === 'admin' ? 'var(--alg)' : 'var(--t2)',
                              fontSize: 12,
                              cursor: 'pointer',
                              transition: 'all 120ms ease',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {user.role === 'admin' ? 'Demote' : 'Make Admin'}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(user)}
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Role change confirm */}
      {roleTarget && (
        <ConfirmDialog
          danger={false}
          message={
            roleTarget.role === 'admin'
              ? `Demote "${roleTarget.email}" from admin to regular user?`
              : `Promote "${roleTarget.email}" to admin? They will have full access to the admin panel.`
          }
          onConfirm={handleRoleChange}
          onCancel={() => setRoleTarget(null)}
          loading={processing}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmDialog
          message={`Permanently delete user "${deleteTarget.email}"? Their progress data will also be removed.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={processing}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
