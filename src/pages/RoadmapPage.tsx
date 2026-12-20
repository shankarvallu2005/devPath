import { Link } from 'react-router-dom'
import { ChevronRight, Clock, Layers } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/PageHeader'
import { allStages, stageProgress } from '@/data'
import { useAppStore } from '@/store/useAppStore'

export function RoadmapPage() {
  const { topicProgress } = useAppStore()
  const groups = [
    { name: 'Foundations', ids: ['computer-fundamentals','programming-fundamentals','git-github'] },
    { name: 'Frontend', ids: ['html','css','javascript','react'] },
    { name: 'Backend', ids: ['nodejs','express','api-auth','sql','mongodb'] },
    { name: 'Quality & Delivery', ids: ['testing','devops-cloud'] },
    { name: 'Advanced', ids: ['system-design','ai-engineering'] },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Learning Roadmap" description="Your end-to-end software engineering path. Track progress stage by stage." icon={Layers} />
      <div className="space-y-8">
        {groups.map((g) => {
          const stages = g.ids.map((id) => allStages.find((s) => s.id === id)).filter(Boolean) as typeof allStages
          if (stages.length === 0) return null
          return (
            <section key={g.name} className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{g.name}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {stages.map((stage) => {
                  const sp = stageProgress(stage, topicProgress)
                  return (
                    <Link key={stage.id} to={`/roadmap/${stage.id}`} className="block group">
                      <Card className="h-full transition-all hover:shadow-md hover:border-primary/30">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <CardTitle className="text-base group-hover:text-primary transition-colors">{stage.title}</CardTitle>
                              <CardDescription className="mt-1 line-clamp-2">{stage.description}</CardDescription>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary shrink-0 mt-0.5" />
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">{sp.mastered}/{sp.total} mastered</span>
                            <span className="font-medium">{sp.pct}%</span>
                          </div>
                          <Progress value={sp.pct} />
                          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{stage.estimatedHours}h</span>
                            <Badge variant={stage.difficulty === 'Beginner' ? 'success' : stage.difficulty === 'Intermediate' ? 'warning' : 'danger'} className="text-[10px]">{stage.difficulty}</Badge>
                            <span>{sp.started} started</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
