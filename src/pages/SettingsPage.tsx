import { Download, Upload, RotateCcw, Moon, Sun, User, Target } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { PageHeader } from '@/components/shared/PageHeader'
import { useThemeStore } from '@/store/useThemeStore'
import { useAppStore } from '@/store/useAppStore'
import { useRef, useState } from 'react'

export function SettingsPage() {
  const { theme, setTheme } = useThemeStore()
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const resetProgress = useAppStore((s) => s.resetProgress)
  const importState = useAppStore((s) => s.importState)
  const topicProgress = useAppStore((s) => s.topicProgress)
  const plannerTasks = useAppStore((s) => s.plannerTasks)
  const projects = useAppStore((s) => s.projects)
  const dsa = useAppStore((s) => s.dsa)
  const notes = useAppStore((s) => s.notes)
  const activities = useAppStore((s) => s.activities)
  const studySessions = useAppStore((s) => s.studySessions)
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')

  const exportData = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      theme,
      state: {
        topicProgress,
        plannerTasks,
        projects,
        dsa,
        notes,
        activities,
        studySessions,
        settings,
      },
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `devpath-backup-${new Date().toISOString().slice(0,10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMessage('Exported successfully.')
  }

  const importData = async (file: File) => {
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      const state = data.state ?? data
      if (state && typeof state === 'object') {
        const ok = importState(state)
        if (ok) {
          if (data.theme === 'dark' || data.theme === 'light') setTheme(data.theme)
          setMessage('Import successful.')
        } else {
          setMessage('Invalid backup file format.')
        }
      } else {
        setMessage('Invalid file format.')
      }
    } catch {
      setMessage('Could not import file. Make sure it is a valid DevPath backup.')
    }
  }

  const handleReset = () => {
    if (confirm('Reset all progress, tasks, projects, notes, and DSA logs? This cannot be undone.')) {
      resetProgress()
      setMessage('Progress has been reset.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Personalize DevPath and manage your data." />

      {message && <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">{message}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Profile</CardTitle>
            <CardDescription>How DevPath refers to you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Display name</Label>
              <Input id="name" className="mt-1.5" value={settings.name} onChange={(e) => updateSettings({ name: e.target.value })} placeholder="Your name" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="daily">Daily goal (minutes)</Label>
                <Input id="daily" type="number" min={5} step={5} className="mt-1.5" value={settings.dailyGoalMinutes} onChange={(e) => updateSettings({ dailyGoalMinutes: Number(e.target.value) })} />
              </div>
              <div>
                <Label htmlFor="weekly">Weekly goal (hours)</Label>
                <Input id="weekly" type="number" min={1} step={1} className="mt-1.5" value={settings.weeklyGoalHours} onChange={(e) => updateSettings({ weeklyGoalHours: Number(e.target.value) })} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">{theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}Appearance</CardTitle>
            <CardDescription>Choose how DevPath looks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium text-sm">Dark mode</p>
                <p className="text-xs text-muted-foreground">Switch between light and dark themes.</p>
              </div>
              <Switch checked={theme === 'dark'} onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} />
            </div>
            <div className="flex gap-2">
              <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')} className="flex-1"><Sun className="h-4 w-4 mr-2" />Light</Button>
              <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')} className="flex-1"><Moon className="h-4 w-4 mr-2" />Dark</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" />Data</CardTitle>
            <CardDescription>Export a backup or import it on another device. Data is stored locally in your browser.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" onClick={exportData} className="flex-1"><Download className="h-4 w-4 mr-2" />Export data</Button>
              <Button variant="outline" onClick={() => fileRef.current?.click()} className="flex-1"><Upload className="h-4 w-4 mr-2" />Import data</Button>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = '' }} />
            </div>
            <Separator />
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <p className="font-medium text-sm">Reset progress</p>
              <p className="text-xs text-muted-foreground mt-1 mb-3">Clears topics progress, tasks, sessions, projects, notes, and DSA logs. This cannot be undone.</p>
              <Button variant="destructive" onClick={handleReset}><RotateCcw className="h-4 w-4 mr-2" />Reset all progress</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>About DevPath</CardTitle>
            <CardDescription>Your personal software engineering learning platform.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>DevPath helps you track your journey from fundamentals to advanced engineering with a structured roadmap, daily planning, DSA tracking, project management, notes, and analytics.</p>
            <div className="rounded-lg bg-muted/50 p-4 space-y-1">
              <p><span className="font-medium text-foreground">Stack:</span> React, TypeScript, Vite, Tailwind CSS, Zustand, Recharts</p>
              <p><span className="font-medium text-foreground">Storage:</span> Local browser storage (export backups regularly)</p>
              <p><span className="font-medium text-foreground">Version:</span> 1.0.0</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
