'use client'

import { useState, useEffect, useRef, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

type Step = 'email' | 'otp' | 'success'

export default function LoginPage() {
  const router = useRouter()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [name, setName] = useState('')
  const [isNewUser, setIsNewUser] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)

  const otpInputRef = useRef<HTMLInputElement>(null)
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Auto-focus OTP input when switching to otp step
  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => otpInputRef.current?.focus(), 80)
    }
  }, [step])

  // Redirect to dashboard once success step is set
  useEffect(() => {
    if (step === 'success') {
      router.push('/dashboard')
    }
  }, [step, router])

  // Resend countdown
  useEffect(() => {
    if (resendCooldown <= 0) return
    cooldownRef.current = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) clearInterval(cooldownRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current)
    }
  }, [resendCooldown])

  function startCooldown() {
    setResendCooldown(60)
  }

  async function sendOTP(targetEmail?: string) {
    const addr = (targetEmail ?? email).trim().toLowerCase()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: addr }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to send code. Please try again.')
        return
      }
      setIsNewUser(data.isNewUser ?? false)
      setStep('otp')
      startCooldown()
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault()
    const addr = email.trim().toLowerCase()
    if (!addr) {
      setError('Please enter your email address.')
      return
    }
    await sendOTP(addr)
  }

  async function handleOTPSubmit(e: FormEvent) {
    e.preventDefault()
    if (otp.length !== 6) {
      setError('Please enter the full 6-digit code.')
      return
    }
    if (isNewUser && !name.trim()) {
      setError('Please enter your name to create your account.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const body: Record<string, string> = { email: email.trim().toLowerCase(), otp }
      if (isNewUser && name.trim()) body.name = name.trim()

      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Invalid or expired code. Please try again.')
        setOtp('')
        setTimeout(() => otpInputRef.current?.focus(), 50)
        return
      }
      // Cookies are set by the server — redirect to dashboard
      setStep('success')
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (resendCooldown > 0 || loading) return
    setOtp('')
    setError('')
    await sendOTP()
  }

  // --- Shared input style ---
  const inputStyle: React.CSSProperties = {
    background: 'var(--surf-2)',
    border: '1px solid var(--bdr-2)',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: 14,
    color: 'var(--t1)',
    outline: 'none',
    width: '100%',
    fontFamily: 'inherit',
    transition: 'border-color 150ms ease',
    boxSizing: 'border-box',
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--t3)',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    marginBottom: 6,
    display: 'block',
  }

  const submitBtnStyle = (disabled: boolean): React.CSSProperties => ({
    marginTop: 4,
    padding: '11px 20px',
    borderRadius: '8px',
    border: 'none',
    background: disabled ? 'var(--surf-3)' : 'var(--ds)',
    color: disabled ? 'var(--t3)' : '#fff',
    fontWeight: 600,
    fontSize: 14,
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 150ms ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    fontFamily: 'inherit',
  })

  return (
    <div style={{ maxWidth: 420, margin: '0 auto', padding: '0 16px' }}>
      <div
        style={{
          background: 'var(--surf-1)',
          border: '1px solid var(--bdr-2)',
          borderRadius: '16px',
          padding: '40px 36px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        }}
      >
        {/* Logo / heading */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12, lineHeight: 1 }}>🧠</div>
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: 'var(--t1)',
              letterSpacing: '-0.02em',
              marginBottom: 4,
              margin: '0 0 4px',
            }}
          >
            DSA Journey Tracker
          </h1>
          <p style={{ fontSize: 13, color: 'var(--t3)', margin: 0 }}>
            {step === 'email'
              ? 'Sign in or create an account'
              : step === 'otp'
              ? `Code sent to ${email}`
              : 'Redirecting…'}
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div
            style={{
              background: 'rgba(232,96,96,0.1)',
              border: '1px solid rgba(232,96,96,0.3)',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: 13,
              color: 'var(--hard)',
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {/* ── Step: email ── */}
        {step === 'email' && (
          <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={labelStyle}>Email address</label>
              <input
                type="email"
                required
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
              />
            </div>

            <button type="submit" disabled={loading} style={submitBtnStyle(loading)}>
              {loading ? (
                <>
                  <Spinner />
                  Sending code…
                </>
              ) : (
                'Send Code'
              )}
            </button>
          </form>
        )}

        {/* ── Step: otp ── */}
        {step === 'otp' && (
          <form onSubmit={handleOTPSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* OTP input */}
            <div>
              <label style={labelStyle}>6-digit verification code</label>
              <input
                ref={otpInputRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 6)
                  setOtp(v)
                }}
                placeholder="000000"
                style={{
                  ...inputStyle,
                  fontSize: 28,
                  fontWeight: 700,
                  letterSpacing: '0.3em',
                  textAlign: 'center',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  padding: '14px 16px',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
              />
            </div>

            {/* Name (only for new users) */}
            {isNewUser && (
              <div>
                <label style={labelStyle}>Your name</label>
                <p style={{ fontSize: 12, color: 'var(--t3)', margin: '0 0 8px' }}>
                  Welcome! Enter your name to finish creating your account.
                </p>
                <input
                  type="text"
                  required={isNewUser}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--ds)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--bdr-2)' }}
                />
              </div>
            )}

            <button type="submit" disabled={loading || otp.length !== 6} style={submitBtnStyle(loading || otp.length !== 6)}>
              {loading ? (
                <>
                  <Spinner />
                  Verifying…
                </>
              ) : isNewUser ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>

            {/* Resend + change email */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12,
                color: 'var(--t3)',
                paddingTop: 4,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setStep('email')
                  setOtp('')
                  setError('')
                  setName('')
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--t3)',
                  fontSize: 12,
                  cursor: 'pointer',
                  padding: 0,
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--t2)' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--t3)' }}
              >
                ← Change email
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || loading}
                style={{
                  background: 'none',
                  border: 'none',
                  color: resendCooldown > 0 ? 'var(--t3)' : 'var(--ds)',
                  fontSize: 12,
                  cursor: resendCooldown > 0 || loading ? 'default' : 'pointer',
                  padding: 0,
                  fontFamily: 'inherit',
                  opacity: resendCooldown > 0 ? 0.6 : 1,
                }}
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
              </button>
            </div>
          </form>
        )}

        {/* ── Step: success ── */}
        {step === 'success' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
              padding: '8px 0',
            }}
          >
            <Spinner size={28} />
            <p style={{ color: 'var(--t2)', fontSize: 14, margin: 0 }}>Signed in. Redirecting…</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

function Spinner({ size = 14 }: { size?: number }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        border: `${size < 20 ? 2 : 3}px solid rgba(255,255,255,0.2)`,
        borderTopColor: '#fff',
        borderRadius: '50%',
        display: 'inline-block',
        animation: 'spin 0.7s linear infinite',
        flexShrink: 0,
      }}
    />
  )
}
