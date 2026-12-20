import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { allTopics, allStages } from '@/data'
import { useAppStore } from '@/store/useAppStore'
import type { TopicStatus } from '@/types'

const statuses: (TopicStatus | 'All')[] = ['All', 'Not Started', 'Learning', 'Practicing', 'Can Explain', 'Mastered']

export function TopicsPage() {
  const { topicProgress } = useAppStore()
  const [params] = useSearchParams()
  const qParam = params.get('q') ?? ''
  const [q, setQ] = useState(qParam)
  const [prevQParam, setPrevQParam] = useState(qParam)
  if (qParam !== prevQParam) {
    setPrevQParam(qParam)
    setQ(qParam)
  }
  const [status, setStatus] = useState<TopicStatus | 'All'>('All')
  const [stageFilter, setStageFilter] = useState<string>('All')

  const rows = useMemo(() => {
    return allTopics.map((t) => {
      const stage = allStages.find((s) => s.topics.some((x) => x.id === t.id))
      const p = topicProgress[t.id]
      const st = (p?.status ?? 'Not Started') as TopicStatus
      return { topic: t, stage, status: st }
    }).filter((r) => {
      const matchQ = !q.trim() || (r.topic.title + ' ' + r.topic.definition + ' ' + (r.stage?.title ?? '')).toLowerCase().includes(q.toLowerCase())
      const matchStatus = status === 'All' || r.status === status
      const matchStage = stageFilter === 'All' || r.stage?.id === stageFilter
      return matchQ && matchStatus && matchStage
    })
  }, [q, status, stageFilter, topicProgress])

  return (
    <div className="space-y-6">
      <PageHeader title="Topics" description="Browse every topic in your learning path. Filter by status or stage." />

      <Card>
        <CardContent className="p-4 md:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics..." className="pl-9" />
            </div>
            <div className="flex gap-2">
              <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="All">All stages</option>
                {allStages.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <button key={s} onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${status === s ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent text-muted-foreground'}`}>
                {s}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">{rows.length} topic{rows.length === 1 ? '' : 's'}</p>

      <div className="grid gap-3 md:grid-cols-2">
        {rows.map(({ topic, stage, status: st }) => (
          <Link key={topic.id} to={`/topics/${topic.id}`} className="block">
            <Card className="h-full hover:border-primary/30 hover:shadow-sm transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{topic.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{stage?.title ?? '—'}</p>
                  </div>
                  <StatusBadge status={st} />
                </div>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{topic.definition}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{topic.estimatedHours}h</span>
                  <span>·</span>
                  <span>{topic.difficulty}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
