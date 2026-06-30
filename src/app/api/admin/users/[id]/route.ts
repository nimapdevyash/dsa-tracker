import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import Progress from '@/models/Progress'

type RouteContext = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    const auth = requireAdmin(req)

    const { id } = await params
    const body = await req.json()
    const { role } = body as { role?: 'user' | 'admin' }

    if (!role || !['user', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: 'role must be one of: user, admin.' },
        { status: 400 }
      )
    }

    await connectDB()

    const user = await User.findById(id)
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    }

    // Prevent an admin from demoting themselves
    if (user._id.toString() === auth.userId && role !== 'admin') {
      return NextResponse.json(
        { error: 'You cannot change your own admin role.' },
        { status: 400 }
      )
    }

    user.role = role
    await user.save()

    return NextResponse.json({
      user: {
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      },
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[admin/users/[id] PUT] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  try {
    const auth = requireAdmin(req)

    const { id } = await params

    // Prevent self-deletion
    if (id === auth.userId) {
      return NextResponse.json(
        { error: 'You cannot delete your own account.' },
        { status: 400 }
      )
    }

    await connectDB()

    const user = await User.findById(id).lean()
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    }

    // Delete all progress records for this user, then delete the user
    await Progress.deleteMany({ userId: id })
    await User.findByIdAndDelete(id)

    return NextResponse.json({
      message: 'User and all associated progress records deleted successfully.',
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[admin/users/[id] DELETE] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
