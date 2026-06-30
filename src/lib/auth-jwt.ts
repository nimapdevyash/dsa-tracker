import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

export interface AccessTokenPayload {
  userId: string
  email: string
  role: 'user' | 'admin'
  type: 'access'
}

export interface RefreshTokenPayload {
  userId: string
  tokenId: string
  type: 'refresh'
}

const ACCESS_SECRET = () => {
  const s = process.env.ACCESS_TOKEN_SECRET
  if (!s) throw new Error('ACCESS_TOKEN_SECRET not set')
  return s
}

const REFRESH_SECRET = () => {
  const s = process.env.REFRESH_TOKEN_SECRET
  if (!s) throw new Error('REFRESH_TOKEN_SECRET not set')
  return s
}

export const ACCESS_TOKEN_TTL = 15 * 60        // 15 minutes
export const REFRESH_TOKEN_TTL = 7 * 24 * 3600 // 7 days

export function signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
  return jwt.sign({ ...payload, type: 'access' }, ACCESS_SECRET(), {
    expiresIn: ACCESS_TOKEN_TTL,
  })
}

export function signRefreshToken(payload: Omit<RefreshTokenPayload, 'type'>): string {
  return jwt.sign({ ...payload, type: 'refresh' }, REFRESH_SECRET(), {
    expiresIn: REFRESH_TOKEN_TTL,
  })
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, ACCESS_SECRET()) as AccessTokenPayload
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, REFRESH_SECRET()) as RefreshTokenPayload
}

// Read access token from request cookies (API route context)
export function getAccessTokenFromRequest(req: NextRequest): AccessTokenPayload | null {
  const token = req.cookies.get('access_token')?.value
  if (!token) return null
  try {
    return verifyAccessToken(token)
  } catch {
    return null
  }
}

// Server-side: read access token from next/headers cookies (Server Component / Route Handler)
export async function getAccessTokenFromCookies(): Promise<AccessTokenPayload | null> {
  try {
    const jar = await cookies()
    const token = jar.get('access_token')?.value
    if (!token) return null
    return verifyAccessToken(token)
  } catch {
    return null
  }
}

export class AuthError extends Error {
  status: number
  constructor(message: string, status = 401) {
    super(message)
    this.status = status
  }
}

// requireAuth — for API Route Handlers (receives NextRequest)
export function requireAuth(req: NextRequest): AccessTokenPayload {
  const payload = getAccessTokenFromRequest(req)
  if (!payload) throw new AuthError('Unauthorized', 401)
  return payload
}

// requireAdmin — admin-only API routes
export function requireAdmin(req: NextRequest): AccessTokenPayload {
  const payload = requireAuth(req)
  if (payload.role !== 'admin') throw new AuthError('Forbidden', 403)
  return payload
}

// Helper: standard error response for auth failures
export function authErrorResponse(err: unknown) {
  if (err instanceof AuthError) {
    return Response.json({ error: err.message }, { status: err.status })
  }
  return Response.json({ error: 'Internal server error' }, { status: 500 })
}
