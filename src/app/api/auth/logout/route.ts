import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { verifyRefreshToken } from '@/lib/auth-jwt'
import RefreshToken from '@/models/RefreshToken'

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

    if (refreshTokenCookie) {
      // 2. Soft-verify refresh token
      try {
        const payload = verifyRefreshToken(refreshTokenCookie)

        // 3. Revoke token in DB
        await connectDB()
        await RefreshToken.findOneAndUpdate(
          { tokenId: payload.tokenId, revokedAt: null },
          { $set: { revokedAt: new Date() } }
        )
      } catch {
        // Ignore verification errors — still clear cookies
      }
    }

    // 4. Clear cookies
    const res = NextResponse.json({ success: true })
    res.cookies.set('access_token', '', { ...cookieOptions, maxAge: 0 })
    res.cookies.set('refresh_token', '', { ...cookieOptions, maxAge: 0 })

    return res
  } catch (error) {
    console.error('[logout POST] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
