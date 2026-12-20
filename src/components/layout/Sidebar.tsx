import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Map, CalendarCheck, BookOpen, FolderKanban, Code2, NotebookPen, MessageSquareQuote, ChartColumn, Settings, GraduationCap, X } from 'lucide-react'
import { cn } from '@/utils'
import { Button } from '@/components/ui/button'

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard, Map, CalendarCheck, BookOpen, FolderKanban, Code2, NotebookPen, MessageSquareQuote, ChartColumn, Settings,
}

const navItems = [
  { to: '/', label: 'Dashboard', icon: 'LayoutDashboard' },
  { to: '/roadmap', label: 'Learning Roadmap', icon: 'Map' },
  { to: '/planner', label: 'Daily Planner', icon: 'CalendarCheck' },
  { to: '/topics', label: 'Topics', icon: 'BookOpen' },
  { to: '/projects', label: 'Projects', icon: 'FolderKanban' },
  { to: '/dsa', label: 'DSA Tracker', icon: 'Code2' },
  { to: '/notes', label: 'Notes', icon: 'NotebookPen' },
  { to: '/interview', label: 'Interview Prep', icon: 'MessageSquareQuote' },
  { to: '/analytics', label: 'Analytics', icon: 'ChartColumn' },
  { to: '/settings', label: 'Settings', icon: 'Settings' },
]

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation()
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden" onClick={onClose} />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-sidebar/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex h-16 items-center justify-between px-5 border-b">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold tracking-tight">DevPath</p>
              <p className="text-[11px] text-muted-foreground -mt-0.5">Learn. Build. Ship.</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = icons[item.icon]
            const active = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="border-t p-4">
          <div className="rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 border border-primary/10">
            <p className="text-sm font-semibold">Keep the streak alive</p>
            <p className="text-xs text-muted-foreground mt-1">Small daily progress compounds into mastery.</p>
          </div>
        </div>
      </aside>
    </>
  )
}
