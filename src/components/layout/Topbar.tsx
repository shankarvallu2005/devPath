import { Menu, Search, Moon, Sun, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useThemeStore } from '@/store/useThemeStore'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle } = useThemeStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 backdrop-blur-xl px-4 md:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </Button>
      <div className="flex-1 max-w-xl">
        <form onSubmit={(e) => { e.preventDefault(); const value = q.trim(); if (value) navigate('/topics?q=' + encodeURIComponent(value)) }} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search topics, projects, notes..."
            aria-label="Search topics"
            className="pl-9 bg-muted/40 border-transparent focus:border-input focus:bg-background"
          />
        </form>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={() => navigate('/planner')} aria-label="Notifications" className="hidden sm:inline-flex">
          <Bell className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        <div className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
          D
        </div>
      </div>
    </header>
  )
}
