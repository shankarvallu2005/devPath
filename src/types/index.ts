export type TopicStatus = 'Not Started' | 'Learning' | 'Practicing' | 'Can Explain' | 'Mastered'

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface Resource {
  title: string
  url: string
  type: 'article' | 'video' | 'docs' | 'course' | 'other'
}

export interface Topic {
  id: string
  title: string
  definition: string
  why: string
  useCases: string[]
  howItWorks: string
  examples: string[]
  practice: string[]
  miniProjects: string[]
  interviewQuestions: string[]
  resources: Resource[]
  estimatedHours: number
  difficulty: Difficulty
  status: TopicStatus
  confidence: number // 1-5
  notes: string
  studyMinutes: number
  completedAt: string | null
  lastRevisedAt: string | null
  revisionCount: number
}

export interface Stage {
  id: string
  title: string
  description: string
  icon: string
  estimatedHours: number
  difficulty: Difficulty
  topics: Topic[]
}

export interface Roadmap {
  id: string
  title: string
  description: string
  stages: Stage[]
}

export interface PlannerTask {
  id: string
  title: string
  date: string // YYYY-MM-DD
  completed: boolean
  topicId?: string
  stageId?: string
  estimatedMinutes: number
  actualMinutes: number
  priority: 'low' | 'medium' | 'high'
  createdAt: string
}

export interface StudySession {
  id: string
  date: string
  minutes: number
  topicId?: string
  note?: string
}

export type ProjectStatus = 'Planning' | 'Design' | 'Frontend' | 'Backend' | 'Database' | 'Auth' | 'Testing' | 'Deployment' | 'Completed'

export interface Project {
  id: string
  title: string
  description: string
  techStack: string[]
  status: ProjectStatus
  progress: number
  githubUrl: string
  liveUrl: string
  notes: string
  createdAt: string
  targetDate: string | null
}

export interface DsaProblemLog {
  id: string
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  solved: boolean
  date: string
  notes: string
  link?: string
}

export interface DsaTopic {
  id: string
  name: string
  conceptProgress: number // 0-100
  problems: DsaProblemLog[]
  notes: string
  lastRevisedAt: string | null
}

export interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: string
  updatedAt: string
  pinned: boolean
  linkedTopicId?: string
}

export interface Activity {
  id: string
  type: 'topic' | 'task' | 'project' | 'dsa' | 'note' | 'revision' | 'system'
  message: string
  at: string
}

export interface UserSettings {
  name: string
  weeklyGoalHours: number
  dailyGoalMinutes: number
}

export interface AppState {
  topicProgress: Record<string, Pick<Topic, 'status' | 'confidence' | 'notes' | 'studyMinutes' | 'completedAt' | 'lastRevisedAt' | 'revisionCount'>>
  plannerTasks: PlannerTask[]
  projects: Project[]
  dsa: DsaTopic[]
  notes: Note[]
  activities: Activity[]
  studySessions: StudySession[]
  settings: UserSettings
}
