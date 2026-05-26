'use client'

import { useState } from 'react'
import { Project, TimeEntry } from '@/lib/types'

interface TimerTabProps {
  selectedProject: Project | null
  activeTimer: { startTime: string; projectId: string } | null
  elapsed: number
  projects: Project[]
  entries: TimeEntry[]
  onStart: () => void
  onStop: (note?: string) => void
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${seconds}s`
}

function formatTimeRange(start: string, end: string | null): string {
  const s = new Date(start)
  const e = end ? new Date(end) : new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(s.getHours())}:${pad(s.getMinutes())} - ${pad(e.getHours())}:${pad(e.getMinutes())}`
}

export default function TimerTab({
  selectedProject,
  activeTimer,
  elapsed,
  projects,
  entries,
  onStart,
  onStop,
}: TimerTabProps) {
  const [showNotePrompt, setShowNotePrompt] = useState(false)
  const [note, setNote] = useState('')

  const isRunning = activeTimer !== null

  const handleStopClick = () => {
    setShowNotePrompt(true)
  }

  const handleSaveNote = () => {
    onStop(note)
    setShowNotePrompt(false)
    setNote('')
  }

  const handleDiscardNote = () => {
    onStop('')
    setShowNotePrompt(false)
    setNote('')
  }

  const recentEntries = entries.slice(0, 5)

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      {/* Circular timer display */}
      <div className="relative">
        <div
          className={`w-64 h-64 rounded-full flex items-center justify-center border-4 ${
            isRunning ? 'border-violet-400' : 'border-violet-800/50'
          } bg-violet-950/30`}
        >
          <div className="text-center">
            <div className="text-5xl font-mono font-bold text-violet-200 tracking-wider">
              {formatTime(elapsed)}
            </div>
            {selectedProject && (
              <div className="mt-3 text-sm text-violet-400">
                {selectedProject.name}
              </div>
            )}
            {!selectedProject && (
              <div className="mt-3 text-sm text-violet-500">
                Select a project
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Note prompt or Start/Stop button */}
      {showNotePrompt ? (
        <div className="w-full max-w-md bg-violet-950/50 border border-violet-800/50 rounded-2xl p-4 space-y-3">
          <label className="text-sm text-violet-400">Add a note (optional)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What did you work on?"
            className="w-full px-3 py-2 text-sm bg-indigo-950 border border-violet-800/50 rounded-xl text-violet-100 placeholder-violet-500 focus:outline-none focus:border-violet-500 resize-none h-20"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleSaveNote}
              className="flex-1 px-4 py-2 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors"
            >
              Save &amp; Stop
            </button>
            <button
              onClick={handleDiscardNote}
              className="px-4 py-2 text-sm text-violet-400 hover:text-violet-200 rounded-xl transition-colors"
            >
              Skip
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={isRunning ? handleStopClick : onStart}
          disabled={!selectedProject && !isRunning}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
            !selectedProject && !isRunning
              ? 'bg-violet-900/50 text-violet-600 cursor-not-allowed'
              : isRunning
                ? 'bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/20'
                : 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20'
          }`}
        >
          {isRunning ? (
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
      )}

      {/* Recent entries */}
      {recentEntries.length > 0 && (
        <div className="w-full max-w-md">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-400 mb-3">
            Recent
          </h3>
          <div className="space-y-2">
            {recentEntries.map((entry) => {
              const project = projects.find((p) => p.id === entry.projectId)
              return (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 px-4 py-3 bg-violet-950/30 border border-violet-800/30 rounded-xl"
                >
                  {project && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: project.color }}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-violet-200 truncate">
                      {project?.name || 'Unknown'}
                    </div>
                    <div className="text-xs text-violet-500">
                      {formatTimeRange(entry.startTime, entry.endTime)}
                    </div>
                  </div>
                  <div className="text-sm font-mono text-violet-300">
                    {formatDuration(entry.duration)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!isRunning && entries.length === 0 && (
        <div className="text-center text-violet-500">
          <p className="text-lg mb-2">No time entries yet</p>
          <p className="text-sm">
            Select a project and press Start to begin tracking
          </p>
        </div>
      )}
    </div>
  )
}
