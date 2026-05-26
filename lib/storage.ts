import { Project, TimeEntry } from './types'

const PROJECTS_KEY = 'timestream-projects'
const ENTRIES_KEY = 'timestream-entries'

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(PROJECTS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

export function getEntries(): TimeEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(ENTRIES_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveEntries(entries: TimeEntry[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
}

export function addProject(project: Omit<Project, 'id'>): Project {
  const projects = getProjects()
  const newProject = { ...project, id: generateId() }
  saveProjects([...projects, newProject])
  return newProject
}

export function updateProject(id: string, updates: Partial<Project>): void {
  const projects = getProjects()
  saveProjects(projects.map(p => (p.id === id ? { ...p, ...updates } : p)))
}

export function deleteProject(id: string): void {
  const projects = getProjects()
  saveProjects(projects.filter(p => p.id !== id))
}

export function addEntry(entry: Omit<TimeEntry, 'id'>): TimeEntry {
  const entries = getEntries()
  const newEntry = { ...entry, id: generateId() }
  saveEntries([newEntry, ...entries])
  return newEntry
}

export function deleteEntry(id: string): void {
  const entries = getEntries()
  saveEntries(entries.filter(e => e.id !== id))
}

export function getProjectById(id: string): Project | undefined {
  return getProjects().find(p => p.id === id)
}
