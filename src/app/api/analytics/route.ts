import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, authErrorResponse, AuthError } from '@/lib/auth-jwt'
import { connectDB } from '@/lib/mongodb'
import { calculateStreak, getLast90Days, isoDate } from '@/lib/utils'
import Section from '@/models/Section'
import Topic from '@/models/Topic'
import Progress from '@/models/Progress'
import type {
  ISection,
  ITopic,
  IProgress,
  AnalyticsData,
  SectionStats,
  DifficultyStats,
  CategoryStat,
  ActivityDay,
} from '@/types'

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req)

    const userId = auth.userId

    await connectDB()

    type TopicLean = Pick<ITopic, '_id' | 'sectionId' | 'difficulty' | 'dsCategories'>
    type ProgressLean = Pick<IProgress, '_id' | 'topicId' | 'completedAt'>

    // Fetch all data in parallel
    const [sections, topics, progressDocs] = await Promise.all([
      Section.find({ isActive: true }).lean<ISection[]>(),
      Topic.find({ isActive: true })
        .select('_id sectionId difficulty dsCategories')
        .lean<TopicLean[]>(),
      Progress.find({ userId, completed: true })
        .select('topicId completedAt')
        .lean<ProgressLean[]>(),
    ])

    // Build a set of completed topic IDs for fast lookup
    const completedTopicIds = new Set(progressDocs.map((p) => p.topicId.toString()))

    // ──────────────────────────────────────────────
    // Overall stats
    // ──────────────────────────────────────────────
    const totalTopics = topics.length
    const completedCount = completedTopicIds.size
    const overallPercentage =
      totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0

    const overall = {
      total: totalTopics,
      completed: completedCount,
      percentage: overallPercentage,
    }

    // ──────────────────────────────────────────────
    // By section
    // ──────────────────────────────────────────────
    const sectionMap = new Map<string, ISection>()
    for (const s of sections) {
      sectionMap.set(s._id.toString(), s)
    }

    const sectionStats = new Map<
      string,
      { total: number; completed: number; section: ISection }
    >()

    for (const topic of topics) {
      const sId = topic.sectionId.toString()
      const sec = sectionMap.get(sId)
      if (!sec) continue

      const existing = sectionStats.get(sId) ?? {
        total: 0,
        completed: 0,
        section: sec,
      }
      existing.total++
      if (completedTopicIds.has(topic._id.toString())) existing.completed++
      sectionStats.set(sId, existing)
    }

    const bySection: Record<string, SectionStats> = {}
    for (const [, { total, completed, section }] of sectionStats) {
      bySection[section.key] = {
        name: section.name,
        emoji: section.emoji,
        color: section.color,
        total,
        completed,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      }
    }

    // ──────────────────────────────────────────────
    // By difficulty
    // ──────────────────────────────────────────────
    const difficultyStats: Record<string, DifficultyStats> = {
      easy: { total: 0, completed: 0 },
      medium: { total: 0, completed: 0 },
      hard: { total: 0, completed: 0 },
    }

    for (const topic of topics) {
      const diff = topic.difficulty
      if (diff in difficultyStats) {
        difficultyStats[diff].total++
        if (completedTopicIds.has(topic._id.toString())) {
          difficultyStats[diff].completed++
        }
      }
    }

    const byDifficulty = {
      easy: difficultyStats.easy,
      medium: difficultyStats.medium,
      hard: difficultyStats.hard,
    }

    // ──────────────────────────────────────────────
    // By category (dsCategories)
    // ──────────────────────────────────────────────
    const categoryMap = new Map<string, { total: number; completed: number }>()

    for (const topic of topics) {
      for (const cat of topic.dsCategories) {
        const existing = categoryMap.get(cat) ?? { total: 0, completed: 0 }
        existing.total++
        if (completedTopicIds.has(topic._id.toString())) existing.completed++
        categoryMap.set(cat, existing)
      }
    }

    const byCategory: CategoryStat[] = Array.from(categoryMap.entries())
      .map(([category, stats]) => ({ category, ...stats }))
      .sort((a, b) => b.total - a.total)

    // ──────────────────────────────────────────────
    // Completed dates (all unique dates, YYYY-MM-DD)
    // ──────────────────────────────────────────────
    const allCompletedDates: string[] = progressDocs
      .filter((p) => p.completedAt)
      .map((p) => isoDate(new Date(p.completedAt as string)))

    const uniqueCompletedDates = [...new Set(allCompletedDates)].sort()

    // ──────────────────────────────────────────────
    // Recent activity (last 90 days)
    // ──────────────────────────────────────────────
    const last90 = getLast90Days()
    const countByDate = new Map<string, number>()

    for (const p of progressDocs) {
      if (!p.completedAt) continue
      const dateStr = isoDate(new Date(p.completedAt as string))
      countByDate.set(dateStr, (countByDate.get(dateStr) ?? 0) + 1)
    }

    const recentActivity: ActivityDay[] = last90.map((date) => ({
      date,
      count: countByDate.get(date) ?? 0,
    }))

    // ──────────────────────────────────────────────
    // Streak
    // ──────────────────────────────────────────────
    const streak = calculateStreak(uniqueCompletedDates)

    const analytics: AnalyticsData = {
      overall,
      bySection,
      byDifficulty,
      byCategory,
      recentActivity,
      streak,
      completedDates: uniqueCompletedDates,
    }

    return NextResponse.json({ analytics })
  } catch (err) {
    if (err instanceof AuthError) {
      return authErrorResponse(err)
    }
    console.error('[analytics GET] error:', err)
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    )
  }
}
