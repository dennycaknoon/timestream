'use client'

import { useState, useMemo } from 'react'
import { Project, TimeEntry } from '@/lib/types'

interface ReportsTabProps {
  entries: TimeEntry[]
  projects: Project[]
}

type ReportView = 'weekly' | 'monthly'

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function formatDateISO(date: Date): string {
  return date.toISOString().split('T')[0]
}

function getDayLabels(): string[] {
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
}

export default function ReportsTab({ entries, projects }: ReportsTabProps) {
  const [view, setView] = useState<ReportView>('weekly')

  // Weekly data (current week, Mon-Sun)
  const weekData = useMemo(() => {
    const weekStart = getWeekStart(new Date())
    const labels = getDayLabels()
    const days: { label: string; date: string; hours: number }[] = []

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart)
      d.setDate(d.getDate() + i)
      const dateStr = formatDateISO(d)
      const dayEntries = entries.filter((e) => e.date === dateStr)
      const totalSeconds = dayEntries.reduce((sum, e) => sum + e.duration, 0)
      days.push({
        label: labels[i],
        date: dateStr,
        hours: totalSeconds / 3600,
      })
    }

    const totalHours = days.reduce((sum, d) => sum + d.hours, 0)
    const avgHours = totalHours / 7

    return { days, totalHours, avgHours }
  }, [entries])

  // Monthly data (last 31 days)
  const monthData = useMemo(() => {
    const now = new Date()
    const days: { label: string; date: string; hours: number }[] = []

    for (let i = 30; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const dateStr = formatDateISO(d)
      const dayEntries = entries.filter((e) => e.date === dateStr)
      const totalSeconds = dayEntries.reduce((sum, e) => sum + e.duration, 0)
      days.push({
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        date: dateStr,
        hours: totalSeconds / 3600,
      })
    }

    const totalHours = days.reduce((sum, d) => sum + d.hours, 0)
    const avgHours = totalHours / days.length

    // Project breakdown for the month
    const projectHours: { [projectId: string]: number } = {}
    entries.forEach((e) => {
      const entryDate = new Date(e.date + 'T00:00:00')
      const thirtyDaysAgo = new Date(now)
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      if (entryDate >= thirtyDaysAgo && entryDate <= now) {
        projectHours[e.projectId] =
          (projectHours[e.projectId] || 0) + e.duration / 3600
      }
    })

    const projectData = Object.entries(projectHours)
      .map(([projectId, hours]) => {
        const project = projects.find((p) => p.id === projectId)
        return {
          id: projectId,
          name: project?.name || 'Unknown',
          color: project?.color || '#8b5cf6',
          hours,
          percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0,
        }
      })
      .sort((a, b) => b.hours - a.hours)

    const topProject = projectData.length > 0 ? projectData[0] : null

    const sortedDays = [...days].sort((a, b) => b.hours - a.hours)
    const mostProductiveDay =
      sortedDays.length > 0 && sortedDays[0].hours > 0 ? sortedDays[0] : null

    return {
      days,
      totalHours,
      avgHours,
      projectData,
      topProject,
      mostProductiveDay,
    }
  }, [entries, projects])

  const currentData = view === 'weekly' ? weekData : monthData
  const maxHours = Math.max(...currentData.days.map((d) => d.hours), 1)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* View toggle */}
      <div className="flex items-center gap-2">
        {(['weekly', 'monthly'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors capitalize ${
              view === v
                ? 'bg-violet-600/30 text-violet-200 border border-violet-500/50'
                : 'text-violet-400 hover:text-violet-200 border border-transparent'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-violet-950/50 border border-violet-800/50 rounded-2xl p-5">
          <div className="text-xs text-violet-400 uppercase tracking-wider mb-1">
            Total Hours
          </div>
          <div className="text-2xl font-bold text-violet-200">
            {currentData.totalHours.toFixed(1)}h
          </div>
        </div>
        <div className="bg-violet-950/50 border border-violet-800/50 rounded-2xl p-5">
          <div className="text-xs text-violet-400 uppercase tracking-wider mb-1">
            Daily Average
          </div>
          <div className="text-2xl font-bold text-violet-200">
            {currentData.avgHours.toFixed(1)}h
          </div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="bg-violet-950/50 border border-violet-800/50 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-violet-200 mb-6 capitalize">
          {view} Hours
        </h3>
        <div className="flex items-end justify-between gap-3" style={{ height: '160px' }}>
          {currentData.days.map((d) => (
            <div key={d.date} className="flex flex-col items-center gap-2 flex-1">
              <div className="flex-1 w-full flex items-end justify-center">
                <div
                  style={{
                    height: `${maxHours > 0 ? (d.hours / maxHours) * 100 : 0}%`,
                  }}
                  className="w-full max-w-[32px] bg-gradient-to-t from-violet-600 to-violet-400 rounded-t-lg hover:opacity-80 transition-opacity group relative"
                >
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 text-xs text-violet-200 bg-violet-900 px-2 py-0.5 rounded whitespace-nowrap transition-opacity">
                    {d.hours.toFixed(1)}h
                  </span>
                </div>
              </div>
              <span className="text-xs text-violet-400">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly extra: Project Breakdown + Badges */}
      {view === 'monthly' && (
        <>
          {/* Project Breakdown */}
          <div className="bg-violet-950/50 border border-violet-800/50 rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-violet-200 mb-4">
              Project Breakdown
            </h3>

            {monthData.projectData.length > 0 ? (
              <div className="space-y-4">
                {/* Horizontal stacked bar */}
                <div className="h-6 w-full bg-indigo-950 rounded-full overflow-hidden flex">
                  {monthData.projectData.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        width: `${p.percentage}%`,
                        backgroundColor: p.color,
                      }}
                      className="h-full transition-all hover:opacity-80 cursor-pointer"
                      title={`${p.name}: ${p.hours.toFixed(1)}h (${p.percentage.toFixed(1)}%)`}
                    />
                  ))}
                </div>

                {/* Legend */}
                <div className="space-y-2">
                  {monthData.projectData.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 text-sm">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="text-violet-200 flex-1">{p.name}</span>
                      <span className="text-violet-300 font-mono">
                        {p.hours.toFixed(1)}h
                      </span>
                      <span className="text-violet-500 text-xs w-12 text-right">
                        {p.percentage.toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-violet-500 text-sm">No data for this period</p>
            )}
          </div>

          {/* Badges */}
          <div className="grid grid-cols-2 gap-4">
            {monthData.topProject && (
              <div className="bg-violet-950/50 border border-violet-800/50 rounded-2xl p-5">
                <div className="text-xs text-violet-400 uppercase tracking-wider mb-2">
                  Top Project
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: monthData.topProject.color }}
                  />
                  <span className="text-lg font-bold text-violet-200">
                    {monthData.topProject.name}
                  </span>
                </div>
                <div className="text-sm text-violet-400 mt-1">
                  {monthData.topProject.hours.toFixed(1)}h total
                </div>
              </div>
            )}
            {monthData.mostProductiveDay && (
              <div className="bg-violet-950/50 border border-violet-800/50 rounded-2xl p-5">
                <div className="text-xs text-violet-400 uppercase tracking-wider mb-2">
                  Most Productive Day
                </div>
                <div className="text-lg font-bold text-violet-200">
                  {monthData.mostProductiveDay.label}
                </div>
                <div className="text-sm text-violet-400 mt-1">
                  {monthData.mostProductiveDay.hours.toFixed(1)}h tracked
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
