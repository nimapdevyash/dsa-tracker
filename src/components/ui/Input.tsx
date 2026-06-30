'use client'

import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  containerClassName?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { label, error, hint, leftIcon, rightIcon, containerClassName, style, id, ...rest },
    ref
  ) {
    const [focused, setFocused] = React.useState(false)
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

    const borderColor = error
      ? 'rgba(232, 96, 96, 0.5)'
      : focused
      ? 'var(--bdr-3)'
      : 'var(--bdr-2)'

    const shadowColor = error
      ? 'rgba(232, 96, 96, 0.12)'
      : focused
      ? 'rgba(88, 168, 224, 0.1)'
      : 'none'

    return (
      <div
        className={containerClassName}
        style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}
      >
        {label && (
          <label
            htmlFor={inputId}
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: error ? 'var(--hard)' : 'var(--t2)',
              letterSpacing: '0.01em',
              userSelect: 'none',
            }}
          >
            {label}
          </label>
        )}

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          {leftIcon && (
            <span
              style={{
                position: 'absolute',
                left: '10px',
                display: 'flex',
                alignItems: 'center',
                color: focused ? 'var(--t2)' : 'var(--t3)',
                pointerEvents: 'none',
                transition: 'color 150ms ease',
                zIndex: 1,
              }}
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            {...rest}
            onFocus={(e) => { setFocused(true); rest.onFocus?.(e) }}
            onBlur={(e)  => { setFocused(false); rest.onBlur?.(e) }}
            style={{
              width: '100%',
              height: '36px',
              padding: `0 ${rightIcon ? '36px' : '12px'} 0 ${leftIcon ? '34px' : '12px'}`,
              background: 'var(--surf-2)',
              color: 'var(--t1)',
              border: `1px solid ${borderColor}`,
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: 'inherit',
              outline: 'none',
              transition: 'border-color 150ms ease, box-shadow 150ms ease, background 150ms ease',
              boxShadow: shadowColor === 'none' ? 'none' : `0 0 0 3px ${shadowColor}`,
              caretColor: 'var(--ds)',
              ...style,
            }}
          />

          {rightIcon && (
            <span
              style={{
                position: 'absolute',
                right: '10px',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--t3)',
                transition: 'color 150ms ease',
                zIndex: 1,
              }}
            >
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <span
            role="alert"
            style={{
              fontSize: '11px',
              color: 'var(--hard)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="5.5" stroke="currentColor" />
              <path d="M6 3.5v3M6 8h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            {error}
          </span>
        )}

        {!error && hint && (
          <span style={{ fontSize: '11px', color: 'var(--t3)' }}>{hint}</span>
        )}
      </div>
    )
  }
)
