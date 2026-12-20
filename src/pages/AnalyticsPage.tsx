import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PageHeader, StatCard } from '@/components/shared/PageHeader'
import { useAppStore } from '@/store/useAppStore'
import { allTopics, allStages, stageProgress } from '@/data'
import { Clock, BookCheck, Code2, FolderKanban } from 'lucide-react'

function localDateKey(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function AnalyticsPage() {
  const { topicProgress, studySessions, plannerTasks, dsa, projects } = useAppStore()

  const overview = useMemo(() => {
    const mastered = allTopics.filter(t => (topicProgress[t.id]?.status ?? 'Not Started') === 'Mastered').length
    // prefer studySessions as source of truth for time tracking
    const sessionMinutes = studySessions.reduce((a,s)=>a+s.minutes,0)
    const solved = dsa.reduce((a,t)=>a+t.problems.filter(p=>p.solved).length,0)
    const completedProjects = projects.filter(p=>p.status==='Completed').length
    return { mastered, minutes: sessionMinutes, solved, completedProjects }
  }, [topicProgress, studySessions, dsa, projects])

  const [base] = useState(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  })
  const weekly = useMemo(() => {
    const days: { name: string; minutes: number; tasks: number }[] = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(base); d.setDate(base.getDate() - i)
      const key = localDateKey(d)
      const minutes = studySessions.filter((s) => s.date === key).reduce((a, b) => a + b.minutes, 0)
      const tasks = plannerTasks.filter((t) => t.date === key && t.completed).length
      days.push({ name: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), minutes, tasks })
    }
    return days
  }, [studySessions, plannerTasks, base])

  const stageData = useMemo(() => allStages.map((s) => {
    const sp = stageProgress(s, topicProgress)
    return { name: s.title.length > 14 ? s.title.slice(0, 14) + '…' : s.title, progress: sp.pct }
  }), [topicProgress])

  const statusData = useMemo(() => {
    const counts: Record<string, number> = { 'Not Started': 0, Learning: 0, Practicing: 0, 'Can Explain': 0, Mastered: 0 }
    allTopics.forEach((t) => { const s = topicProgress[t.id]?.status ?? 'Not Started'; counts[s] = (counts[s] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [topicProgress])

  const dsaData = useMemo(() => dsa.filter(t=>t.problems.length>0 || t.conceptProgress>0).slice(0,10).map(t => ({
    name: t.name.length > 10 ? t.name.slice(0,10)+'…' : t.name,
    solved: t.problems.filter(p=>p.solved).length,
    total: t.problems.length,
    concept: t.conceptProgress,
  })), [dsa])

  const projectData = useMemo(() => projects.map(p => ({ name: p.title.length > 16 ? p.title.slice(0,16)+'…' : p.title, progress: p.progress })), [projects])

  const statusColors: Record<string,string> = { 'Not Started':'#94a3b8', Learning:'#3b82f6', Practicing:'#f59e0b', 'Can Explain':'#8b5cf6', Mastered:'#10b981' }

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="See how your learning is compounding over time." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Study time" value={`${Math.floor(overview.minutes/60)}h ${overview.minutes%60}m`} icon={Clock} tone="primary" hint="From logged sessions" />
        <StatCard label="Topics mastered" value={overview.mastered} icon={BookCheck} tone="emerald" hint={`of ${allTopics.length}`} />
        <StatCard label="DSA solved" value={overview.solved} icon={Code2} tone="violet" />
        <StatCard label="Projects completed" value={overview.completedProjects} icon={FolderKanban} tone="amber" hint={`of ${projects.length}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Study minutes (last 14 days)</CardTitle><CardDescription>Daily logged study time</CardDescription></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval={1} />
                  <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                  <Bar dataKey="minutes" name="Minutes" fill="#3b82f6" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Topic status distribution</CardTitle><CardDescription>Where all topics stand</CardDescription></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={3}>
                    {statusData.map((entry) => <Cell key={entry.name} fill={statusColors[entry.name]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Progress by stage</CardTitle><CardDescription>Completion percentage per roadmap stage</CardDescription></CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" domain={[0,100]} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                  <Bar dataKey="progress" name="Progress %" fill="#10b981" radius={[0,6,6,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>DSA progress</CardTitle><CardDescription>Solved problems and concept progress (active topics)</CardDescription></CardHeader>
          <CardContent>
            <div className="h-80">
              {dsaData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Log DSA problems to see charts here.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dsaData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                    <Legend />
                    <Line type="monotone" dataKey="solved" name="Solved" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="concept" name="Concept %" stroke="#8b5cf6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Project progress</CardTitle><CardDescription>How your projects are moving</CardDescription></CardHeader>
        <CardContent>
          <div className="h-72">
            {projectData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No projects yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0,100]} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }} />
                  <Bar dataKey="progress" name="Progress %" fill="#f59e0b" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
