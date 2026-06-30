import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Topic from '@/models/Topic'
import type { ITopic } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const groupId = searchParams.get('groupId')
    const sectionId = searchParams.get('sectionId')
    const dsCategory = searchParams.get('dsCategory')

    await connectDB()

    const filter: Record<string, unknown> = { isActive: true }

    if (groupId) filter.groupId = groupId
    if (sectionId) filter.sectionId = sectionId
    if (dsCategory) filter.dsCategories = dsCategory

    const topics = await Topic.find(filter)
      .sort({ order: 1 })
      .lean<ITopic[]>()

    return NextResponse.json({ topics })
  } catch (error) {
    console.error('[topics GET] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    requireAdmin(req)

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
    }

    if (!groupId || !sectionId || !name || !difficulty) {
      return NextResponse.json(
        { error: 'groupId, sectionId, name, and difficulty are required.' },
        { status: 400 }
      )
    }

    const validDifficulties = ['easy', 'medium', 'hard']
    if (!validDifficulties.includes(difficulty)) {
      return NextResponse.json(
        { error: 'difficulty must be one of: easy, medium, hard.' },
        { status: 400 }
      )
    }

    await connectDB()

    const topic = await Topic.create({
      groupId,
      sectionId,
      name: name.trim(),
      difficulty,
      description: description ?? '',
      tags: tags ?? [],
      dsCategories: dsCategories ?? [],
      useCaseCategories: useCaseCategories ?? [],
      order: order ?? 0,
      isActive: true,
    })

    return NextResponse.json({ topic }, { status: 201 })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[topics POST] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
