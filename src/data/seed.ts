import type { DsaTopic, Project, Note } from '@/types'
import { uid } from '@/utils'

export const defaultDsaTopics: DsaTopic[] = [
  'Arrays','Strings','Hash Maps','Two Pointers','Sliding Window','Binary Search','Stack','Queue',
  'Linked List','Trees','BST','Heap','Trie','Graphs','Greedy','Backtracking','Dynamic Programming'
].map((name) => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
  conceptProgress: 0,
  problems: [],
  notes: '',
  lastRevisedAt: null,
}))

export const sampleProjects: Project[] = [
  {
    id: uid('proj'),
    title: 'Personal Portfolio',
    description: 'A responsive portfolio site to showcase projects, skills, and blog posts.',
    techStack: ['React', 'TypeScript', 'Tailwind', 'Vite'],
    status: 'Frontend',
    progress: 45,
    githubUrl: '',
    liveUrl: '',
    notes: 'Focus on clean layout and fast load times.',
    createdAt: new Date().toISOString(),
    targetDate: null,
  },
  {
    id: uid('proj'),
    title: 'DevPath Tracker',
    description: 'This learning tracker app — build it end-to-end as a capstone project.',
    techStack: ['React', 'Zustand', 'Recharts', 'Tailwind'],
    status: 'Planning',
    progress: 15,
    githubUrl: '',
    liveUrl: '',
    notes: 'Ship MVP, then iterate with real backend.',
    createdAt: new Date().toISOString(),
    targetDate: null,
  },
]

export const sampleNotes: Note[] = [
  {
    id: uid('note'),
    title: 'How to learn effectively',
    content: "# Learning Notes\n\n- Build small projects while learning concepts.\n- Revisit topics after 2 days, 7 days, and 21 days.\n- Explain concepts in your own words.\n\n```js\n// Active recall > passive reading\nconst learn = (topic) => build(topic) && teach(topic);\n```",
    tags: ['meta', 'learning'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: true,
  },
  {
    id: uid('note'),
    title: 'JavaScript reminders',
    content: "## JS\n\n- === over ==\n- Understand closures & the event loop\n- Prefer pure functions\n\n| Concept | Why |\n|---|---|\n| Closures | State encapsulation |\n| Promises | Async composition |",
    tags: ['javascript'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: false,
  },
]
