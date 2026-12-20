export const STATUS_OPTIONS = ['Not Started','Learning','Practicing','Can Explain','Mastered'] as const

export const DSA_TOPICS = [
  'Arrays','Strings','Hash Maps','Two Pointers','Sliding Window','Binary Search','Stack','Queue',
  'Linked List','Trees','BST','Heap','Trie','Graphs','Greedy','Backtracking','Dynamic Programming'
] as const

export const PROJECT_STATUSES = ['Planning','Design','Frontend','Backend','Database','Auth','Testing','Deployment','Completed'] as const

export const NAV_ITEMS = [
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
] as const
