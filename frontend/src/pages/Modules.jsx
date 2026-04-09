import { useState, useEffect } from 'react'
import { getModules, getUserProgress, upsertProgress } from '../services/api'
import { useAuth } from '../context/AuthContext'

function ModuleCard({ module, status, onToggle, toggling }) {
  const isCompleted = status === 'completed'

  return (
    <div className={`card border transition-all duration-200 hover:border-slate-600 group
      ${isCompleted ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-slate-800'}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="font-display font-semibold text-white text-base leading-snug">{module.title}</h3>
        <button
          onClick={() => onToggle(module.id, isCompleted ? 'pending' : 'completed')}
          disabled={toggling}
          title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200
            ${isCompleted
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : 'border-slate-600 hover:border-emerald-500 text-transparent hover:text-emerald-500'
            } disabled:opacity-50`}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className={module.category === 'DevOps' ? 'badge-devops' : 'badge-aws'}>
          {module.category}
        </span>
        <span className={module.difficulty === 'Beginner' ? 'badge-beginner' : 'badge-intermediate'}>
          {module.difficulty}
        </span>
        {isCompleted && (
          <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 text-xs font-mono font-medium px-2.5 py-1 rounded-md">
            ✓ Completed
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3">
        {module.description}
      </p>

      {/* Resource link */}
      {module.resource_link && (
        <a
          href={module.resource_link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-mono transition-colors"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          Open Resource
        </a>
      )}
    </div>
  )
}

export default function Modules() {
  const { user } = useAuth()
  const [modules, setModules] = useState([])
  const [progressMap, setProgressMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(null)
  const [filter, setFilter] = useState('all') // all | DevOps | AWS
  const [statusFilter, setStatusFilter] = useState('all') // all | completed | pending
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modsRes, progRes] = await Promise.all([
          getModules(),
          getUserProgress(user.id),
        ])
        setModules(modsRes.data)
        const map = {}
        progRes.data.forEach((p) => { map[p.module_id] = p.status })
        setProgressMap(map)
      } catch {
        setError('Failed to load modules.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user.id])

  const handleToggle = async (moduleId, newStatus) => {
    setToggling(moduleId)
    try {
      await upsertProgress({ module_id: moduleId, status: newStatus })
      setProgressMap((prev) => ({ ...prev, [moduleId]: newStatus }))
    } catch {
      setError('Failed to update progress.')
    } finally {
      setToggling(null)
    }
  }

  const filtered = modules.filter((m) => {
    const catMatch = filter === 'all' || m.category === filter
    const statusMatch =
      statusFilter === 'all' ||
      (statusFilter === 'completed' && progressMap[m.id] === 'completed') ||
      (statusFilter === 'pending' && progressMap[m.id] !== 'completed')
    return catMatch && statusMatch
  })

  const completedCount = Object.values(progressMap).filter((s) => s === 'completed').length

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6 opacity-0 animate-slide-up" style={{ animationFillMode: 'forwards' }}>
        <h1 className="font-display text-3xl font-bold text-white mb-1">Learning Modules</h1>
        <p className="text-slate-500 text-sm">
          <span className="text-emerald-400 font-mono">{completedCount}</span>
          <span className="text-slate-500"> / {modules.length} completed</span>
        </p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-5">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6 opacity-0 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards' }}>
        {/* Category */}
        {['all', 'DevOps', 'AWS'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 font-mono
              ${filter === f
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-slate-200'
              }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}

        <div className="w-px bg-slate-700 self-stretch mx-1" />

        {/* Status */}
        {['all', 'pending', 'completed'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 font-mono capitalize
              ${statusFilter === s
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-slate-200'
              }`}
          >
            {s === 'all' ? 'All Status' : s}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card animate-pulse space-y-3">
              <div className="h-5 bg-slate-800 rounded w-3/4" />
              <div className="flex gap-2">
                <div className="h-5 bg-slate-800 rounded w-16" />
                <div className="h-5 bg-slate-800 rounded w-20" />
              </div>
              <div className="h-16 bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <svg className="w-12 h-12 mx-auto mb-3 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-mono text-sm">No modules match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((module, i) => (
            <div
              key={module.id}
              className="opacity-0 animate-slide-up"
              style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'forwards' }}
            >
              <ModuleCard
                module={module}
                status={progressMap[module.id] || 'pending'}
                onToggle={handleToggle}
                toggling={toggling === module.id}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
