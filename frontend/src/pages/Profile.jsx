import { useState, useEffect } from 'react'
import { getUserProgress, getDashboard } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()
  const [progress, setProgress] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getUserProgress(user.id), getDashboard()])
      .then(([progRes, statsRes]) => {
        setProgress(progRes.data)
        setStats(statsRes.data)
      })
      .finally(() => setLoading(false))
  }, [user.id])

  const completed = progress.filter((p) => p.status === 'completed')
  const pending = progress.filter((p) => p.status === 'pending')

  const joinedDate = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8 opacity-0 animate-slide-up" style={{ animationFillMode: 'forwards' }}>
        <h1 className="font-display text-3xl font-bold text-white">Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Your account and learning history</p>
      </div>

      {/* Profile card */}
      <div
        className="card border-slate-700 mb-6 opacity-0 animate-slide-up"
        style={{ animationDelay: '60ms', animationFillMode: 'forwards' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center flex-shrink-0">
            <span className="font-display text-2xl font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold text-white">{user.name}</h2>
            <p className="text-slate-400 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">Member since</p>
            <p className="text-slate-300 text-sm">{joinedDate}</p>
          </div>
          <div>
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">User ID</p>
            <p className="text-slate-300 text-sm font-mono">#{user.id}</p>
          </div>
        </div>
      </div>

      {/* Progress summary */}
      {stats && (
        <div
          className="card border-slate-800 mb-6 opacity-0 animate-slide-up"
          style={{ animationDelay: '120ms', animationFillMode: 'forwards' }}
        >
          <h3 className="font-display font-semibold text-white mb-4">Progress Summary</h3>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-slate-800 rounded-lg p-3 text-center">
              <p className="font-display text-2xl font-bold text-emerald-400">{stats.completed_topics}</p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">Completed</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-3 text-center">
              <p className="font-display text-2xl font-bold text-orange-400">{stats.pending_topics}</p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">Pending</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-3 text-center">
              <p className="font-display text-2xl font-bold text-cyan-400">{stats.progress_percentage}%</p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">Progress</p>
            </div>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full progress-bar-fill"
              style={{ width: `${stats.progress_percentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Completed modules */}
      {!loading && completed.length > 0 && (
        <div
          className="card border-slate-800 opacity-0 animate-slide-up"
          style={{ animationDelay: '180ms', animationFillMode: 'forwards' }}
        >
          <h3 className="font-display font-semibold text-white mb-4">
            Completed Modules
            <span className="ml-2 text-xs font-mono text-emerald-400 font-normal">({completed.length})</span>
          </h3>
          <div className="space-y-2">
            {completed.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between py-2.5 px-3 bg-emerald-500/5 border border-emerald-500/15 rounded-lg"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-slate-300 text-sm font-medium">{p.module.title}</span>
                </div>
                <div className="flex gap-1.5">
                  <span className={p.module.category === 'DevOps' ? 'badge-devops' : 'badge-aws'}>
                    {p.module.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && completed.length === 0 && (
        <div
          className="card border-slate-800 text-center py-10 opacity-0 animate-slide-up"
          style={{ animationDelay: '180ms', animationFillMode: 'forwards' }}
        >
          <svg className="w-10 h-10 mx-auto text-slate-700 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="text-slate-500 text-sm font-mono">No modules completed yet.</p>
          <p className="text-slate-600 text-xs mt-1">Head to Modules to start learning!</p>
        </div>
      )}
    </div>
  )
}
