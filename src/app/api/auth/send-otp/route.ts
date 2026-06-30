import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import {
  generateOTP,
  hashOTP,
  otpExpiry,
  isAllowedEmail,
  OTP_RATE_LIMIT_WINDOW,
  OTP_RATE_LIMIT_MAX,
} from '@/lib/otp'
import { sendOTPEmail } from '@/lib/mailer'
import OTPRequest from '@/models/OTPRequest'
import User from '@/models/User'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = body as { email?: string }

    // 1. Validate email format + domain
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format.' }, { status: 400 })
    }

    if (!isAllowedEmail(email)) {
      return NextResponse.json(
        { error: 'Email domain not allowed.' },
        { status: 400 }
      )
    }

    await connectDB()

    const normalizedEmail = email.toLowerCase().trim()

    // 2. Check OTPRequest for rate limiting
    const existing = await OTPRequest.findOne({ email: normalizedEmail })

    if (existing) {
      const now = Date.now()
      const windowStart = existing.windowStart.getTime()

      if (now - windowStart < OTP_RATE_LIMIT_WINDOW) {
        // Within current window — check rate limit
        if (existing.sentCount >= OTP_RATE_LIMIT_MAX) {
          const retryAfter = Math.ceil(
            (windowStart + OTP_RATE_LIMIT_WINDOW - now) / 1000
          )
          return NextResponse.json(
            { error: 'Too many OTP requests. Please try again later.', retryAfter },
            { status: 429 }
          )
        }
      } else {
        // Window expired — reset sentCount
        existing.sentCount = 0
        existing.windowStart = new Date()
      }
    }

    // 3. Generate and hash OTP
    const otp = generateOTP()
    const otpHash = await hashOTP(otp)
    const expiresAt = otpExpiry()

    // 4. Upsert OTPRequest
    if (existing) {
      existing.otpHash = otpHash
      existing.expiresAt = expiresAt
      existing.attempts = 0
      existing.sentCount = (existing.sentCount ?? 0) + 1
      await existing.save()
    } else {
      await OTPRequest.create({
        email: normalizedEmail,
        otpHash,
        expiresAt,
        attempts: 0,
        sentCount: 1,
        windowStart: new Date(),
      })
    }

    // 5. Check if user exists (to set isNewUser)
    const user = await User.findOne({ email: normalizedEmail }).lean()
    const isNewUser = !user

    // 6. Send OTP email
    await sendOTPEmail({ to: normalizedEmail, otp, isNewUser })

    // 7. Return response
    return NextResponse.json({ sent: true, isNewUser })
  } catch (error) {
    console.error('[send-otp POST] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
