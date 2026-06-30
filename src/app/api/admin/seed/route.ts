import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import { SEED_DATA } from '@/lib/seed-data'
import Section from '@/models/Section'
import Group from '@/models/Group'
import Topic from '@/models/Topic'
import Progress from '@/models/Progress'

export async function POST(req: NextRequest) {
  try {
    requireAdmin(req)

    const { searchParams } = new URL(req.url)
    const reset = searchParams.get('reset') === 'true'

    await connectDB()

    if (reset) {
      // Clear all existing DSA data (preserve users and their progress is also cleared)
      const allTopics = await Topic.find().select('_id').lean()
      const topicIds = allTopics.map((t) => t._id)
      if (topicIds.length > 0) {
        await Progress.deleteMany({ topicId: { $in: topicIds } })
      }
      await Topic.deleteMany({})
      await Group.deleteMany({})
      await Section.deleteMany({})
    }

    let totalSections = 0
    let totalGroups = 0
    let totalTopics = 0

    for (const seedSection of SEED_DATA) {
      // Upsert section by key
      const section = await Section.findOneAndUpdate(
        { key: seedSection.key },
        {
          $set: {
            name: seedSection.name,
            emoji: seedSection.emoji,
            description: seedSection.description,
            color: seedSection.color,
            order: seedSection.order,
            isActive: true,
          },
        },
        { upsert: true, new: true }
      )

      totalSections++

      let groupOrder = 0
      for (const seedGroup of seedSection.groups) {
        groupOrder++

        const group = await Group.create({
          sectionId: section._id,
          name: seedGroup.name,
          emoji: seedGroup.emoji,
          description: seedGroup.description ?? '',
          tags: seedGroup.tags ?? [],
          dsCategories: seedGroup.dsCategories ?? [],
          useCaseCategories: seedGroup.useCaseCategories ?? [],
          order: groupOrder,
          isActive: true,
        })

        totalGroups++

        let topicOrder = 0
        const topicDocs = seedGroup.topics.map((seedTopic) => {
          topicOrder++
          return {
            groupId: group._id,
            sectionId: section._id,
            name: seedTopic.name,
            difficulty: seedTopic.difficulty,
            description: seedTopic.description ?? '',
            tags: seedTopic.tags ?? [],
            dsCategories:
              seedTopic.dsCategories ?? seedGroup.dsCategories ?? [],
            useCaseCategories:
              seedTopic.useCaseCategories ?? seedGroup.useCaseCategories ?? [],
            order: topicOrder,
            isActive: true,
          }
        })

        if (topicDocs.length > 0) {
          await Topic.insertMany(topicDocs)
          totalTopics += topicDocs.length
        }
      }
    }

    return NextResponse.json({
      seeded: {
        sections: totalSections,
        groups: totalGroups,
        topics: totalTopics,
      },
    })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[admin/seed POST] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
