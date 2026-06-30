import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Section from '@/models/Section'
import Group from '@/models/Group'
import Topic from '@/models/Topic'
import type { SectionWithGroups, GroupWithTopics, ISection, IGroup, ITopic } from '@/types'

export async function GET() {
  try {
    await connectDB()

    const sections = await Section.find({ isActive: true })
      .sort({ order: 1 })
      .lean<ISection[]>()

    const groups = await Group.find({ isActive: true })
      .sort({ order: 1 })
      .lean<IGroup[]>()

    const topics = await Topic.find({ isActive: true })
      .sort({ order: 1 })
      .lean<ITopic[]>()

    // Build grouped structure
    const topicsByGroup = new Map<string, ITopic[]>()
    for (const topic of topics) {
      const key = topic.groupId.toString()
      const arr = topicsByGroup.get(key) ?? []
      arr.push(topic)
      topicsByGroup.set(key, arr)
    }

    const groupsBySection = new Map<string, GroupWithTopics[]>()
    for (const group of groups) {
      const key = group.sectionId.toString()
      const arr = groupsBySection.get(key) ?? []
      const groupTopics = topicsByGroup.get(group._id.toString()) ?? []
      arr.push({ ...group, topics: groupTopics } as GroupWithTopics)
      groupsBySection.set(key, arr)
    }

    const result: SectionWithGroups[] = sections.map((section) => ({
      ...section,
      groups: groupsBySection.get(section._id.toString()) ?? [],
    }))

    return NextResponse.json({ sections: result })
  } catch (error) {
    console.error('[sections GET] error:', error)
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
    const { key, name, emoji, description, color, order } = body as {
      key?: string
      name?: string
      emoji?: string
      description?: string
      color?: string
      order?: number
    }

    if (!key || !name) {
      return NextResponse.json(
        { error: 'key and name are required.' },
        { status: 400 }
      )
    }

    await connectDB()

    const existing = await Section.findOne({ key: key.trim() }).lean()
    if (existing) {
      return NextResponse.json(
        { error: `Section with key "${key}" already exists.` },
        { status: 409 }
      )
    }

    const section = await Section.create({
      key: key.trim(),
      name: name.trim(),
      emoji: emoji ?? '📚',
      description: description ?? '',
      color: color ?? 'alg',
      order: order ?? 0,
      isActive: true,
    })

    return NextResponse.json({ section }, { status: 201 })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[sections POST] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
