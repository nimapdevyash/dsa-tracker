import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Topic from '@/models/Topic'
import Section from '@/models/Section'
import Group from '@/models/Group'
import type { ITopic, ISection, IGroup } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')
    const sectionKey = searchParams.get('section')

    // Validate query param
    if (!q || q.trim().length < 2) {
      return NextResponse.json(
        { error: 'Query parameter "q" must be at least 2 characters.' },
        { status: 400 }
      )
    }

    await connectDB()

    // Build topic filter
    const topicFilter: Record<string, unknown> = {
      isActive: true,
      $or: [
        { name: { $regex: q.trim(), $options: 'i' } },
        { tags: { $in: [new RegExp(q.trim(), 'i')] } },
      ],
    }

    // If section filter provided, resolve sectionId by key
    if (sectionKey) {
      const section = await Section.findOne({ key: sectionKey, isActive: true })
        .select('_id')
        .lean<Pick<ISection, '_id'>>()

      if (section) {
        topicFilter.sectionId = section._id
      } else {
        // Unknown section key — return empty results
        return NextResponse.json({ results: [] })
      }
    }

    // Query topics
    const topics = await Topic.find(topicFilter)
      .limit(20)
      .lean<ITopic[]>()

    if (topics.length === 0) {
      return NextResponse.json({ results: [] })
    }

    // Collect unique sectionIds and groupIds
    const sectionIds = [...new Set(topics.map((t) => t.sectionId.toString()))]
    const groupIds = [...new Set(topics.map((t) => t.groupId.toString()))]

    // Fetch sections and groups in parallel
    const [sections, groups] = await Promise.all([
      Section.find({ _id: { $in: sectionIds } })
        .select('_id name key color emoji')
        .lean<Pick<ISection, '_id' | 'name' | 'key' | 'color' | 'emoji'>[]>(),
      Group.find({ _id: { $in: groupIds } })
        .select('_id name')
        .lean<Pick<IGroup, '_id' | 'name'>[]>(),
    ])

    const sectionMap = new Map(
      sections.map((s) => [s._id.toString(), s])
    )
    const groupMap = new Map(
      groups.map((g) => [g._id.toString(), g])
    )

    // Build results
    const results = topics.map((topic) => {
      const section = sectionMap.get(topic.sectionId.toString())
      const group = groupMap.get(topic.groupId.toString())

      return {
        topic,
        section: section
          ? {
              name: section.name,
              key: section.key,
              color: section.color,
              emoji: section.emoji,
            }
          : null,
        group: group ? { name: group.name } : null,
      }
    })

    return NextResponse.json({ results })
  } catch (error) {
    console.error('[search GET] error:', error)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
