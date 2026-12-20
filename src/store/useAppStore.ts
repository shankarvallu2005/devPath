import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppState, TopicStatus, PlannerTask, Project, DsaTopic, DsaProblemLog, Note, Activity, StudySession, UserSettings } from '@/types'
import { defaultDsaTopics, sampleProjects, sampleNotes } from '@/data/seed'
import { uid, todayISO, clamp } from '@/utils'

interface Actions {
  updateTopicProgress: (topicId: string, patch: Partial<AppState['topicProgress'][string]>) => void
  markTopicStatus: (topicId: string, status: TopicStatus, title?: string) => void
  logRevision: (topicId: string, title?: string) => void
  addStudySession: (session: Omit<StudySession, 'id'>) => void

  addTask: (task: Omit<PlannerTask, 'id' | 'createdAt'>) => void
  updateTask: (id: string, patch: Partial<PlannerTask>) => void
  deleteTask: (id: string) => void
  toggleTask: (id: string) => void

  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void

  addDsaProblem: (topicId: string, problem: Omit<DsaProblemLog, 'id' | 'date'>) => void
  toggleDsaProblem: (topicId: string, problemId: string) => void
  deleteDsaProblem: (topicId: string, problemId: string) => void
  updateDsaTopic: (topicId: string, patch: Partial<Pick<DsaTopic, 'notes' | 'conceptProgress' | 'lastRevisedAt'>>) => void

  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'content' | 'tags' | 'pinned'>>) => void
  deleteNote: (id: string) => void

  addActivity: (activity: Omit<Activity, 'id' | 'at'>) => void
  updateSettings: (patch: Partial<UserSettings>) => void
  importState: (data: unknown) => boolean
  resetProgress: () => void
}

const VALID_STATUSES = new Set(['Not Started', 'Learning', 'Practicing', 'Can Explain', 'Mastered'])
const VALID_PRIORITIES = new Set(['low', 'medium', 'high'])
const VALID_PROJECT_STATUSES = new Set(['Planning', 'Design', 'Frontend', 'Backend', 'Database', 'Auth', 'Testing', 'Deployment', 'Completed'])
const VALID_DSA_DIFFICULTY = new Set(['Easy', 'Medium', 'Hard'])

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}
function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}
function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}
function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}
function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
}

