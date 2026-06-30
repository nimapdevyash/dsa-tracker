import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { requireAuth, authErrorResponse } from '@/lib/auth-jwt'
import User from '@/models/User'

export async function GET(req: NextRequest) {
  try {
    // 1. Require valid access token
    const auth = requireAuth(req)

    await connectDB()

    // 2. Get user from DB
    const user = await User.findById(auth.userId)
      .select('_id email name role')
      .lean()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 3. Return user
    return NextResponse.json({
      user: {
        id: (user._id as { toString(): string }).toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  } catch (err) {
    return authErrorResponse(err)
  }
}
