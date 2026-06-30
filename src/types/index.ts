export interface IUser {
  _id: string
  email: string
  name: string
  role: 'user' | 'admin'
  createdAt: string
  updatedAt: string
}

export interface ISection {
  _id: string
  key: string
  name: string
  emoji: string
  description: string
  color: string // 'alg' | 'ds' | 'pat' | custom hex
  order: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface IGroup {
  _id: string
  sectionId: string
  name: string
  emoji: string
  description: string
  tags: string[]
  dsCategories: string[]
  useCaseCategories: string[]
  order: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ITopic {
  _id: string
  groupId: string
  sectionId: string
  name: string
  difficulty: 'easy' | 'medium' | 'hard'
  description: string
  tags: string[]
  dsCategories: string[]
  useCaseCategories: string[]
  order: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface IProgress {
  _id: string
  userId: string
  topicId: string
  completed: boolean
  completedAt: string | null
  notes: string
  createdAt: string
  updatedAt: string
}

export interface GroupWithTopics extends IGroup {
  topics: ITopic[]
}

export interface SectionWithGroups extends ISection {
  groups: GroupWithTopics[]
}

export interface ProgressMap {
  [topicId: string]: boolean
}

export interface SectionStats {
  total: number
  completed: number
  percentage: number
  name: string
  emoji: string
  color: string
}

export interface DifficultyStats {
  total: number
  completed: number
}

export interface CategoryStat {
  category: string
  total: number
  completed: number
}

export interface ActivityDay {
  date: string
  count: number
}

export interface AnalyticsData {
  overall: { total: number; completed: number; percentage: number }
  bySection: Record<string, SectionStats>
  byDifficulty: {
    easy: DifficultyStats
    medium: DifficultyStats
    hard: DifficultyStats
  }
  byCategory: CategoryStat[]
  recentActivity: ActivityDay[]
  streak: number
  completedDates: string[]
}

export interface AdminAnalytics {
  totalUsers: number
  totalTopics: number
  totalSections: number
  totalGroups: number
  avgCompletion: number
  activeUsers: number
  topicsCompletedAllTime: number
}

export type Difficulty = 'easy' | 'medium' | 'hard'
export type SectionColor = 'alg' | 'ds' | 'pat'

export const DS_CATEGORIES = [
  'arrays',
  'strings',
  'linked-lists',
  'trees',
  'binary-trees',
  'graphs',
  'stacks',
  'queues',
  'heaps',
  'hash-tables',
  'tries',
  'segment-trees',
  'union-find',
  'dp',
  'math',
  'bit-manipulation',
] as const

export const USE_CASE_CATEGORIES = [
  'interview',
  'competitive',
  'general',
  'system-design',
] as const
