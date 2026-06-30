import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import Progress from '@/models/Progress'

interface UserDoc {
  _id: { toString(): string }
  email: string
  name: string
  role: 'user' | 'admin'
  createdAt: Date
}

export async function GET(req: NextRequest) {
  try {
    requireAdmin(req)

    await connectDB()

    const users = await User.find()
      .select('_id email name role createdAt')
      .sort({ createdAt: -1 })
      .lean<UserDoc[]>()

    // Get progress counts for all users in one aggregation
    const progressCounts = await Progress.aggregate<{
      _id: string
      count: number
    }>([
      { $match: { completed: true } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ])

    const countMap = new Map<string, number>()
    for (const pc of progressCounts) {
      countMap.set(pc._id.toString(), pc.count)
    }

    const usersWithProgress = users.map((user) => ({
      _id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
      progressCount: countMap.get(user._id.toString()) ?? 0,
    }))

    return NextResponse.json({ users: usersWithProgress })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[admin/users GET] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
