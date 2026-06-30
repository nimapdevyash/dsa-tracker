import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Topic from '@/models/Topic'
import Progress from '@/models/Progress'
import type { ITopic } from '@/types'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params

    await connectDB()

    const topic = await Topic.findById(id).lean<ITopic>()
    if (!topic) {
      return NextResponse.json({ error: 'Topic not found.' }, { status: 404 })
    }

    return NextResponse.json({ topic })
  } catch (error) {
    console.error('[topics/[id] GET] error:', error)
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
      groupId,
      sectionId,
      name,
      difficulty,
      description,
      tags,
      dsCategories,
      useCaseCategories,
      order,
      isActive,
    } = body as {
      groupId?: string
      sectionId?: string
      name?: string
      difficulty?: 'easy' | 'medium' | 'hard'
      description?: string
      tags?: string[]
      dsCategories?: string[]
      useCaseCategories?: string[]
      order?: number
      isActive?: boolean
    }

    if (difficulty !== undefined) {
      const validDifficulties = ['easy', 'medium', 'hard']
      if (!validDifficulties.includes(difficulty)) {
        return NextResponse.json(
          { error: 'difficulty must be one of: easy, medium, hard.' },
          { status: 400 }
        )
      }
    }

    await connectDB()

    const topic = await Topic.findById(id)
    if (!topic) {
      return NextResponse.json({ error: 'Topic not found.' }, { status: 404 })
    }

    if (groupId !== undefined) topic.groupId = groupId as unknown as typeof topic.groupId
    if (sectionId !== undefined) topic.sectionId = sectionId as unknown as typeof topic.sectionId
    if (name !== undefined) topic.name = name.trim()
    if (difficulty !== undefined) topic.difficulty = difficulty
    if (description !== undefined) topic.description = description
    if (tags !== undefined) topic.tags = tags
    if (dsCategories !== undefined) topic.dsCategories = dsCategories
    if (useCaseCategories !== undefined) topic.useCaseCategories = useCaseCategories
    if (order !== undefined) topic.order = order
    if (isActive !== undefined) topic.isActive = isActive

    await topic.save()

    return NextResponse.json({ topic })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[topics/[id] PUT] error:', err)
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

    const topic = await Topic.findById(id).lean()
    if (!topic) {
      return NextResponse.json({ error: 'Topic not found.' }, { status: 404 })
    }

    // Delete all progress records for this topic first
    await Progress.deleteMany({ topicId: id })
    await Topic.findByIdAndDelete(id)

    return NextResponse.json({
      message: 'Topic and all associated progress records deleted successfully.',
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[topics/[id] DELETE] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
