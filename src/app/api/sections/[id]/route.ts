import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import Section from '@/models/Section'
import Group from '@/models/Group'
import Topic from '@/models/Topic'
import Progress from '@/models/Progress'
import type { ISection, IGroup, ITopic, GroupWithTopics, SectionWithGroups } from '@/types'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params

    await connectDB()

    const section = await Section.findById(id).lean<ISection>()
    if (!section) {
      return NextResponse.json({ error: 'Section not found.' }, { status: 404 })
    }

    const groups = await Group.find({ sectionId: id, isActive: true })
      .sort({ order: 1 })
      .lean<IGroup[]>()

    const groupIds = groups.map((g) => g._id.toString())
    const topics = await Topic.find({
      groupId: { $in: groupIds },
      isActive: true,
    })
      .sort({ order: 1 })
      .lean<ITopic[]>()

    const topicsByGroup = new Map<string, ITopic[]>()
    for (const topic of topics) {
      const key = topic.groupId.toString()
      const arr = topicsByGroup.get(key) ?? []
      arr.push(topic)
      topicsByGroup.set(key, arr)
    }

    const groupsWithTopics: GroupWithTopics[] = groups.map((g) => ({
      ...g,
      topics: topicsByGroup.get(g._id.toString()) ?? [],
    }))

    const result: SectionWithGroups = { ...section, groups: groupsWithTopics }

    return NextResponse.json({ section: result })
  } catch (error) {
    console.error('[sections/[id] GET] error:', error)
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
    const { key, name, emoji, description, color, order, isActive } = body as {
      key?: string
      name?: string
      emoji?: string
      description?: string
      color?: string
      order?: number
      isActive?: boolean
    }

    await connectDB()

    const section = await Section.findById(id)
    if (!section) {
      return NextResponse.json({ error: 'Section not found.' }, { status: 404 })
    }

    if (key !== undefined) section.key = key.trim()
    if (name !== undefined) section.name = name.trim()
    if (emoji !== undefined) section.emoji = emoji
    if (description !== undefined) section.description = description
    if (color !== undefined) section.color = color
    if (order !== undefined) section.order = order
    if (isActive !== undefined) section.isActive = isActive

    await section.save()

    return NextResponse.json({ section })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[sections/[id] PUT] error:', err)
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

    const section = await Section.findById(id).lean()
    if (!section) {
      return NextResponse.json({ error: 'Section not found.' }, { status: 404 })
    }

    // Cascade delete: topics → progress records → groups → section
    const topics = await Topic.find({ sectionId: id }).select('_id').lean()
    const topicIds = topics.map((t) => t._id)

    if (topicIds.length > 0) {
      await Progress.deleteMany({ topicId: { $in: topicIds } })
      await Topic.deleteMany({ sectionId: id })
    }

    await Group.deleteMany({ sectionId: id })
    await Section.findByIdAndDelete(id)

    return NextResponse.json({
      message: 'Section and all associated data deleted successfully.',
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[sections/[id] DELETE] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
