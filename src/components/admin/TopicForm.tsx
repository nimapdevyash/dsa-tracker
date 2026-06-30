'use client'

import { useState, FormEvent } from 'react'
import type { ITopic } from '@/types'
import { DS_CATEGORIES, USE_CASE_CATEGORIES } from '@/types'

interface TopicFormProps {
  topic?: ITopic | null
  groupId: string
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

const DIFFICULTIES = [
  { value: 'easy',   label: 'Easy',   color: 'var(--easy)' },
  { value: 'medium', label: 'Medium', color: 'var(--med)' },
  { value: 'hard',   label: 'Hard',   color: 'var(--hard)' },
] as const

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
          maxHeight: 120,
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

export function TopicForm({ topic, groupId, sectionId, onSave, onCancel }: TopicFormProps) {
  const isEdit = !!topic

  const [name, setName] = useState(topic?.name ?? '')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(topic?.difficulty ?? 'medium')
  const [description, setDescription] = useState(topic?.description ?? '')
  const [dsCategories, setDsCategories] = useState<string[]>(topic?.dsCategories ?? [])
  const [useCaseCategories, setUseCaseCategories] = useState<string[]>(topic?.useCaseCategories ?? [])
  const [tags, setTags] = useState(topic?.tags?.join(', ') ?? '')
  const [order, setOrder] = useState(topic?.order ?? 0)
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
        groupId,
        sectionId,
        name: name.trim(),
        difficulty,
        description,
        dsCategories,
        useCaseCategories,
        tags: tagList,
        order: Number(order),
      }

      let res: Response
      if (isEdit && topic) {
        res = await fetch(`/api/topics/${topic._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/topics', {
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

      {/* Name */}
      <div>
        <label style={labelStyle}>
          Topic Name <span style={{ color: 'var(--hard)' }}>*</span>
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Binary Search"
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />
      </div>

      {/* Difficulty */}
      <div>
        <label style={labelStyle}>
          Difficulty <span style={{ color: 'var(--hard)' }}>*</span>
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          {DIFFICULTIES.map((d) => (
            <label
              key={d.value}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${difficulty === d.value ? d.color : 'var(--bdr)'}`,
                background: difficulty === d.value ? `${d.color}12` : 'var(--surf-2)',
                cursor: 'pointer',
                transition: 'all 120ms ease',
              }}
            >
              <input
                type="radio"
                name="difficulty"
                value={d.value}
                checked={difficulty === d.value}
                onChange={() => setDifficulty(d.value)}
                style={{ display: 'none' }}
              />
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: difficulty === d.value ? d.color : 'var(--surf-4)',
                  flexShrink: 0,
                  transition: 'background 150ms ease',
                }}
              />
              <span
                style={{
                  fontSize: 13,
                  fontWeight: difficulty === d.value ? 600 : 400,
                  color: difficulty === d.value ? d.color : 'var(--t3)',
                }}
              >
                {d.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label style={labelStyle}>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description or notes…"
          rows={2}
          style={{ ...inputStyle, resize: 'vertical', minHeight: 56, lineHeight: 1.5 }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
        />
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

      {/* Tags + Order */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 10 }}>
        <div>
          <label style={labelStyle}>Tags (comma-separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="e.g. divide-and-conquer, binary"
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
            'Update Topic'
          ) : (
            'Create Topic'
          )}
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  )
}
