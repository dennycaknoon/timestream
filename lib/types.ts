export interface Project {
  id: string
  name: string
  color: string
  hourlyRate?: number
}

export interface TimeEntry {
  id: string
  projectId: string
  startTime: string
  endTime: string | null
  duration: number
  note: string
  date: string
}
