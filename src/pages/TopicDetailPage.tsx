import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, RotateCcw, Save, ExternalLink, BookOpen, Target, Lightbulb, Code, HelpCircle, Wrench } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { getTopicById } from '@/data'
import { useAppStore } from '@/store/useAppStore'
import { formatDate, statusProgress, todayISO } from '@/utils'
import type { TopicStatus } from '@/types'

const statuses: TopicStatus[] = ['Not Started','Learning','Practicing','Can Explain','Mastered']

export function TopicDetailPage() {
  const { topicId } = useParams<{ topicId: string }>()
  const found = getTopicById(topicId || '')
  const { topicProgress, markTopicStatus, updateTopicProgress, logRevision, addStudySession } = useAppStore()
  const [notes, setNotes] = useState('')
  const [minutes, setMinutes] = useState(30)

  const topic = found?.topic
  const stage = found?.stage
  const progress = topic ? topicProgress[topic.id] : undefined
  
  // Sync notes when navigating to a different topic.
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- intentionally sync only on topic change
  useEffect(() => {
    setNotes(progress?.notes ?? topic?.notes ?? '')
  }, [topicId])

  if (!topic || !stage) {
    return <div className="space-y-4"><Link to="/topics" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 mr-1" />Back to topics</Link><p>Topic not found.</p></div>
  }

  const status = (progress?.status ?? 'Not Started') as TopicStatus
  const confidence = progress?.confidence ?? 1
  const studyMinutes = progress?.studyMinutes ?? 0

  const saveNotes = () => {
    updateTopicProgress(topic.id, { notes })
  }

  const addMinutes = () => {
    const amount = Math.max(5, Math.round(minutes || 0))
    addStudySession({ date: todayISO(), minutes: amount, topicId: topic.id, note: topic.title })
  }

  return (
    <div className="space-y-6">
      <Link
        to="/roadmap"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        {stage.title}
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="outline">{stage.title}</Badge>
            <Badge variant={topic.difficulty === 'Beginner' ? 'success' : topic.difficulty === 'Intermediate' ? 'warning' : 'danger'}>{topic.difficulty}</Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{topic.title}</h1>
          <p className="text-muted-foreground mt-2 max-w-3xl">{topic.definition}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" type="button" onClick={() => logRevision(topic.id, topic.title)}><RotateCcw className="h-4 w-4 mr-2" />Log revision</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Lightbulb className="h-5 w-5 text-amber-500" />Why this topic exists</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed">{topic.why}</p>
              <div>
                <p className="text-sm font-medium mb-2">Real-world use cases</p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                  {topic.useCases.map((u) => <li key={u}>{u}</li>)}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-blue-500" />How it works</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">{topic.howItWorks}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Code className="h-5 w-5 text-violet-500" />Examples</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {topic.examples.map((e) => <li key={e} className="rounded-lg bg-muted/50 px-3 py-2 text-sm font-mono">{e}</li>)}
              </ul>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-emerald-500" />Practice</CardTitle></CardHeader>
              <CardContent><ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">{topic.practice.map((p) => <li key={p}>{p}</li>)}</ul></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5 text-orange-500" />Mini projects</CardTitle></CardHeader>
              <CardContent><ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">{topic.miniProjects.map((p) => <li key={p}>{p}</li>)}</ul></CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><HelpCircle className="h-5 w-5 text-rose-500" />Interview questions</CardTitle></CardHeader>
            <CardContent><ul className="space-y-2">{topic.interviewQuestions.map((q) => <li key={q} className="rounded-lg border p-3 text-sm">{q}</li>)}</ul></CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Resources</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {topic.resources.map((r) => (
                <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent/40 transition-colors">
                  <div>
                    <p className="text-sm font-medium">{r.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{r.type}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </a>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Personal notes</CardTitle><CardDescription>Write what you learned, gotchas, and examples in your own words.</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Your notes..." className="min-h-[160px]" />
              <Button onClick={saveNotes}><Save className="h-4 w-4 mr-2" />Save notes</Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Status</CardTitle><CardDescription>Track your mastery level</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <StatusBadge status={status} />
                <span className="text-sm text-muted-foreground">{statusProgress(status)}%</span>
              </div>
              <Progress value={statusProgress(status)} />
                <div className="grid grid-cols-1 gap-2">
                {statuses.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={status === s}
                    onClick={() => markTopicStatus(topic.id, s, topic.title)}
                    className={`text-left rounded-lg border px-3 py-2 text-sm transition-colors ${status === s ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Confidence</CardTitle><CardDescription>How confident are you? (1-5)</CardDescription></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {[1,2,3,4,5].map((n) => (
                  <button key={n} type="button" aria-pressed={confidence === n} onClick={() => updateTopicProgress(topic.id, { confidence: n })}
                    className={`h-10 w-10 rounded-lg border text-sm font-semibold transition-colors ${confidence >= n ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

                    <Card>
            <CardHeader><CardTitle>Study tracking</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4" />Estimated</span><span className="font-medium">{topic.estimatedHours}h</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Logged</span><span className="font-medium">{Math.floor(studyMinutes/60)}h {studyMinutes%60}m</span></div>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor="study-minutes">Minutes to log</label>
                <input id="study-minutes" type="number" min={5} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="h-10 w-24 rounded-lg border border-input bg-background px-3 text-sm" />
                <Button variant="outline" type="button" onClick={addMinutes}>Log minutes</Button>
              </div>
              <div className="border-t pt-3 space-y-2">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Last revised</span><span className="font-medium">{formatDate(progress?.lastRevisedAt)}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Revisions</span><span className="font-medium">{progress?.revisionCount ?? 0}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Completed</span><span className="font-medium">{formatDate(progress?.completedAt)}</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