function sanitizeState(data: unknown): Partial<AppState> | null {
  const root = asObject(data)
  if (!root) return null

  const topicProgress: AppState['topicProgress'] = {}
  const rawProgress = asObject(root.topicProgress)
  if (rawProgress) {
    for (const [topicId, raw] of Object.entries(rawProgress)) {
      const p = asObject(raw)
      if (!p) continue
      const status = VALID_STATUSES.has(asString(p.status)) ? (p.status as TopicStatus) : 'Not Started'
      topicProgress[topicId] = {
        status,
        confidence: clamp(Math.round(asNumber(p.confidence, 1)), 1, 5),
        notes: asString(p.notes),
        studyMinutes: Math.max(0, Math.round(asNumber(p.studyMinutes, 0))),
        completedAt: typeof p.completedAt === 'string' ? p.completedAt : null,
        lastRevisedAt: typeof p.lastRevisedAt === 'string' ? p.lastRevisedAt : null,
        revisionCount: Math.max(0, Math.round(asNumber(p.revisionCount, 0))),
      }
    }
  }

  const plannerTasks: PlannerTask[] = Array.isArray(root.plannerTasks)
    ? root.plannerTasks.map((item) => asObject(item)).filter((t): t is Record<string, unknown> => !!t).map((t) => ({
        id: asString(t.id, uid('task')),
        title: asString(t.title, 'Untitled task'),
        date: asString(t.date, todayISO()),
        completed: asBoolean(t.completed, false),
        topicId: typeof t.topicId === 'string' ? t.topicId : undefined,
        stageId: typeof t.stageId === 'string' ? t.stageId : undefined,
        estimatedMinutes: Math.max(0, Math.round(asNumber(t.estimatedMinutes, 30))),
        actualMinutes: Math.max(0, Math.round(asNumber(t.actualMinutes, 0))),
        priority: VALID_PRIORITIES.has(asString(t.priority)) ? (t.priority as PlannerTask['priority']) : 'medium',
        createdAt: asString(t.createdAt, new Date().toISOString()),
      }))
    : []

  const projects: Project[] = Array.isArray(root.projects)
    ? root.projects.map((item) => asObject(item)).filter((p): p is Record<string, unknown> => !!p).map((p) => ({
        id: asString(p.id, uid('proj')),
        title: asString(p.title, 'Untitled project'),
        description: asString(p.description),
        techStack: asStringArray(p.techStack),
        status: VALID_PROJECT_STATUSES.has(asString(p.status)) ? (p.status as Project['status']) : 'Planning',
        progress: clamp(Math.round(asNumber(p.progress, 0)), 0, 100),
        githubUrl: asString(p.githubUrl),
        liveUrl: asString(p.liveUrl),
        notes: asString(p.notes),
        createdAt: asString(p.createdAt, new Date().toISOString()),
        targetDate: typeof p.targetDate === 'string' ? p.targetDate : null,
      }))
    : []

  const dsa: DsaTopic[] = Array.isArray(root.dsa)
    ? root.dsa.map((item) => asObject(item)).filter((t): t is Record<string, unknown> => !!t).map((t) => {
        const problems = Array.isArray(t.problems)
          ? t.problems.map((item) => asObject(item)).filter((p): p is Record<string, unknown> => !!p).map((p) => ({
              id: asString(p.id, uid('prob')),
              title: asString(p.title, 'Untitled problem'),
              difficulty: VALID_DSA_DIFFICULTY.has(asString(p.difficulty)) ? (p.difficulty as DsaProblemLog['difficulty']) : 'Easy',
              solved: asBoolean(p.solved, false),
              date: asString(p.date, todayISO()),
              notes: asString(p.notes),
              link: typeof p.link === 'string' ? p.link : undefined,
            }))
          : []
        return {
          id: asString(t.id, uid('dsa')),
          name: asString(t.name, 'DSA Topic'),
          conceptProgress: clamp(Math.round(asNumber(t.conceptProgress, 0)), 0, 100),
          problems,
          notes: asString(t.notes),
          lastRevisedAt: typeof t.lastRevisedAt === 'string' ? t.lastRevisedAt : null,
        }
      })
    : []

  const notes: Note[] = Array.isArray(root.notes)
    ? root.notes.map((item) => asObject(item)).filter((n): n is Record<string, unknown> => !!n).map((n) => ({
        id: asString(n.id, uid('note')),
        title: asString(n.title, 'Untitled note'),
        content: asString(n.content),
        tags: asStringArray(n.tags),
        createdAt: asString(n.createdAt, new Date().toISOString()),
        updatedAt: asString(n.updatedAt, new Date().toISOString()),
        pinned: asBoolean(n.pinned, false),
        linkedTopicId: typeof n.linkedTopicId === 'string' ? n.linkedTopicId : undefined,
      }))
    : []

  const activities: Activity[] = Array.isArray(root.activities)
    ? root.activities.map((item) => asObject(item)).filter((a): a is Record<string, unknown> => !!a).map((a) => {
        const type = asString(a.type)
        const validType = ['topic','task','project','dsa','note','revision','system'].includes(type) ? (type as Activity['type']) : 'system'
        return {
          id: asString(a.id, uid('act')),
          type: validType,
          message: asString(a.message, 'Activity'),
          at: asString(a.at, new Date().toISOString()),
        }
      }).slice(0, 200)
    : []

  const studySessions: StudySession[] = Array.isArray(root.studySessions)
    ? root.studySessions.map((item) => asObject(item)).filter((s): s is Record<string, unknown> => !!s).map((s) => ({
        id: asString(s.id, uid('sess')),
        date: asString(s.date, todayISO()),
        minutes: Math.max(0, Math.round(asNumber(s.minutes, 0))),
        topicId: typeof s.topicId === 'string' ? s.topicId : undefined,
        note: typeof s.note === 'string' ? s.note : undefined,
      })).slice(0, 500)
    : []

  const settingsRaw = asObject(root.settings)
  const settings: UserSettings = {
    name: asString(settingsRaw?.name, 'Engineer'),
    weeklyGoalHours: Math.max(1, Math.round(asNumber(settingsRaw?.weeklyGoalHours, 10))),
    dailyGoalMinutes: Math.max(5, Math.round(asNumber(settingsRaw?.dailyGoalMinutes, 90))),
  }

  return { topicProgress, plannerTasks, projects, dsa, notes, activities, studySessions, settings }
}

