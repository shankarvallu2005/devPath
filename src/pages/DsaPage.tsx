import { useMemo, useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { PageHeader, StatCard } from '@/components/shared/PageHeader'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/utils'

export function DsaPage() {
  const { dsa, addDsaProblem, toggleDsaProblem, deleteDsaProblem, updateDsaTopic } = useAppStore()
  const [openId, setOpenId] = useState<string | null>(dsa[0]?.id ?? null)
  const [draft, setDraft] = useState({ title: '', difficulty: 'Easy' as 'Easy'|'Medium'|'Hard', link: '', notes: '' })

  const totals = useMemo(() => {
    let solved = 0, easy = 0, medium = 0, hard = 0, total = 0
    dsa.forEach((t) => t.problems.forEach((p) => { total++; if (p.solved) { solved++; if (p.difficulty==='Easy') easy++; if (p.difficulty==='Medium') medium++; if (p.difficulty==='Hard') hard++; } }))
    return { solved, total, easy, medium, hard }
  }, [dsa])

  const submit = (topicId: string) => {
    if (!draft.title.trim()) return
    addDsaProblem(topicId, { title: draft.title.trim(), difficulty: draft.difficulty, solved: false, notes: draft.notes, link: draft.link })
    setDraft({ title: '', difficulty: 'Easy', link: '', notes: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="DSA Tracker" description="Build problem-solving depth by tracking concepts, problems, and revision." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Solved" value={totals.solved} icon={Plus} tone="emerald" hint={`${totals.total} logged`} />
        <StatCard label="Easy" value={totals.easy} icon={Plus} tone="primary" />
        <StatCard label="Medium" value={totals.medium} icon={Plus} tone="amber" />
        <StatCard label="Hard" value={totals.hard} icon={Plus} tone="rose" />
        <StatCard label="Coverage" value={`${dsa.filter(t=>t.conceptProgress>=80).length}/${dsa.length}`} icon={Plus} tone="violet" hint="Topics >= 80%" />
      </div>

      <div className="space-y-3">
        {dsa.map((topic) => {
          const solved = topic.problems.filter((p) => p.solved).length
          const total = topic.problems.length
          const isOpen = openId === topic.id
          return (
            <Card key={topic.id}>
              <button type="button" aria-expanded={isOpen} className="w-full text-left p-5 flex items-center gap-4" onClick={() => setOpenId(isOpen ? null : topic.id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{topic.name}</p>
                    <Badge variant="muted">{solved}/{total} solved</Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={topic.conceptProgress} className="flex-1" />
                    <span className="text-xs text-muted-foreground w-10 text-right">{topic.conceptProgress}%</span>
                  </div>
                </div>
                {isOpen ? <ChevronDown className="h-5 w-5 text-muted-foreground" /> : <ChevronRight className="h-5 w-5 text-muted-foreground" />}
              </button>

              {isOpen && (
                <CardContent className="pt-0 space-y-5 border-t">
                  <div className="grid gap-4 md:grid-cols-2 pt-5">
                    <div>
                      <label className="text-sm font-medium">Concept progress ({topic.conceptProgress}%)</label>
                      <input type="range" min={0} max={100} aria-label={`${topic.name} concept progress`} value={topic.conceptProgress} onChange={(e) => updateDsaTopic(topic.id, { conceptProgress: Number(e.target.value) })} className="mt-3 w-full" />
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => updateDsaTopic(topic.id, { lastRevisedAt: new Date().toISOString() })}><RotateCcw className="h-4 w-4 mr-1" />Mark revised</Button>
                        {topic.lastRevisedAt && <span className="text-xs text-muted-foreground self-center">Last revised: {new Date(topic.lastRevisedAt).toLocaleDateString()}</span>}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Notes / mistakes</label>
                      <Textarea className="mt-1.5 min-h-[100px]" value={topic.notes} onChange={(e) => updateDsaTopic(topic.id, { notes: e.target.value })} placeholder="Patterns, mistakes, things to remember..." />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-medium">Log a problem</p>
                    <div className="grid gap-3 md:grid-cols-[1fr_140px_1fr_auto]">
                      <Input placeholder="Problem title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                      <select aria-label="Problem difficulty" value={draft.difficulty} onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as 'Easy' | 'Medium' | 'Hard' })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
                        <option>Easy</option><option>Medium</option><option>Hard</option>
                      </select>
                      <Input placeholder="Link (optional)" value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} />
                      <Button onClick={() => submit(topic.id)}><Plus className="h-4 w-4 mr-2" />Add</Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {topic.problems.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-lg">No problems logged yet.</p>}
                    {topic.problems.map((p) => (
                      <div key={p.id} className="flex items-center gap-3 rounded-lg border p-3">
                        <button type="button" aria-label={p.solved ? 'Mark problem unsolved' : 'Mark problem solved'} aria-pressed={p.solved} onClick={() => toggleDsaProblem(topic.id, p.id)} className={cn('h-5 w-5 rounded border flex items-center justify-center shrink-0', p.solved ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-muted-foreground/30')}>
                          {p.solved && <span className="text-xs" aria-hidden="true">?</span>}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className={cn('text-sm font-medium', p.solved && 'line-through text-muted-foreground')}>{p.title}</p>
                          <p className="text-xs text-muted-foreground">{p.date}{p.link ? ' ? ' : ''}{p.link && <a href={p.link} target="_blank" rel="noreferrer noopener" className="text-primary hover:underline">link</a>}</p>
                        </div>
                        <Badge variant={p.difficulty === 'Easy' ? 'success' : p.difficulty === 'Medium' ? 'warning' : 'danger'}>{p.difficulty}</Badge>
                        <Button variant="ghost" size="icon" aria-label="Delete problem" onClick={() => deleteDsaProblem(topic.id, p.id)}><Trash2 className="h-4 w-4 text-muted-foreground" /></Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
