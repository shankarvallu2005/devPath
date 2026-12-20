import type { TopicStatus } from '@/types'
import { Badge } from '@/components/ui/badge'
import { Circle, BookOpen, Hammer, MessageCircle, Trophy } from 'lucide-react'

const config: Record<TopicStatus, { variant: 'muted'|'info'|'warning'|'violet'|'success'; icon: React.ComponentType<{className?:string}> }> = {
  'Not Started': { variant: 'muted', icon: Circle },
  'Learning': { variant: 'info', icon: BookOpen },
  'Practicing': { variant: 'warning', icon: Hammer },
  'Can Explain': { variant: 'violet', icon: MessageCircle },
  'Mastered': { variant: 'success', icon: Trophy },
}

export function StatusBadge({ status }: { status: TopicStatus }) {
  const c = config[status]
  const Icon = c.icon
  return (
    <Badge variant={c.variant} className="gap-1.5">
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  )
}

export function StatusDot({ status }: { status: TopicStatus }) {
  const colors: Record<TopicStatus, string> = {
    'Not Started': 'bg-slate-400',
    'Learning': 'bg-blue-500',
    'Practicing': 'bg-amber-500',
    'Can Explain': 'bg-violet-500',
    'Mastered': 'bg-emerald-500',
  }
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${colors[status]}`} />
}
