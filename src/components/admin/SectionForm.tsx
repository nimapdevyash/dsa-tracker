'use client'

import { useState, FormEvent } from 'react'
import type { ISection } from '@/types'

interface SectionFormProps {
  section?: ISection | null
  onSave: (data: Partial<ISection>) => Promise<void>
  onCancel: () => void
}

const COLOR_OPTIONS = [
  { value: 'alg', label: 'Algorithms (Orange)', color: 'var(--alg)' },
  { value: 'ds',  label: 'Data Structures (Blue)', color: 'var(--ds)' },
  { value: 'pat', label: 'Patterns (Purple)', color: 'var(--pat)' },
]

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  background: 'var(--surf-2)',
  border: '1px solid var(--bdr-2)',
  borderRadius: 'var(--radius-md)',
  color: 'var(--t1)',
  fontSize: 13,
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 150ms ease',
}

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 500,
  color: 'var(--t2)',
  marginBottom: 5,
  display: 'block',
  letterSpacing: '0.03em',
}

export function SectionForm({ section, onSave, onCancel }: SectionFormProps) {
  const isEdit = !!section

  const [key, setKey] = useState(section?.key ?? '')
  const [name, setName] = useState(section?.name ?? '')
  const [emoji, setEmoji] = useState(section?.emoji ?? '📚')
  const [description, setDescription] = useState(section?.description ?? '')
  const [color, setColor] = useState(section?.color ?? 'alg')
  const [order, setOrder] = useState(section?.order ?? 0)
  const [isActive, setIsActive] = useState(section?.isActive ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (!key.trim() || !name.trim()) {
      setError('Key and Name are required.')
      return
    }

    if (!/^[a-z0-9-]+$/.test(key.trim())) {
      setError('Key must be lowercase alphanumeric with hyphens only.')
      return
    }

    setSaving(true)
    try {
      await onSave({
        key: key.trim(),
        name: name.trim(),
        emoji,
        description,
        color,
        order: Number(order),
        isActive,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(232,96,96,0.1)',
            border: '1px solid rgba(232,96,96,0.25)',
            color: 'var(--hard)',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {/* Key */}
      <div>
        <label style={labelStyle}>
          Key <span style={{ color: 'var(--hard)' }}>*</span>
        </label>
        <input
          type="text"
          required
          value={key}
          onChange={(e) => setKey(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          placeholder="e.g. algorithms"
          disabled={isEdit}
          style={{
            ...inputStyle,
            opacity: isEdit ? 0.5 : 1,
            cursor: isEdit ? 'not-allowed' : 'text',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />
        <div style={{ fontSize: 11, color: 'var(--t3)', marginTop: 4 }}>
          Unique slug (lowercase, hyphens only). Cannot be changed after creation.
        </div>
      </div>

      {/* Name + Emoji row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: 10 }}>
        <div>
          <label style={labelStyle}>
            Name <span style={{ color: 'var(--hard)' }}>*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Algorithms"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
          />
        </div>
        <div>
          <label style={labelStyle}>Emoji</label>
          <input
            type="text"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            placeholder="📚"
            style={{ ...inputStyle, textAlign: 'center', fontSize: 20 }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label style={labelStyle}>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description of this section…"
          rows={2}
          style={{
            ...inputStyle,
            resize: 'vertical',
            minHeight: 60,
            lineHeight: 1.5,
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />
      </div>

      {/* Color + Order row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 10 }}>
        <div>
          <label style={labelStyle}>Color Theme</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setColor(opt.value)}
                style={{
                  flex: 1,
                  padding: '8px 6px',
                  borderRadius: 'var(--radius-md)',
                  border: `2px solid ${color === opt.value ? opt.color : 'var(--bdr)'}`,
                  background: color === opt.value ? `${opt.color}15` : 'var(--surf-2)',
                  color: color === opt.value ? opt.color : 'var(--t3)',
                  fontSize: 11,
                  fontWeight: color === opt.value ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 120ms ease',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: opt.color,
                    margin: '0 auto 4px',
                  }}
                />
                {opt.value.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label style={labelStyle}>Order</label>
          <input
            type="number"
            min={0}
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
          />
        </div>
      </div>

      {/* Active toggle (edit only) */}
      {isEdit && (
        <div>
          <label
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          >
            <div
              onClick={() => setIsActive((v) => !v)}
              style={{
                width: 40,
                height: 22,
                borderRadius: 99,
                background: isActive ? 'var(--easy)' : 'var(--surf-3)',
                position: 'relative',
                transition: 'background 200ms ease',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 3,
                  left: isActive ? 21 : 3,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: '#fff',
                  transition: 'left 200ms ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }}
              />
            </div>
            <span style={{ fontSize: 13, color: 'var(--t2)' }}>
              {isActive ? 'Active' : 'Inactive'} — {isActive ? 'visible to users' : 'hidden from users'}
            </span>
          </label>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '9px 18px',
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
          type="submit"
          disabled={saving}
          style={{
            padding: '9px 18px',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: saving ? 'var(--surf-3)' : 'var(--ds)',
            color: saving ? 'var(--t3)' : '#fff',
            fontSize: 13,
            fontWeight: 600,
            cursor: saving ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          {saving ? (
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
              Saving…
            </>
          ) : isEdit ? (
            'Update Section'
          ) : (
            'Create Section'
          )}
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  )
}
