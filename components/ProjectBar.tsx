'use client'

import { useState } from 'react'
import { Project } from '@/lib/types'

const PRESET_COLORS = [
  '#8b5cf6',
  '#06b6d4',
  '#f59e0b',
  '#ef4444',
  '#10b981',
  '#ec4899',
  '#f97316',
  '#3b82f6',
]

interface ProjectBarProps {
  projects: Project[]
  selectedProjectId: string | null
  onSelectProject: (id: string) => void
  onAddProject: (name: string, color: string) => void
  onDeleteProject: (id: string) => void
}

export default function ProjectBar({
  projects,
  selectedProjectId,
  onSelectProject,
  onAddProject,
  onDeleteProject,
}: ProjectBarProps) {
  const [showNewForm, setShowNewForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PRESET_COLORS[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    onAddProject(newName.trim(), newColor)
    setNewName('')
    setNewColor(PRESET_COLORS[0])
    setShowNewForm(false)
  }

  return (
    <aside className="w-56 bg-violet-950/30 border-r border-violet-800/50 flex flex-col overflow-hidden shrink-0">
      <div className="p-4 border-b border-violet-800/30">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-violet-400">
          Projects
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {projects.map((project) => (
          <div
            key={project.id}
            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
              selectedProjectId === project.id
                ? 'bg-violet-800/40 text-violet-100'
                : 'hover:bg-violet-800/20 text-violet-300'
            }`}
            onClick={() => onSelectProject(project.id)}
          >
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: project.color }}
            />
            <span className="text-sm truncate flex-1">{project.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDeleteProject(project.id)
              }}
              className="opacity-0 group-hover:opacity-100 text-violet-500 hover:text-red-400 text-xs transition-opacity"
            >
              x
            </button>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-violet-800/30">
        {showNewForm ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Project name"
              className="w-full px-3 py-2 text-sm bg-indigo-950 border border-violet-800/50 rounded-xl text-violet-100 placeholder-violet-500 focus:outline-none focus:border-violet-500"
              autoFocus
            />
            <div className="flex gap-1.5 flex-wrap">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewColor(color)}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    newColor === color ? 'ring-2 ring-white scale-110' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 px-3 py-1.5 text-xs bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-3 py-1.5 text-xs text-violet-400 hover:text-violet-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowNewForm(true)}
            className="w-full px-3 py-2 text-sm text-violet-400 hover:text-violet-200 hover:bg-violet-800/20 rounded-xl transition-colors text-left"
          >
            + New Project
          </button>
        )}
      </div>
    </aside>
  )
}
