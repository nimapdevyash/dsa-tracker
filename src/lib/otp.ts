import crypto from 'crypto'
import bcrypt from 'bcryptjs'

export const OTP_LENGTH = 6
export const OTP_TTL_MINUTES = 10
export const OTP_MAX_ATTEMPTS = 3
export const OTP_RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
export const OTP_RATE_LIMIT_MAX = 3 // max sends per window

export function generateOTP(): string {
  // Cryptographically secure 6-digit OTP
  const buf = crypto.randomBytes(4)
  const num = buf.readUInt32BE(0) % 1_000_000
  return num.toString().padStart(OTP_LENGTH, '0')
}

export async function hashOTP(otp: string): Promise<string> {
  return bcrypt.hash(otp, 10)
}

export async function verifyOTP(otp: string, hash: string): Promise<boolean> {
  return bcrypt.compare(otp, hash)
}

export function otpExpiry(): Date {
  return new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000)
}

export function isAllowedEmail(email: string): boolean {
  const allowed = (process.env.ALLOWED_EMAIL_DOMAINS || 'gmail.com')
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean)
  const domain = email.split('@')[1]?.toLowerCase()
  return !!domain && allowed.includes(domain)
}

export function nameFromEmail(email: string): string {
  const username = email.split('@')[0]
  return username
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
