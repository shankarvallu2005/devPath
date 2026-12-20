import type { Roadmap, Stage, Topic, TopicStatus } from '@/types'
import computer from './roadmaps/computer-fundamentals.json'
import programming from './roadmaps/programming.json'
import htmlCss from './roadmaps/html-css.json'
import javascript from './roadmaps/javascript.json'
import reactRoadmap from './roadmaps/react.json'
import backend from './roadmaps/backend.json'
import advanced from './roadmaps/advanced.json'

type RawTopic = Omit<Topic, 'status' | 'confidence' | 'notes' | 'studyMinutes' | 'completedAt' | 'lastRevisedAt' | 'revisionCount'>
type RawStage = Omit<Stage, 'topics'> & { topics: RawTopic[] }
type RawRoadmap = { id: string; title: string; description: string; stages: RawStage[] }

function hydrateTopic(t: RawTopic): Topic {
  return {
    ...t,
    status: 'Not Started',
    confidence: 1,
    notes: '',
    studyMinutes: 0,
    completedAt: null,
    lastRevisedAt: null,
    revisionCount: 0,
  }
}

function hydrateStage(s: RawStage): Stage {
  return { ...s, topics: s.topics.map(hydrateTopic) }
}

function hydrateRoadmap(r: RawRoadmap): Roadmap {
  return { ...r, stages: r.stages.map(hydrateStage) }
}

// Normalize: some files export a Roadmap object, others export Stage[] arrays.
function normalize(input: unknown): Roadmap[] {
  if (Array.isArray(input)) {
    // could be array of roadmaps or array of stages
    if (input.length === 0) return []
    const first = input[0] as any
    if (first.stages) return (input as RawRoadmap[]).map(hydrateRoadmap)
    // array of stages -> wrap as a single roadmap-like group
    const stages = (input as RawStage[]).map(hydrateStage)
    return stages.map((s) => ({ id: s.id, title: s.title, description: s.description, stages: [s] }))
  }
  const obj = input as any
  if (obj.stages) return [hydrateRoadmap(obj as RawRoadmap)]
  // single stage
  if (obj.topics) {
    const s = hydrateStage(obj as RawStage)
    return [{ id: s.id, title: s.title, description: s.description, stages: [s] }]
  }
  return []
}

export const roadmaps: Roadmap[] = [
  ...normalize(computer),
  ...normalize(programming),
  ...normalize(htmlCss),
  ...normalize(javascript),
  ...normalize(reactRoadmap),
  ...normalize(backend),
  ...normalize(advanced),
]

export const allStages: Stage[] = roadmaps.flatMap((r) => r.stages)
export const allTopics: Topic[] = allStages.flatMap((s) => s.topics)

export function getStageById(id: string) {
  return allStages.find((s) => s.id === id)
}
export function getTopicById(id: string) {
  for (const s of allStages) {
    const t = s.topics.find((x) => x.id === id)
    if (t) return { topic: t, stage: s }
  }
  return null
}

export function mergeTopicProgress(topic: Topic, progress: Record<string, Partial<Pick<Topic, 'status'|'confidence'|'notes'|'studyMinutes'|'completedAt'|'lastRevisedAt'|'revisionCount'>>>): Topic {
  const p = progress[topic.id]
  if (!p) return topic
  return { ...topic, ...p }
}

export function stageProgress(stage: Stage, progress: Record<string, { status: TopicStatus } | undefined>) {
  const total = stage.topics.length
  const mastered = stage.topics.filter((t) => (progress[t.id]?.status ?? 'Not Started') === 'Mastered').length
  const started = stage.topics.filter((t) => (progress[t.id]?.status ?? 'Not Started') !== 'Not Started').length
  const pct = total === 0 ? 0 : Math.round((stage.topics.reduce((acc, t) => {
    const s = progress[t.id]?.status ?? 'Not Started'
    const map: Record<TopicStatus, number> = { 'Not Started': 0, Learning: 25, Practicing: 50, 'Can Explain': 75, Mastered: 100 }
    return acc + map[s]
  }, 0) / (total * 100)) * 100)
  return { total, mastered, started, pct }
}
