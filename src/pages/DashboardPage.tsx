import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { ArrowRight, Flame, Clock, BookCheck, Target, FolderKanban, RotateCcw, CheckCircle2, CalendarDays, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader, StatCard } from '@/components/shared/PageHeader'

import { useAppStore } from '@/store/useAppStore'
import { allTopics, allStages, stageProgress } from '@/data'
import { todayISO, formatDate } from '@/utils'

function localDateKey(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export function DashboardPage() {
  const { topicProgress, plannerTasks, projects, dsa, activities, studySessions, settings } = useAppStore()

  const [today] = useState(() => todayISO())

  const stats = useMemo(() => {
    const total = allTopics.length
    let mastered = 0
    let inProgress = 0
    let minutes = 0
    let revisionDue = 0
    const now = new Date(today + 'T00:00:00').getTime()
    for (const t of allTopics) {
      const p = topicProgress[t.id]
      const status = p?.status ?? 'Not Started'
      if (status === 'Mastered') mastered++
      if (status !== 'Not Started' && status !== 'Mastered') inProgress++
      minutes += p?.studyMinutes ?? 0
      if (p?.lastRevisedAt) {
        const days = (now - new Date(p.lastRevisedAt).getTime()) / 86400000
        if (days > 7 && status !== 'Not Started') revisionDue++
      } else if (status !== 'Not Started') {
        revisionDue++
      }
    }
    return { total, mastered, inProgress, minutes, revisionDue }
  }, [topicProgress, today])

  const todaysTasks = plannerTasks.filter((t) => t.date === today)
  const completedToday = todaysTasks.filter((t) => t.completed).length

  // streak: consecutive days (including today if any task done or any session) going backwards
  const streak = useMemo(() => {
    const activeDays = new Set<string>()
    plannerTasks.forEach((t) => { if (t.completed) activeDays.add(t.date) })
    studySessions.forEach((s) => activeDays.add(s.date))
    let count = 0
    const d = new Date(today + 'T00:00:00')
    if (!activeDays.has(today)) d.setDate(d.getDate() - 1)
    for (let i = 0; i < 365; i++) {
      const key = localDateKey(d)
      if (activeDays.has(key)) { count++; d.setDate(d.getDate() - 1) }
      else break
    }
    return count
  }, [plannerTasks, studySessions, today])

  const weeklyData = useMemo(() => {
    const days: { name: string; minutes: number; tasks: number }[] = []
    const now = new Date(today + 'T00:00:00')
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = localDateKey(d)
      const minutes = studySessions.filter((s) => s.date === key).reduce((a, b) => a + b.minutes, 0)
      const tasks = plannerTasks.filter((t) => t.date === key && t.completed).length
      days.push({ name: d.toLocaleDateString(undefined, { weekday: 'short' }), minutes, tasks })
    }
    return days
  }, [studySessions, plannerTasks, today])

  const activeProjects = projects.filter((p) => p.status !== 'Completed')
  const overallPct = stats.total ? Math.round((stats.mastered / stats.total) * 100) : 0

  // current stage: first not fully mastered
  const currentStage = allStages.find((s) => stageProgress(s, topicProgress).pct < 100) ?? allStages[allStages.length - 1]
  const currentStageProgress = currentStage ? stageProgress(currentStage, topicProgress) : null

  const dsaSolved = dsa.reduce((a, t) => a + t.problems.filter((p) => p.solved).length, 0)
  const dsaTotal = dsa.reduce((a, t) => a + t.problems.length, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${settings.name.split(' ')[0] || 'Engineer'}`}
        description="Here's your learning snapshot. Consistency beats intensity."
        action={<Link to="/planner"><Button><CalendarDays className="h-4 w-4 mr-2" />Plan today</Button></Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Overall Progress" value={`${overallPct}%`} icon={TrendingUp} hint={`${stats.mastered} of ${stats.total} topics mastered`} tone="primary" />
        <StatCard label="Current Streak" value={`${streak} day${streak === 1 ? '' : 's'}`} icon={Flame} hint={streak > 0 ? "Keep it going!" : "Complete a task to start"} tone="amber" />
        <StatCard label="Study Time" value={`${Math.round(stats.minutes / 60)}h ${stats.minutes % 60}m`} icon={Clock} hint="Total logged time" tone="violet" />
        <StatCard label="Completed Topics" value={stats.mastered} icon={BookCheck} hint={`${stats.inProgress} in progress`} tone="emerald" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Weekly Progress</CardTitle>
              <CardDescription>Study minutes and completed tasks over the last 7 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ left: -10, right: 10, top: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gMin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                  <Area type="monotone" dataKey="minutes" name="Minutes" stroke="#3b82f6" fill="url(#gMin)" strokeWidth={2} />
                  <Area type="monotone" dataKey="tasks" name="Tasks done" stroke="#10b981" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current Stage</CardTitle>
            <CardDescription>Where you are in the roadmap</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentStage && currentStageProgress && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">{currentStage.title}</p>
                    <span className="text-sm text-muted-foreground">{currentStageProgress.pct}%</span>
                  </div>
                  <Progress value={currentStageProgress.pct} />
                  <p className="text-xs text-muted-foreground mt-2">{currentStageProgress.started}/{currentStageProgress.total} topics started ? {currentStageProgress.mastered} mastered</p>
                </div>
                <p className="text-sm text-muted-foreground">{currentStage.description}</p>
                <Link to="/roadmap"><Button variant="outline" className="w-full">Open roadmap <ArrowRight className="h-4 w-4 ml-2" /></Button></Link>
              </>
            )}
            <div className="pt-2 border-t space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2"><RotateCcw className="h-4 w-4" /> Revision due</span>
                <span className="font-semibold">{stats.revisionDue}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2"><Target className="h-4 w-4" /> DSA solved</span>
                <span className="font-semibold">{dsaSolved}{dsaTotal > 0 ? ` / ${dsaTotal}` : ''}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2"><FolderKanban className="h-4 w-4" /> Active projects</span>
                <span className="font-semibold">{activeProjects.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today's Tasks</CardTitle>
              <CardDescription>{completedToday}/{todaysTasks.length} completed</CardDescription>
            </div>
            <Link to="/planner" className="text-sm text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {todaysTasks.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center">No tasks for today. Plan your day.</p>}
            {todaysTasks.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center gap-3">
                <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${t.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-muted-foreground/30'}`}>
                  {t.completed && <CheckCircle2 className="h-3.5 w-3.5" />}
                </div>
                <span className={`text-sm flex-1 ${t.completed ? 'line-through text-muted-foreground' : ''}`}>{t.title}</span>
                <Badge variant={t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'muted'} className="capitalize">{t.priority}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Projects</CardTitle>
              <CardDescription>What you're building</CardDescription>
            </div>
            <Link to="/projects" className="text-sm text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeProjects.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center">No active projects yet.</p>}
            {activeProjects.slice(0, 3).map((p) => (
              <div key={p.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{p.title}</p>
                  <span className="text-xs text-muted-foreground">{p.progress}%</span>
                </div>
                <Progress value={p.progress} />
                <p className="text-xs text-muted-foreground">{p.status}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest actions</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.slice(0, 6).map((a) => (
                <div key={a.id} className="flex gap-3">
                  <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
                  <div>
                    <p className="text-sm">{a.message}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(a.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Roadmap Overview</CardTitle>
            <CardDescription>Progress across each learning stage</CardDescription>
          </div>
          <Link to="/roadmap"><Button variant="outline" size="sm">Full roadmap</Button></Link>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {allStages.slice(0, 6).map((s) => {
              const sp = stageProgress(s, topicProgress)
              return (
                <Link key={s.id} to={`/roadmap/${s.id}`} className="rounded-xl border p-4 hover:bg-accent/40 transition-colors block">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-sm">{s.title}</p>
                    <span className="text-xs text-muted-foreground">{sp.pct}%</span>
                  </div>
                  <Progress value={sp.pct} />
                  <p className="text-xs text-muted-foreground mt-2">{sp.mastered}/{sp.total} mastered</p>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
