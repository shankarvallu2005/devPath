import { useState } from 'react'
import { Plus, Trash2, CheckCircle2, Circle, ChevronDown, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/PageHeader'
import { cn, uid } from '@/utils'

interface QA { id: string; question: string; answer: string; done: boolean; category: string }

const defaultQAs: QA[] = [
  { id: uid('qa'), category: 'JavaScript', question: 'What is a closure?', answer: 'A closure is a function that retains access to its lexical scope even when executed outside that scope.', done: false },
  { id: uid('qa'), category: 'JavaScript', question: 'Explain the event loop.', answer: 'The event loop checks the call stack and task queues, pushing callbacks onto the stack when it is empty, enabling non-blocking async behavior.', done: false },
  { id: uid('qa'), category: 'React', question: 'What is the difference between state and props?', answer: 'Props are read-only inputs passed from parent to child; state is local, mutable data owned by a component that triggers re-renders.', done: false },
  { id: uid('qa'), category: 'React', question: 'When would you use useEffect?', answer: 'To synchronize a component with an external system: fetching data, subscriptions, timers, or manual DOM work. Avoid it for derived state.', done: false },
  { id: uid('qa'), category: 'Web', question: 'What happens when you type a URL in the browser?', answer: 'DNS lookup, TCP/TLS connection, HTTP request, server response, browser parses HTML/CSS/JS, builds DOM/CSSOM, renders, runs JS.', done: false },
  { id: uid('qa'), category: 'DSA', question: 'How do you choose a data structure?', answer: 'Based on required operations and their frequency: lookup, insert, delete, order, memory. Match operation complexity to constraints.', done: false },
]

const STORAGE_KEY = 'devpath-interview'

function loadQAs(): QA[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultQAs
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as QA[]
  } catch {
    // ignore corrupted local data
  }
  return defaultQAs
}
function saveQAs(qas: QA[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(qas)) } catch { /* ignore quota/privacy errors */ }
}

export function InterviewPrepPage() {
  const [qas, setQas] = useState<QA[]>(loadQAs)
  const [openId, setOpenId] = useState<string | null>(qas[0]?.id ?? null)
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState({ category: 'General', question: '', answer: '' })

  const persist = (next: QA[]) => { setQas(next); saveQAs(next) }
  const categories = ['All', ...Array.from(new Set(qas.map(q => q.category)))]
  const filtered = filter === 'All' ? qas : qas.filter(q => q.category === filter)
  const done = qas.filter(q => q.done).length

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.question.trim()) return
    persist([{ id: uid('qa'), category: form.category.trim() || 'General', question: form.question.trim(), answer: form.answer.trim(), done: false }, ...qas])
    setForm({ ...form, question: '', answer: '' })
  }
  const toggle = (id: string) => persist(qas.map(q => q.id === id ? { ...q, done: !q.done } : q))
  const remove = (id: string) => persist(qas.filter(q => q.id !== id))
  const update = (id: string, patch: Partial<QA>) => persist(qas.map(q => q.id === id ? { ...q, ...patch } : q))

  return (
    <div className="space-y-6">
      <PageHeader title="Interview Prep" description="Practice explaining concepts clearly. Add your own questions and model answers." />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total questions</p><p className="text-2xl font-bold mt-1">{qas.length}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Prepared</p><p className="text-2xl font-bold mt-1 text-emerald-600">{done}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Remaining</p><p className="text-2xl font-bold mt-1">{qas.length - done}</p></CardContent></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setFilter(c)} className={cn('rounded-full px-3 py-1.5 text-xs font-medium border transition-colors', filter === c ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent text-muted-foreground')}>{c}</button>
            ))}
          </div>
          <div className="space-y-3">
            {filtered.map((q) => {
              const isOpen = openId === q.id
              return (
                <Card key={q.id}>
                  <div className="p-4 flex items-start gap-3">
                    <button type="button" onClick={() => toggle(q.id)} className="mt-0.5 shrink-0" aria-label={q.done ? 'Mark as not prepared' : 'Mark as prepared'} aria-pressed={q.done}>
                      {q.done ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <button type="button" className="text-left w-full" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : q.id)}>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="muted">{q.category}</Badge>
                          <p className={cn('font-medium', q.done && 'line-through text-muted-foreground')}>{q.question}</p>
                        </div>
                      </button>
                      {isOpen && (
                        <div className="mt-3 space-y-3">
                          <Textarea value={q.answer} onChange={(e) => update(q.id, { answer: e.target.value })} placeholder="Write your answer..." className="min-h-[120px]" />
                          <p className="text-xs text-muted-foreground">Tip: answer out loud, then refine this written version.</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" aria-label={isOpen ? 'Collapse answer' : 'Expand answer'} onClick={() => setOpenId(isOpen ? null : q.id)}>{isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</Button>
                      <Button variant="ghost" size="icon" aria-label="Delete question" onClick={() => remove(q.id)}><Trash2 className="h-4 w-4 text-muted-foreground" /></Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Add question</CardTitle>
            <CardDescription>Capture questions you want to master.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={add} className="space-y-3">
              <div><label className="text-sm font-medium" htmlFor="qa-category">Category</label><Input id="qa-category" className="mt-1.5" value={form.category} onChange={(e)=>setForm({...form, category:e.target.value})} placeholder="e.g. React" /></div>
              <div><label className="text-sm font-medium" htmlFor="qa-question">Question</label><Textarea id="qa-question" className="mt-1.5" value={form.question} onChange={(e)=>setForm({...form, question:e.target.value})} placeholder="What is..." required /></div>
              <div><label className="text-sm font-medium" htmlFor="qa-answer">Your answer (optional)</label><Textarea id="qa-answer" className="mt-1.5" value={form.answer} onChange={(e)=>setForm({...form, answer:e.target.value})} placeholder="Explain in your own words..." /></div>
              <Button type="submit" className="w-full"><Plus className="h-4 w-4 mr-2" />Add question</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
