import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Group from '@/models/Group'
import Topic from '@/models/Topic'
import Progress from '@/models/Progress'
import type { IGroup, ITopic, GroupWithTopics } from '@/types'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params

    await connectDB()

    const group = await Group.findById(id).lean<IGroup>()
    if (!group) {
      return NextResponse.json({ error: 'Group not found.' }, { status: 404 })
    }

    const topics = await Topic.find({ groupId: id, isActive: true })
      .sort({ order: 1 })
      .lean<ITopic[]>()

    const result: GroupWithTopics = { ...group, topics }

    return NextResponse.json({ group: result })
  } catch (error) {
    console.error('[groups/[id] GET] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    requireAdmin(req)

    const { id } = await params
    const body = await req.json()
    const {
      sectionId,
      name,
      emoji,
      description,
      tags,
      dsCategories,
      useCaseCategories,
      order,
      isActive,
    } = body as {
      sectionId?: string
      name?: string
      emoji?: string
      description?: string
      tags?: string[]
      dsCategories?: string[]
      useCaseCategories?: string[]
      order?: number
      isActive?: boolean
    }

    await connectDB()

    const group = await Group.findById(id)
    if (!group) {
      return NextResponse.json({ error: 'Group not found.' }, { status: 404 })
    }

    if (sectionId !== undefined) group.sectionId = sectionId as unknown as typeof group.sectionId
    if (name !== undefined) group.name = name.trim()
    if (emoji !== undefined) group.emoji = emoji
    if (description !== undefined) group.description = description
    if (tags !== undefined) group.tags = tags
    if (dsCategories !== undefined) group.dsCategories = dsCategories
    if (useCaseCategories !== undefined) group.useCaseCategories = useCaseCategories
    if (order !== undefined) group.order = order
    if (isActive !== undefined) group.isActive = isActive

    await group.save()

    return NextResponse.json({ group })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[groups/[id] PUT] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    requireAdmin(_req)

    const { id } = await params

    await connectDB()

    const group = await Group.findById(id).lean()
    if (!group) {
      return NextResponse.json({ error: 'Group not found.' }, { status: 404 })
    }

    // Cascade delete: progress → topics → group
    const topics = await Topic.find({ groupId: id }).select('_id').lean()
    const topicIds = topics.map((t) => t._id)

    if (topicIds.length > 0) {
      await Progress.deleteMany({ topicId: { $in: topicIds } })
      await Topic.deleteMany({ groupId: id })
    }

    await Group.findByIdAndDelete(id)

    return NextResponse.json({
      message: 'Group and all associated topics deleted successfully.',
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[groups/[id] DELETE] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
