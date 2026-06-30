import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import {
  isAllowedEmail,
  verifyOTP,
  nameFromEmail,
  OTP_MAX_ATTEMPTS,
} from '@/lib/otp'
import {
  signAccessToken,
  signRefreshToken,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL,
} from '@/lib/auth-jwt'
import { isAdminEmail } from '@/lib/utils'
import OTPRequest from '@/models/OTPRequest'
import User from '@/models/User'
import RefreshToken from '@/models/RefreshToken'
import crypto from 'crypto'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, otp, name } = body as {
      email?: string
      otp?: string
      name?: string
    }

    // 1. Validate email
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    if (!isAllowedEmail(email)) {
      return NextResponse.json(
        { error: 'Email domain not allowed.' },
        { status: 400 }
      )
    }

    if (!otp || typeof otp !== 'string') {
      return NextResponse.json({ error: 'OTP is required.' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase().trim()

    await connectDB()

    // 2. Find OTPRequest
    const otpRequest = await OTPRequest.findOne({ email: normalizedEmail })
    if (!otpRequest) {
      return NextResponse.json(
        { error: 'No OTP request found for this email.' },
        { status: 404 }
      )
    }

    // 3. Check expiry
    if (new Date() > otpRequest.expiresAt) {
      await OTPRequest.deleteOne({ email: normalizedEmail })
      return NextResponse.json({ error: 'OTP has expired.' }, { status: 410 })
    }

    // 4. Increment attempts — check limit first
    otpRequest.attempts = (otpRequest.attempts ?? 0) + 1

    if (otpRequest.attempts > OTP_MAX_ATTEMPTS) {
      await OTPRequest.deleteOne({ email: normalizedEmail })
      return NextResponse.json(
        { error: 'Too many invalid attempts. Please request a new OTP.' },
        { status: 429 }
      )
    }

    // 5. Verify OTP hash
    const valid = await verifyOTP(otp, otpRequest.otpHash)
    if (!valid) {
      // Save incremented attempts
      await otpRequest.save()
      return NextResponse.json({ error: 'Invalid OTP.' }, { status: 400 })
    }

    // 6. OTP valid — delete OTPRequest
    await OTPRequest.deleteOne({ email: normalizedEmail })

    // 7. Upsert User
    const existingUser = await User.findOne({ email: normalizedEmail })
    let userDoc: {
      _id: { toString(): string }
      email: string
      name: string
      role: 'user' | 'admin'
    }

    if (existingUser) {
      // Update lastLogin and optionally name
      existingUser.lastLogin = new Date()
      if (name && name.trim()) {
        existingUser.name = name.trim()
      }
      await existingUser.save()
      userDoc = existingUser
    } else {
      // New user
      const derivedName = (name && name.trim()) || nameFromEmail(normalizedEmail)
      const role = isAdminEmail(normalizedEmail) ? 'admin' : 'user'

      const created = await User.create({
        email: normalizedEmail,
        name: derivedName,
        role,
        lastLogin: new Date(),
      })
      userDoc = created
    }

    const userId = userDoc._id.toString()
    const userRole = userDoc.role

    // 8. Generate tokenId
    const tokenId = crypto.randomUUID()

    // 9 & 10. Sign tokens
    const accessToken = signAccessToken({
      userId,
      email: normalizedEmail,
      role: userRole,
    })
    const refreshToken = signRefreshToken({ userId, tokenId })

    // 11. Store RefreshToken in DB
    await RefreshToken.create({
      userId: userDoc._id,
      tokenId,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL * 1000),
    })

    // 12 & 13. Set cookies and return
    const res = NextResponse.json({
      user: {
        id: userId,
        email: userDoc.email,
        name: userDoc.name,
        role: userRole,
      },
    })

    res.cookies.set('access_token', accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_TTL,
    })
    res.cookies.set('refresh_token', refreshToken, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_TTL,
    })

    return res
  } catch (error) {
    console.error('[verify-otp POST] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