const initialState: AppState = {
  topicProgress: {},
  plannerTasks: [
    { id: uid('task'), title: 'Review JavaScript closures', date: todayISO(), completed: false, estimatedMinutes: 45, actualMinutes: 0, priority: 'high', createdAt: new Date().toISOString() },
    { id: uid('task'), title: 'Solve 2 array problems', date: todayISO(), completed: false, estimatedMinutes: 60, actualMinutes: 0, priority: 'medium', createdAt: new Date().toISOString() },
    { id: uid('task'), title: 'Read about HTTP methods', date: todayISO(), completed: true, estimatedMinutes: 30, actualMinutes: 25, priority: 'low', createdAt: new Date().toISOString() },
  ],
  projects: sampleProjects,
  dsa: defaultDsaTopics,
  notes: sampleNotes,
  activities: [
    { id: uid('act'), type: 'system', message: 'Welcome to DevPath! Start by exploring the roadmap.', at: new Date().toISOString() },
  ],
  studySessions: [
    { id: uid('sess'), date: todayISO(), minutes: 45, note: 'JavaScript review' },
  ],
  settings: { name: 'Engineer', weeklyGoalHours: 10, dailyGoalMinutes: 90 },
}

export const useAppStore = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      ...initialState,

      updateTopicProgress: (topicId, patch) => set((s) => ({
        topicProgress: {
          ...s.topicProgress,
          [topicId]: Object.assign(
            { status: 'Not Started', confidence: 1, notes: '', studyMinutes: 0, completedAt: null, lastRevisedAt: null, revisionCount: 0 },
            s.topicProgress[topicId],
            patch,
          ),
        },
      })),

      markTopicStatus: (topicId, status, title) => {
        const prev = get().topicProgress[topicId]
        get().updateTopicProgress(topicId, {
          status,
          completedAt: status === 'Mastered' ? (prev?.completedAt ?? new Date().toISOString()) : null,
        })
        get().addActivity({ type: 'topic', message: `Marked "${title ?? topicId}" as ${status}` })
      },

      logRevision: (topicId, title) => {
        const prev = get().topicProgress[topicId]
        get().updateTopicProgress(topicId, {
          lastRevisedAt: new Date().toISOString(),
          revisionCount: (prev?.revisionCount ?? 0) + 1,
        })
        get().addActivity({ type: 'revision', message: `Revised "${title ?? topicId}"` })
      },

      addStudySession: (session) => set((s) => {
        const minutes = Math.max(0, Math.round(session.minutes))
        if (!Number.isFinite(minutes) || minutes <= 0) return s
        const entry: StudySession = { ...session, minutes, id: uid('sess') }
        const next: Partial<AppState> = { studySessions: [entry, ...s.studySessions].slice(0, 500) }
        if (session.topicId) {
          const prev = s.topicProgress[session.topicId]
          next.topicProgress = {
            ...s.topicProgress,
            [session.topicId]: {
              status: prev?.status ?? 'Not Started',
              confidence: prev?.confidence ?? 1,
              notes: prev?.notes ?? '',
              studyMinutes: (prev?.studyMinutes ?? 0) + minutes,
              completedAt: prev?.completedAt ?? null,
              lastRevisedAt: prev?.lastRevisedAt ?? null,
              revisionCount: prev?.revisionCount ?? 0,
            },
          }
        }
        return next as Partial<AppState & Actions>
      }),

      addTask: (task) => {
        set((s) => ({ plannerTasks: [{ ...task, id: uid('task'), createdAt: new Date().toISOString() }, ...s.plannerTasks] }))
        get().addActivity({ type: 'task', message: `Added task: ${task.title}` })
      },
      updateTask: (id, patch) => set((s) => ({ plannerTasks: s.plannerTasks.map((t) => t.id === id ? { ...t, ...patch } : t) })),
      deleteTask: (id) => set((s) => ({ plannerTasks: s.plannerTasks.filter((t) => t.id !== id) })),
      toggleTask: (id) => {
        const task = get().plannerTasks.find((t) => t.id === id)
        set((s) => ({ plannerTasks: s.plannerTasks.map((t) => t.id === id ? { ...t, completed: !t.completed } : t) }))
        if (task && !task.completed) get().addActivity({ type: 'task', message: `Completed task: ${task.title}` })
      },

      addProject: (project) => {
        set((s) => ({ projects: [{ ...project, id: uid('proj'), createdAt: new Date().toISOString() }, ...s.projects] }))
        get().addActivity({ type: 'project', message: `Created project: ${project.title}` })
      },
      updateProject: (id, patch) => set((s) => ({ projects: s.projects.map((p) => p.id === id ? { ...p, ...patch } : p) })),
      deleteProject: (id) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),

      addDsaProblem: (topicId, problem) => {
        set((s) => ({
          dsa: s.dsa.map((t) => t.id === topicId ? { ...t, problems: [{ ...problem, id: uid('prob'), date: todayISO() }, ...t.problems] } : t),
        }))
        get().addActivity({ type: 'dsa', message: `Logged DSA problem: ${problem.title}` })
      },
      toggleDsaProblem: (topicId, problemId) => set((s) => ({
        dsa: s.dsa.map((t) => t.id === topicId ? { ...t, problems: t.problems.map((p) => p.id === problemId ? { ...p, solved: !p.solved } : p) } : t),
      })),
      deleteDsaProblem: (topicId, problemId) => set((s) => ({
        dsa: s.dsa.map((t) => t.id === topicId ? { ...t, problems: t.problems.filter((p) => p.id !== problemId) } : t),
      })),
      updateDsaTopic: (topicId, patch) => set((s) => ({ dsa: s.dsa.map((t) => t.id === topicId ? { ...t, ...patch } : t) })),

      addNote: (note) => {
        const now = new Date().toISOString()
        set((s) => ({ notes: [{ ...note, id: uid('note'), createdAt: now, updatedAt: now }, ...s.notes] }))
        get().addActivity({ type: 'note', message: `Created note: ${note.title}` })
      },
      updateNote: (id, patch) => set((s) => ({
        notes: s.notes.map((n) => n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n),
      })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      addActivity: (activity) => set((s) => ({
        activities: [{ ...activity, id: uid('act'), at: new Date().toISOString() }, ...s.activities].slice(0, 200),
      })),

      updateSettings: (patch) => set((s) => ({
        settings: {
          ...s.settings,
          ...patch,
          name: patch.name !== undefined ? patch.name : s.settings.name,
          weeklyGoalHours: patch.weeklyGoalHours !== undefined ? Math.max(1, Math.round(patch.weeklyGoalHours)) : s.settings.weeklyGoalHours,
          dailyGoalMinutes: patch.dailyGoalMinutes !== undefined ? Math.max(5, Math.round(patch.dailyGoalMinutes)) : s.settings.dailyGoalMinutes,
        },
      })),

      importState: (data) => {
        const sanitized = sanitizeState(data)
        if (!sanitized) return false
        set((s) => ({ ...s, ...sanitized }))
        return true
      },

      resetProgress: () => set({
        topicProgress: {},
        plannerTasks: [],
        projects: [],
        dsa: defaultDsaTopics.map((t) => ({ ...t, problems: [], conceptProgress: 0, notes: '', lastRevisedAt: null })),
        notes: [],
        activities: [{ id: uid('act'), type: 'system', message: 'Progress was reset.', at: new Date().toISOString() }],
        studySessions: [],
      }),
    }),
    { name: 'devpath-store', version: 1 }
  )
)
