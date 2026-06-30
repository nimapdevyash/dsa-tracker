'use client'

import { useState, FormEvent } from 'react'
import type { IGroup } from '@/types'
import { DS_CATEGORIES, USE_CASE_CATEGORIES } from '@/types'

interface GroupFormProps {
  group?: IGroup | null
  sectionId: string
  onSave: () => Promise<void>
  onCancel: () => void
}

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

function CheckboxGroup({
  label,
  options,
  selected,
  onChange,
}: {
  label: string
  options: readonly string[]
  selected: string[]
  onChange: (val: string[]) => void
}) {
  const toggle = (item: string) => {
    if (selected.includes(item)) {
      onChange(selected.filter((s) => s !== item))
    } else {
      onChange([...selected, item])
    }
  }

  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          padding: '10px',
          background: 'var(--surf-2)',
          border: '1px solid var(--bdr)',
          borderRadius: 'var(--radius-md)',
          maxHeight: 130,
          overflowY: 'auto',
        }}
      >
        {options.map((opt) => {
          const checked = selected.includes(opt)
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              style={{
                padding: '4px 10px',
                borderRadius: 99,
                border: `1px solid ${checked ? 'var(--ds)' : 'var(--bdr-2)'}`,
                background: checked ? 'rgba(88,168,224,0.12)' : 'transparent',
                color: checked ? 'var(--ds)' : 'var(--t3)',
                fontSize: 11,
                fontWeight: checked ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 100ms ease',
                textTransform: 'capitalize',
              }}
            >
              {opt.replace(/-/g, ' ')}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function GroupForm({ group, sectionId, onSave, onCancel }: GroupFormProps) {
  const isEdit = !!group

  const [name, setName] = useState(group?.name ?? '')
  const [emoji, setEmoji] = useState(group?.emoji ?? '📁')
  const [description, setDescription] = useState(group?.description ?? '')
  const [tags, setTags] = useState(group?.tags?.join(', ') ?? '')
  const [dsCategories, setDsCategories] = useState<string[]>(group?.dsCategories ?? [])
  const [useCaseCategories, setUseCaseCategories] = useState<string[]>(group?.useCaseCategories ?? [])
  const [order, setOrder] = useState(group?.order ?? 0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Name is required.')
      return
    }

    setSaving(true)
    try {
      const tagList = tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      const payload = {
        sectionId,
        name: name.trim(),
        emoji,
        description,
        tags: tagList,
        dsCategories,
        useCaseCategories,
        order: Number(order),
      }

      let res: Response
      if (isEdit && group) {
        res = await fetch(`/api/groups/${group._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/groups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Save failed')
      }

      await onSave()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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

      {/* Name + Emoji */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: 10 }}>
        <div>
          <label style={labelStyle}>
            Name <span style={{ color: 'var(--hard)' }}>*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sorting Algorithms"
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
          placeholder="Brief description of this group…"
          rows={2}
          style={{ ...inputStyle, resize: 'vertical', minHeight: 56, lineHeight: 1.5 }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />
      </div>

      {/* Tags + Order */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 10 }}>
        <div>
          <label style={labelStyle}>Tags (comma-separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="e.g. sorting, arrays"
            style={inputStyle}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
          />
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

      {/* DS Categories */}
      <CheckboxGroup
        label="Data Structure Categories"
        options={DS_CATEGORIES}
        selected={dsCategories}
        onChange={setDsCategories}
      />

      {/* Use Case Categories */}
      <CheckboxGroup
        label="Use Case Categories"
        options={USE_CASE_CATEGORIES}
        selected={useCaseCategories}
        onChange={setUseCaseCategories}
      />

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
            'Update Group'
          ) : (
            'Create Group'
          )}
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  )
}
