import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, BarChart3, BookOpen, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getStageById, stageProgress } from '@/data'
import { useAppStore } from '@/store/useAppStore'
import type { TopicStatus } from '@/types'

export function StageDetailPage() {
  const { stageId } = useParams<{ stageId: string }>()
  const stage = getStageById(stageId || '')
  const { topicProgress, markTopicStatus } = useAppStore()

  const sp = useMemo(() => stage ? stageProgress(stage, topicProgress) : null, [stage, topicProgress])

  if (!stage) {
    return (
      <div className="space-y-4">
        <Link to="/roadmap" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 mr-1" />Back to roadmap</Link>
        <p>Stage not found.</p>
      </div>
    )
  }

  const statusCounts = (['Not Started','Learning','Practicing','Can Explain','Mastered'] as TopicStatus[]).map((s) => ({
    status: s,
    count: stage.topics.filter((t) => (topicProgress[t.id]?.status ?? 'Not Started') === s).length,
  }))

  return (
    <div className="space-y-6">
      <Link to="/roadmap" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 mr-1" />Back to roadmap</Link>
      <PageHeader
        title={stage.title}
        description={stage.description}
        action={<Badge variant={stage.difficulty === 'Beginner' ? 'success' : stage.difficulty === 'Intermediate' ? 'warning' : 'danger'}>{stage.difficulty}</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Progress</p><p className="text-2xl font-bold mt-1">{sp?.pct ?? 0}%</p><Progress value={sp?.pct ?? 0} className="mt-3" /></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center"><BookOpen className="h-5 w-5" /></div><div><p className="text-sm text-muted-foreground">Topics</p><p className="text-xl font-bold">{sp?.mastered}/{sp?.total} mastered</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center"><Clock className="h-5 w-5" /></div><div><p className="text-sm text-muted-foreground">Estimated time</p><p className="text-xl font-bold">{stage.estimatedHours} hours</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center"><BarChart3 className="h-5 w-5" /></div><div><p className="text-sm text-muted-foreground">Started</p><p className="text-xl font-bold">{sp?.started ?? 0} topics</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status breakdown</CardTitle>
          <CardDescription>How topics in this stage are distributed</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {statusCounts.map((s) => (
            <div key={s.status} className="flex items-center gap-2 rounded-lg border px-3 py-2 bg-muted/20">
              <StatusBadge status={s.status} />
              <span className="text-sm font-semibold">{s.count}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Topics</h2>
        <div className="grid gap-3">
          {stage.topics.map((topic, i) => {
            const p = topicProgress[topic.id]
            const status = (p?.status ?? topic.status) as TopicStatus
            return (
              <Card key={topic.id} className="hover:border-primary/30 transition-colors">
                <CardContent className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground">{i + 1}</div>
                    <div className="min-w-0">
                      <Link to={`/topics/${topic.id}`} className="font-semibold hover:text-primary transition-colors">{topic.title}</Link>
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{topic.definition}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <StatusBadge status={status} />
                        <span className="text-xs text-muted-foreground">{topic.estimatedHours}h</span>
                        <span className="text-xs text-muted-foreground">?</span>
                        <span className="text-xs text-muted-foreground">{topic.difficulty}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {status !== 'Mastered' ? (
                      <Button size="sm" variant="outline" onClick={() => markTopicStatus(topic.id, 'Mastered', topic.title)}>
                        <CheckCircle2 className="h-4 w-4 mr-1" /> Mark mastered
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => markTopicStatus(topic.id, 'Learning', topic.title)}>
                        Reopen
                      </Button>
                    )}
                    <Link to={`/topics/${topic.id}`}><Button size="sm">Open</Button></Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
