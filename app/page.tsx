'use client'

import { useState, useEffect, useCallback } from 'react'
import { Project, TimeEntry } from '@/lib/types'
import {
  getProjects,
  saveProjects,
  getEntries,
  saveEntries,
  addEntry,
  generateId,
} from '@/lib/storage'
import ProjectBar from '@/components/ProjectBar'
import TimerTab from '@/components/TimerTab'
import LogTab from '@/components/LogTab'
import ReportsTab from '@/components/ReportsTab'

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [entries, setEntries] = useState<TimeEntry[]>([])
  const [activeTimer, setActiveTimer] = useState<{
    startTime: string
    projectId: string
  } | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'timer' | 'log' | 'reports'>('timer')
  const [isMounted, setIsMounted] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    setProjects(getProjects())
    setEntries(getEntries())

    // Restore active timer from sessionStorage (survives refresh)
    const storedTimer = sessionStorage.getItem('timestream-active-timer')
    if (storedTimer) {
      try {
        setActiveTimer(JSON.parse(storedTimer))
      } catch {
        /* ignore corrupt data */
      }
    }

    setIsMounted(true)
  }, [])

  // Increment elapsed every second when timer is running
  useEffect(() => {
    if (!activeTimer) {
      setElapsed(0)
      return
    }

    const interval = setInterval(() => {
      const start = new Date(activeTimer.startTime).getTime()
      const now = Date.now()
      setElapsed(Math.max(0, Math.floor((now - start) / 1000)))
    }, 1000)

    return () => clearInterval(interval)
  }, [activeTimer])

  const handleStartTimer = useCallback(() => {
    if (!selectedProjectId) return
    const startTime = new Date().toISOString()
    const timer = { startTime, projectId: selectedProjectId }
    setActiveTimer(timer)
    sessionStorage.setItem('timestream-active-timer', JSON.stringify(timer))
  }, [selectedProjectId])

  const handleStopTimer = useCallback(
    (note?: string) => {
      if (!activeTimer) return
      const endTime = new Date().toISOString()
      const duration = Math.floor(
        (new Date(endTime).getTime() - new Date(activeTimer.startTime).getTime()) / 1000
      )
      const date = new Date(activeTimer.startTime).toISOString().split('T')[0]

      const newEntry = addEntry({
        projectId: activeTimer.projectId,
        startTime: activeTimer.startTime,
        endTime,
        duration,
        note: note || '',
        date,
      })

      setEntries((prev) => [newEntry, ...prev])
      setActiveTimer(null)
      sessionStorage.removeItem('timestream-active-timer')
    },
    [activeTimer]
  )

  const handleAddProject = useCallback(
    (name: string, color: string) => {
      const project: Project = { id: generateId(), name, color }
      const updated = [...projects, project]
      setProjects(updated)
      saveProjects(updated)
    },
    [projects]
  )

  const handleDeleteProject = useCallback(
    (id: string) => {
      const hasEntries = entries.some((e) => e.projectId === id)
      if (hasEntries) {
        const count = entries.filter((e) => e.projectId === id).length
        if (
          !window.confirm(
            `Delete project "${projects.find((p) => p.id === id)?.name}"? ${count} time entr${count === 1 ? 'y' : 'ies'} will also be removed.`
          )
        ) {
          return
        }
      }
      setProjects((prev) => prev.filter((p) => p.id !== id))
      saveProjects(projects.filter((p) => p.id !== id))

      setEntries((prev) => prev.filter((e) => e.projectId !== id))
      saveEntries(entries.filter((e) => e.projectId !== id))

      if (selectedProjectId === id) {
        setSelectedProjectId(null)
      }
    },
    [entries, projects, selectedProjectId]
  )

  const handleDeleteEntry = useCallback(
    (id: string) => {
      const updated = entries.filter((e) => e.id !== id)
      setEntries(updated)
      saveEntries(updated)
    },
    [entries]
  )

  // Auto-select first project
  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id)
    }
  }, [projects, selectedProjectId])

  if (!isMounted) return null

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null

  return (
    <div className="flex h-screen overflow-hidden">
      <ProjectBar
        projects={projects}
        selectedProjectId={selectedProjectId}
        onSelectProject={setSelectedProjectId}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Tab navigation */}
        <div className="flex border-b border-violet-800/50 bg-indigo-950/80 backdrop-blur">
          {(['timer', 'log', 'reports'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize transition-colors relative ${
                activeTab === tab
                  ? 'text-violet-200'
                  : 'text-violet-500 hover:text-violet-300'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-400" />
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'timer' && (
            <TimerTab
              selectedProject={selectedProject}
              activeTimer={activeTimer}
              elapsed={elapsed}
              projects={projects}
              entries={entries}
              onStart={handleStartTimer}
              onStop={handleStopTimer}
            />
          )}
          {activeTab === 'log' && (
            <LogTab
              entries={entries}
              projects={projects}
              onDeleteEntry={handleDeleteEntry}
            />
          )}
          {activeTab === 'reports' && (
            <ReportsTab entries={entries} projects={projects} />
          )}
        </div>
      </div>
    </div>
  )
}
