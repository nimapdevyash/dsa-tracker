export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateShort(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function isoDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0]
}

export function getLast90Days(): string[] {
  const days: string[] = []
  for (let i = 89; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(isoDate(d))
  }
  return days
}

export function calculateStreak(completedDates: string[]): number {
  if (!completedDates.length) return 0
  const sorted = [...new Set(completedDates)].sort().reverse()
  const today = isoDate()
  const yesterday = isoDate(new Date(Date.now() - 86400000))

  if (sorted[0] !== today && sorted[0] !== yesterday) return 0

  let streak = 1
  for (let i = 1; i < sorted.length; i++) {
    const curr = new Date(sorted[i - 1])
    const prev = new Date(sorted[i])
    const diff = Math.round((curr.getTime() - prev.getTime()) / 86400000)
    if (diff === 1) streak++
    else break
  }
  return streak
}

export function getColorForSection(color: string): { text: string; bg: string; border: string; dim: string } {
  switch (color) {
    case 'alg':
      return {
        text: 'text-alg',
        bg: 'bg-alg',
        border: 'border-alg/30',
        dim: 'bg-alg/10',
      }
    case 'ds':
      return {
        text: 'text-ds',
        bg: 'bg-ds',
        border: 'border-ds/30',
        dim: 'bg-ds/10',
      }
    case 'pat':
      return {
        text: 'text-pat',
        bg: 'bg-pat',
        border: 'border-pat/30',
        dim: 'bg-pat/10',
      }
    default:
      return {
        text: 'text-text-1',
        bg: 'bg-surf-3',
        border: 'border-bdr',
        dim: 'bg-surf-2',
      }
  }
}

export function getDifficultyStyle(difficulty: string): { text: string; bg: string } {
  switch (difficulty) {
    case 'easy':
      return { text: 'text-easy', bg: 'bg-easy/10' }
    case 'medium':
      return { text: 'text-med', bg: 'bg-med/10' }
    case 'hard':
      return { text: 'text-hard', bg: 'bg-hard/10' }
    default:
      return { text: 'text-text-2', bg: 'bg-surf-3' }
  }
}

export function isAdminEmail(email: string): boolean {
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return adminEmails.includes(email.toLowerCase())
}

export function formatEmailDomain(email: string): string {
  return email.split('@')[1] || ''
}

export function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen - 1) + '…'
}

export function categoryLabel(cat: string): string {
  return cat
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
