import { useMemo, useState } from 'react'
import { Plus, Trash2, Pin, PinOff, Search, Tag } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader, EmptyState } from '@/components/shared/PageHeader'
import { useAppStore } from '@/store/useAppStore'
import { cn, formatDate } from '@/utils'

export function NotesPage() {
  const { notes, addNote, updateNote, deleteNote } = useAppStore()
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<string | null>(notes[0]?.id ?? null)
  const [preview, setPreview] = useState(true)

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    const list = [...notes].sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || (b.updatedAt.localeCompare(a.updatedAt)))
    if (!q) return list
    return list.filter((n) => (n.title + ' ' + n.content + ' ' + n.tags.join(' ')).toLowerCase().includes(q))
  }, [notes, query])

  const active = notes.find((n) => n.id === activeId) ?? filtered[0] ?? null

  const create = () => {
    addNote({ title: 'Untitled note', content: '# New note\n\nStart writing...', tags: [], pinned: false })
    // after add, newest is first; select it on next tick
    setTimeout(() => {
      const latest = useAppStore.getState().notes[0]
      if (latest) setActiveId(latest.id)
    }, 0)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Notes" description="Capture concepts, snippets, and learnings in Markdown." action={<Button onClick={create}><Plus className="h-4 w-4 mr-2" />New note</Button>} />

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes..." className="pl-9" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[70vh] overflow-y-auto">
            {filtered.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">No notes found.</p>}
            {filtered.map((n) => (
              <button key={n.id} onClick={() => setActiveId(n.id)} className={cn('w-full text-left rounded-xl border p-3 transition-colors', active?.id === n.id ? 'border-primary bg-primary/5' : 'hover:bg-accent/50')}>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm truncate">{n.title || 'Untitled'}</p>
                  {n.pinned && <Pin className="h-3.5 w-3.5 text-primary shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{n.content.replace(/[#*\-|>[\]`]/g, ' ').trim().slice(0, 80) || 'Empty note'}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {n.tags.slice(0,3).map((t) => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">#{t}</span>)}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="min-w-0">
          {!active ? (
            <EmptyState icon={Plus} title="No note selected" description="Create a note to start writing." action={<Button onClick={create}>Create note</Button>} />
          ) : (
            <Card className="min-w-0">
              <CardHeader className="space-y-4 border-b">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <Input
                    value={active.title}
                    onChange={(e) => updateNote(active.id, { title: e.target.value })}
                    className="text-lg font-semibold border-transparent px-0 h-auto shadow-none focus-visible:ring-0 rounded-none bg-transparent"
                    placeholder="Note title"
                    aria-label="Note title"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => setPreview((p) => !p)}>{preview ? 'Edit' : 'Preview'}</Button>
                    <Button variant="ghost" size="icon" onClick={() => updateNote(active.id, { pinned: !active.pinned })} aria-label="Pin note">
                      {active.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => { deleteNote(active.id); setActiveId(null) }} aria-label="Delete note">
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                  <div className="flex items-center gap-2 flex-1">
                    <Tag className="h-4 w-4 text-muted-foreground" />
                    <Input
                      value={active.tags.join(', ')}
                      onChange={(e) => updateNote(active.id, { tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                      placeholder="Tags (comma separated)"
                      className="h-9"
                      aria-label="Tags"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Updated {formatDate(active.updatedAt)}</p>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {preview ? (
                  <div className="grid md:grid-cols-2 min-h-[420px] divide-y md:divide-y-0 md:divide-x">
                    <div className="p-4">
                      <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Editor</p>
                      <Textarea
                        value={active.content}
                        onChange={(e) => updateNote(active.id, { content: e.target.value })}
                        className="min-h-[420px] font-mono text-sm border-0 shadow-none focus-visible:ring-0 p-0 resize-none"
                        placeholder="Write markdown..."
                        aria-label="Note content markdown"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Preview</p>
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-semibold prose-pre:bg-muted prose-pre:border prose-pre:rounded-lg prose-code:before:content-none prose-code:after:content-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{active.content || '*Nothing to preview*'}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4">
                    <Textarea
                      value={active.content}
                      onChange={(e) => updateNote(active.id, { content: e.target.value })}
                      className="min-h-[480px] font-mono text-sm"
                      placeholder="Write markdown..."
                      aria-label="Note content markdown"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
