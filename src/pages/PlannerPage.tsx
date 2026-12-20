import { useMemo, useState } from 'react'
import { Plus, Trash2, Flame, Clock, CheckCircle2, Circle, Calendar as CalIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { PageHeader, StatCard } from '@/components/shared/PageHeader'
import { useAppStore } from '@/store/useAppStore'
import { allTopics } from '@/data'
import { todayISO, cn } from '@/utils'

function localDateKey(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function PlannerPage() {
  const { plannerTasks, addTask, toggleTask, deleteTask, studySessions, addStudySession } = useAppStore()
  const [date, setDate] = useState(todayISO())
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<'low'|'medium'|'high'>('medium')
  const [est, setEst] = useState(30)
  const [topicId, setTopicId] = useState('')
  const [logMinutes, setLogMinutes] = useState(30)
  const [logNote, setLogNote] = useState('')

  const tasksForDate = useMemo(() => plannerTasks.filter((t) => t.date === date).sort((a,b) => Number(a.completed)-Number(b.completed)), [plannerTasks, date])
  const completed = tasksForDate.filter((t) => t.completed).length
  const pct = tasksForDate.length ? Math.round((completed / tasksForDate.length) * 100) : 0

  const [todayKey] = useState(() => todayISO())
  const streak = useMemo(() => {
    const activeDays = new Set<string>()
    plannerTasks.forEach((t) => { if (t.completed) activeDays.add(t.date) })
    studySessions.forEach((s) => activeDays.add(s.date))
    let count = 0
    const d = new Date(todayKey + 'T00:00:00')
    if (!activeDays.has(todayKey)) d.setDate(d.getDate() - 1)
    for (let i = 0; i < 365; i++) {
      const key = localDateKey(d)
      if (activeDays.has(key)) { count++; d.setDate(d.getDate() - 1) } else break
    }
    return count
  }, [plannerTasks, studySessions, todayKey])

  const todayMinutes = studySessions.filter((s) => s.date === date).reduce((a,b) => a + b.minutes, 0)
  const weekMinutes = useMemo(() => {
    const now = new Date(date)
    let total = 0
    for (let i=0;i<7;i++){ const d=new Date(now); d.setDate(now.getDate()-i); const k=localDateKey(d); total += studySessions.filter(s=>s.date===k).reduce((a,b)=>a+b.minutes,0) }
    return total
  }, [studySessions, date])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addTask({ title: title.trim(), date, completed: false, estimatedMinutes: Math.max(5, Math.round(est || 0)), actualMinutes: 0, priority, topicId: topicId || undefined })
    setTitle('')
  }

  const logSession = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Math.max(5, Math.round(logMinutes || 0))
    addStudySession({ date, minutes: amount, note: logNote.trim() || undefined, topicId: topicId || undefined })
    setLogNote('')
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Daily Planner" description="Plan your day, track focus, and build consistency." icon={CalIcon} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Streak" value={`${streak} day${streak===1?'':'s'}`} icon={Flame} tone="amber" hint="Consecutive active days" />
        <StatCard label="Today's tasks" value={`${completed}/${tasksForDate.length}`} icon={CheckCircle2} tone="emerald" hint={`${pct}% complete`} />
        <StatCard label="Study (selected day)" value={`${todayMinutes} min`} icon={Clock} tone="primary" hint="Logged sessions" />
        <StatCard label="Last 7 days" value={`${Math.floor(weekMinutes/60)}h ${weekMinutes%60}m`} icon={Clock} tone="violet" hint="Rolling weekly total" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Tasks</CardTitle>
              <CardDescription>Plan and complete your daily work</CardDescription>
            </div>
            <input type="date" aria-label="Planner date" value={date} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={submit} className="grid gap-3 md:grid-cols-[1fr_140px_120px_auto]">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What will you work on?" />
              <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="low">Low priority</option>
                <option value="medium">Medium</option>
                <option value="high">High priority</option>
              </select>
              <Input type="number" min={5} step={5} value={est} onChange={(e) => setEst(Number(e.target.value))} placeholder="Minutes" aria-label="Estimated minutes" />
              <Button type="submit"><Plus className="h-4 w-4 mr-2" />Add</Button>
            </form>
            <div>
              <select aria-label="Linked topic" value={topicId} onChange={(e) => setTopicId(e.target.value)} className="h-10 w-full md:w-auto rounded-lg border border-input bg-background px-3 text-sm">
                <option value="">Link to topic (optional)</option>
                {allTopics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>

            {tasksForDate.length > 0 && (
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{pct}%</span>
                </div>
                <Progress value={pct} />
              </div>
            )}

            <div className="space-y-2">
              {tasksForDate.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center border border-dashed rounded-xl">No tasks for this day. Add one above.</p>}
              {tasksForDate.map((t) => (
                <div key={t.id} className={cn('flex items-center gap-3 rounded-xl border p-3', t.completed && 'bg-muted/30')}>
                  <button onClick={() => toggleTask(t.id)} className="shrink-0 text-muted-foreground hover:text-primary" aria-label="Toggle task">
                    {t.completed ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-sm font-medium', t.completed && 'line-through text-muted-foreground')}>{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.estimatedMinutes} min{t.topicId ? ` ? ${allTopics.find(x=>x.id===t.topicId)?.title ?? 'Topic'}` : ''}</p>
                  </div>
                  <Badge variant={t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'muted'} className="capitalize hidden sm:inline-flex">{t.priority}</Badge>
                  <Button variant="ghost" size="icon" onClick={() => deleteTask(t.id)} aria-label="Delete task"><Trash2 className="h-4 w-4 text-muted-foreground" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Log study session</CardTitle>
              <CardDescription>Track focused time for this day</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={logSession} className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Minutes</label>
                  <Input type="number" min={5} step={5} value={logMinutes} onChange={(e) => setLogMinutes(Number(e.target.value))} className="mt-1.5" aria-label="Study minutes" />
                </div>
                <div>
                  <label className="text-sm font-medium">Note (optional)</label>
                  <Input value={logNote} onChange={(e) => setLogNote(e.target.value)} placeholder="What did you study?" className="mt-1.5" aria-label="Study note" />
                </div>
                <Button type="submit" className="w-full">Log session</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sessions on {date}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {studySessions.filter((s) => s.date === date).length === 0 && <p className="text-sm text-muted-foreground">No sessions logged.</p>}
              {studySessions.filter((s) => s.date === date).map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <span className="text-muted-foreground">{s.note || 'Study session'}</span>
                  <span className="font-medium">{s.minutes} min</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
