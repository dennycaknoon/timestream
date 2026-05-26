'use client'

import { useState, useMemo } from 'react'
import { Project, TimeEntry } from '@/lib/types'

interface LogTabProps {
  entries: TimeEntry[]
  projects: Project[]
  onDeleteEntry: (id: string) => void
}

type DateFilter = 'today' | 'yesterday' | 'this-week' | 'last-week' | 'custom'

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m`
  return `${seconds}s`
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function formatDateHeader(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (isSameDay(d, today)) return 'Today'
  if (isSameDay(d, yesterday)) return 'Yesterday'

  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}

export default function LogTab({ entries, projects, onDeleteEntry }: LogTabProps) {
  const [filter, setFilter] = useState<DateFilter>('today')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  const filteredEntries = useMemo(() => {
    const now = new Date()

    let startDate: Date
    let endDate: Date

    switch (filter) {
      case 'today': {
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        startDate = today
        endDate = new Date(today)
        endDate.setHours(23, 59, 59, 999)
        break
      }
      case 'yesterday': {
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        yesterday.setDate(yesterday.getDate() - 1)
        startDate = yesterday
        endDate = new Date(yesterday)
        endDate.setHours(23, 59, 59, 999)
        break
      }
      case 'this-week': {
        const weekStart = getWeekStart(now)
        startDate = weekStart
        endDate = new Date(weekStart)
        endDate.setDate(endDate.getDate() + 6)
        endDate.setHours(23, 59, 59, 999)
        break
      }
      case 'last-week': {
        const weekStart = getWeekStart(now)
        weekStart.setDate(weekStart.getDate() - 7)
        startDate = weekStart
        endDate = new Date(weekStart)
        endDate.setDate(endDate.getDate() + 6)
        endDate.setHours(23, 59, 59, 999)
        break
      }
      case 'custom':
        if (customStart && customEnd) {
          startDate = new Date(customStart + 'T00:00:00')
          endDate = new Date(customEnd + 'T23:59:59')
        } else {
          startDate = new Date(0)
          endDate = new Date(864e13)
        }
        break
      default:
        startDate = new Date(0)
        endDate = new Date(864e13)
    }

    return entries.filter((entry) => {
      const entryDate = new Date(entry.date + 'T00:00:00')
      return entryDate >= startDate && entryDate <= endDate
    })
  }, [entries, filter, customStart, customEnd])

  // Group entries by date
  const groupedEntries = useMemo(() => {
    const groups: { [date: string]: TimeEntry[] } = {}
    filteredEntries.forEach((entry) => {
      if (!groups[entry.date]) groups[entry.date] = []
      groups[entry.date].push(entry)
    })
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
  }, [filteredEntries])

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Date filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {(['today', 'yesterday', 'this-week', 'last-week'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              filter === f
                ? 'bg-violet-600/30 text-violet-200 border border-violet-500/50'
                : 'text-violet-400 hover:text-violet-200 border border-transparent'
            }`}
          >
            {f === 'this-week'
              ? 'This Week'
              : f === 'last-week'
                ? 'Last Week'
                : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <button
          onClick={() => setFilter('custom')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
            filter === 'custom'
              ? 'bg-violet-600/30 text-violet-200 border border-violet-500/50'
              : 'text-violet-400 hover:text-violet-200 border border-transparent'
          }`}
        >
          Custom
        </button>

        {filter === 'custom' && (
          <div className="flex items-center gap-2 ml-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2 py-1 text-xs bg-indigo-950 border border-violet-800/50 rounded-lg text-violet-100 focus:outline-none focus:border-violet-500"
            />
            <span className="text-violet-500 text-xs">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2 py-1 text-xs bg-indigo-950 border border-violet-800/50 rounded-lg text-violet-100 focus:outline-none focus:border-violet-500"
            />
          </div>
        )}
      </div>

      {/* Entries */}
      {groupedEntries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-violet-500">No time entries for this period</p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedEntries.map(([date, dateEntries]) => {
            const dailyTotal = dateEntries.reduce((sum, e) => sum + e.duration, 0)
            return (
              <div key={date}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-violet-200">
                    {formatDateHeader(date)}
                  </h3>
                  <span className="text-xs font-mono text-violet-400">
                    {formatDuration(dailyTotal)}
                  </span>
                </div>
                <div className="space-y-1">
                  {dateEntries.map((entry) => {
                    const project = projects.find(
                      (p) => p.id === entry.projectId
                    )
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 px-4 py-3 bg-violet-950/30 border border-violet-800/30 rounded-xl group hover:border-violet-700/50 transition-colors"
                      >
                        {project && (
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: project.color }}
                          />
                        )}
                        <span className="text-sm text-violet-200 w-24 truncate">
                          {project?.name || 'Unknown'}
                        </span>
                        <span className="text-xs text-violet-500 font-mono w-20">
                          {formatTime(entry.startTime)} -{' '}
                          {entry.endTime ? formatTime(entry.endTime) : 'now'}
                        </span>
                        <span className="text-sm font-mono text-violet-300 w-16">
                          {formatDuration(entry.duration)}
                        </span>
                        <span className="text-xs text-violet-500 flex-1 truncate">
                          {entry.note}
                        </span>
                        <button
                          onClick={() => onDeleteEntry(entry.id)}
                          className="opacity-0 group-hover:opacity-100 text-violet-500 hover:text-red-400 text-xs transition-opacity shrink-0"
                        >
                          Delete
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
