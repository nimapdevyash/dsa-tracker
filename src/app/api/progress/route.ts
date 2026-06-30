import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Progress from '@/models/Progress'

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req)

    await connectDB()

    const progressDocs = await Progress.find({
      userId: auth.userId,
    })
      .select('topicId completed')
      .lean()

    const progress: Record<string, boolean> = {}
    for (const doc of progressDocs) {
      progress[doc.topicId.toString()] = doc.completed
    }

    return NextResponse.json({ progress })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[progress GET] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req)

    const body = await req.json()
    const { topicId, completed, notes } = body as {
      topicId?: string
      completed?: boolean
      notes?: string
    }

    if (!topicId || typeof completed !== 'boolean') {
      return NextResponse.json(
        { error: 'topicId and completed (boolean) are required.' },
        { status: 400 }
      )
    }

    await connectDB()

    const completedAt = completed ? new Date() : null

    const updated = await Progress.findOneAndUpdate(
      { userId: auth.userId, topicId },
      {
        $set: {
          completed,
          completedAt: completed ? completedAt : null,
          ...(notes !== undefined ? { notes } : {}),
        },
      },
      { upsert: true, new: true }
    ).lean()

    return NextResponse.json({
      progress: {
        _id: updated!._id.toString(),
        userId: updated!.userId.toString(),
        topicId: updated!.topicId.toString(),
        completed: updated!.completed,
        completedAt: updated!.completedAt
          ? (updated!.completedAt as Date).toISOString()
          : null,
        notes: updated!.notes,
      },
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[progress POST] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
