import { useState } from 'react'
import { Plus, Trash2, ExternalLink, GitBranch } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PageHeader, EmptyState } from '@/components/shared/PageHeader'
import { useAppStore } from '@/store/useAppStore'
import { PROJECT_STATUSES } from '@/constants'
import type { Project, ProjectStatus } from '@/types'

const statusColors: Record<ProjectStatus, 'muted' | 'info' | 'violet' | 'warning' | 'success'> = {
  Planning: 'muted', Design: 'info', Frontend: 'violet', Backend: 'warning', Database: 'info', Auth: 'warning', Testing: 'info', Deployment: 'success', Completed: 'success',
}

export function ProjectsPage() {
  const { projects, addProject, updateProject, deleteProject } = useAppStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [form, setForm] = useState({ title: '', description: '', techStack: '', githubUrl: '', liveUrl: '', notes: '', status: 'Planning' as ProjectStatus, progress: 0 })

  const openNew = () => { setEditing(null); setForm({ title: '', description: '', techStack: '', githubUrl: '', liveUrl: '', notes: '', status: 'Planning', progress: 0 }); setOpen(true) }
  const openEdit = (p: Project) => { setEditing(p); setForm({ title: p.title, description: p.description, techStack: p.techStack.join(', '), githubUrl: p.githubUrl, liveUrl: p.liveUrl, notes: p.notes, status: p.status, progress: p.progress }); setOpen(true) }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const payload = {
      ...form,
      title: form.title.trim(),
      techStack: form.techStack.split(',').map((s) => s.trim()).filter(Boolean),
      progress: Math.min(100, Math.max(0, Math.round(form.progress))),
      targetDate: editing?.targetDate ?? null,
    }
    if (editing) updateProject(editing.id, payload)
    else addProject(payload)
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Projects" description="Track what you're building from idea to deployment." action={<Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />New project</Button>} />

      {projects.length === 0 ? (
        <EmptyState icon={Plus} title="No projects yet" description="Create a project to track progress across planning, build, and deployment." action={<Button onClick={openNew}>Create project</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">{p.title}</CardTitle>
                    <CardDescription className="mt-1 line-clamp-2">{p.description}</CardDescription>
                  </div>
                  <Badge variant={statusColors[p.status]}>{p.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{p.progress}%</span>
                  </div>
                  <Progress value={p.progress} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.techStack.map((t) => <span key={t} className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">{t}</span>)}
                </div>
                <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer noopener" className="text-muted-foreground hover:text-foreground" aria-label="Open GitHub repository"><GitBranch className="h-4 w-4" /></a>}
                    {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer noopener" className="text-muted-foreground hover:text-foreground" aria-label="Open live demo"><ExternalLink className="h-4 w-4" /></a>}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(p)}>Edit</Button>
                    <Button size="sm" variant="ghost" aria-label="Delete project" onClick={() => deleteProject(p.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit project' : 'New project'}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div><label className="text-sm font-medium" htmlFor="project-title">Title</label><Input id="project-title" className="mt-1.5" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} required /></div>
            <div><label className="text-sm font-medium" htmlFor="project-description">Description</label><Textarea id="project-description" className="mt-1.5" value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-sm font-medium" htmlFor="project-status">Status</label>
                <select id="project-status" className="mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={form.status} onChange={(e)=>setForm({...form, status:e.target.value as ProjectStatus})}>
                  {PROJECT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div><label className="text-sm font-medium" htmlFor="project-progress">Progress ({form.progress}%)</label><input id="project-progress" type="range" min={0} max={100} value={form.progress} onChange={(e)=>setForm({...form, progress:Number(e.target.value)})} className="mt-3 w-full" /></div>
            </div>
            <div><label className="text-sm font-medium" htmlFor="project-stack">Tech stack (comma separated)</label><Input id="project-stack" className="mt-1.5" value={form.techStack} onChange={(e)=>setForm({...form, techStack:e.target.value})} placeholder="React, Node.js, PostgreSQL" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="text-sm font-medium" htmlFor="project-github">GitHub URL</label><Input id="project-github" className="mt-1.5" value={form.githubUrl} onChange={(e)=>setForm({...form, githubUrl:e.target.value})} placeholder="https://github.com/..." /></div>
              <div><label className="text-sm font-medium" htmlFor="project-live">Live demo URL</label><Input id="project-live" className="mt-1.5" value={form.liveUrl} onChange={(e)=>setForm({...form, liveUrl:e.target.value})} placeholder="https://..." /></div>
            </div>
            <div><label className="text-sm font-medium" htmlFor="project-notes">Notes</label><Textarea id="project-notes" className="mt-1.5" value={form.notes} onChange={(e)=>setForm({...form, notes:e.target.value})} /></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
              <Button type="submit">{editing ? 'Save changes' : 'Create project'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
