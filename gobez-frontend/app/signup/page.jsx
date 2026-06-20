'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SignupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || Object.values(data).flat().join(' ') || 'Registration failed')
      }

      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)
      localStorage.setItem('user', JSON.stringify(data.user))
      
      router.push('/')
      router.refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-bg">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-medium text-bright tracking-tight mb-2">Create account</h1>
          <p className="text-sm text-subtle">Join Gobez and start winning</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-subtle uppercase tracking-wider mb-2">First name</label>
              <input
                type="text"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="w-full bg-surface border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
                placeholder="Abebe"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Last name</label>
              <input
                type="text"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="w-full bg-surface border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
                placeholder="Kebede"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full bg-surface border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
              placeholder="abebe_k"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-surface border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full bg-surface border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
              placeholder="Min. 8 characters"
              required
              minLength={8}
            />
          </div>

          <div>
            <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Confirm password</label>
            <input
              type="password"
              value={formData.password_confirm}
              onChange={(e) => setFormData({ ...formData, password_confirm: e.target.value })}
              className="w-full bg-surface border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
              placeholder="Re-enter password"
              required
              minLength={8}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bright text-bg py-3 rounded-lg font-medium hover:bg-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-subtle mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-bright hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
