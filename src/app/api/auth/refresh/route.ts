import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL,
} from '@/lib/auth-jwt'
import RefreshToken from '@/models/RefreshToken'
import User from '@/models/User'
import crypto from 'crypto'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

export async function POST(req: NextRequest) {
  try {
    // 1. Get refresh_token cookie
    const refreshTokenCookie = req.cookies.get('refresh_token')?.value
    if (!refreshTokenCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Verify refresh token signature/expiry
    let payload: ReturnType<typeof verifyRefreshToken>
    try {
      payload = verifyRefreshToken(refreshTokenCookie)
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    // 3. Find RefreshToken in DB — must exist and not be revoked
    const storedToken = await RefreshToken.findOne({ tokenId: payload.tokenId })
    if (!storedToken || storedToken.revokedAt != null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 4. Check DB-side expiry
    if (new Date() > storedToken.expiresAt) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 5. Get user
    const user = await User.findById(payload.userId)
      .select('_id email name role')
      .lean()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (user._id as { toString(): string }).toString()

    // 6. Rotate refresh token — revoke old, create new
    await RefreshToken.findOneAndUpdate(
      { tokenId: payload.tokenId },
      { $set: { revokedAt: new Date() } }
    )

    const newTokenId = crypto.randomUUID()
    await RefreshToken.create({
      userId: user._id,
      tokenId: newTokenId,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL * 1000),
    })

    // 7. Sign new tokens
    const accessToken = signAccessToken({
      userId,
      email: user.email,
      role: user.role,
    })
    const newRefreshToken = signRefreshToken({ userId, tokenId: newTokenId })

    // 8 & 9. Set cookies and return
    const res = NextResponse.json({
      user: {
        id: userId,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })

    res.cookies.set('access_token', accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_TTL,
    })
    res.cookies.set('refresh_token', newRefreshToken, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_TTL,
    })

    return res
  } catch (error) {
    console.error('[refresh POST] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
