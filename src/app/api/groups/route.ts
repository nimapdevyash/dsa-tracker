import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Group from '@/models/Group'
import Topic from '@/models/Topic'
import type { IGroup, ITopic, GroupWithTopics } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const sectionId = searchParams.get('sectionId')

    await connectDB()

    const filter: Record<string, unknown> = { isActive: true }
    if (sectionId) filter.sectionId = sectionId

    const groups = await Group.find(filter)
      .sort({ order: 1 })
      .lean<IGroup[]>()

    const groupIds = groups.map((g) => g._id.toString())

    const topicFilter: Record<string, unknown> = {
      isActive: true,
      groupId: { $in: groupIds },
    }

    const topics = await Topic.find(topicFilter)
      .sort({ order: 1 })
      .lean<ITopic[]>()

    const topicsByGroup = new Map<string, ITopic[]>()
    for (const topic of topics) {
      const key = topic.groupId.toString()
      const arr = topicsByGroup.get(key) ?? []
      arr.push(topic)
      topicsByGroup.set(key, arr)
    }

    const result: GroupWithTopics[] = groups.map((g) => ({
      ...g,
      topics: topicsByGroup.get(g._id.toString()) ?? [],
    }))

    return NextResponse.json({ groups: result })
  } catch (error) {
    console.error('[groups GET] error:', error)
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
      sectionId,
      name,
      emoji,
      description,
      tags,
      dsCategories,
      useCaseCategories,
      order,
    } = body as {
      sectionId?: string
      name?: string
      emoji?: string
      description?: string
      tags?: string[]
      dsCategories?: string[]
      useCaseCategories?: string[]
      order?: number
    }

    if (!sectionId || !name) {
      return NextResponse.json(
        { error: 'sectionId and name are required.' },
        { status: 400 }
      )
    }

    await connectDB()

    const group = await Group.create({
      sectionId,
      name: name.trim(),
      emoji: emoji ?? '📁',
      description: description ?? '',
      tags: tags ?? [],
      dsCategories: dsCategories ?? [],
      useCaseCategories: useCaseCategories ?? [],
      order: order ?? 0,
      isActive: true,
    })

    return NextResponse.json({ group }, { status: 201 })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[groups POST] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
