'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
    city: '',
  })
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    fetchProfile()
  }, [isAuthenticated, router])

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!res.ok) throw new Error('Failed to fetch profile')

      const data = await res.json()
      setProfile(data)
      setFormData({
        phone: data.phone || '',
        address: data.address || '',
        city: data.city || '',
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const token = localStorage.getItem('access_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile/update/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (!res.ok) throw new Error('Failed to update profile')

      const data = await res.json()
      setProfile(data)
      setEditing(false)
      setMessage('Profile updated successfully!')
    } catch (err) {
      setMessage('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-subtle">Loading...</div>
      </main>
    )
  }

  if (!profile) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-subtle">Profile not found</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-medium text-bright tracking-tight">Profile</h1>
          <button
            onClick={handleLogout}
            className="text-xs tracking-widest uppercase text-subtle hover:text-light transition-colors"
          >
            Logout
          </button>
        </div>

        {message && (
          <div className={`px-4 py-3 rounded-lg mb-6 text-sm ${
            message.includes('success') 
              ? 'bg-green-500/10 border border-green-500/20 text-green-400'
              : 'bg-red-500/10 border border-red-500/20 text-red-400'
          }`}>
            {message}
          </div>
        )}

        <div className="bg-surface border border-border rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-border flex items-center justify-center text-bright text-xl font-medium">
              {profile.first_name?.[0]}{profile.last_name?.[0]}
            </div>
            <div>
              <h2 className="text-lg font-medium text-bright">
                {profile.first_name} {profile.last_name}
              </h2>
              <p className="text-sm text-subtle">@{profile.username}</p>
              <p className="text-sm text-subtle">{profile.email}</p>
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs tracking-widest uppercase text-subtle">Contact Information</h3>
              <button
                onClick={() => setEditing(!editing)}
                className="text-xs tracking-widest uppercase text-bright hover:underline"
              >
                {editing ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {editing ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-bg border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
                    placeholder="+251 91 234 5678"
                  />
                </div>

                <div>
                  <label className="block text-xs text-subtle uppercase tracking-wider mb-2">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-bg border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors"
                    placeholder="Addis Ababa"
                  />
                </div>

                <div>
                  <label className="block text-xs text-subtle uppercase tracking-wider mb-2">Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-bg border border-border text-light px-4 py-3 rounded-lg focus:outline-none focus:border-subtle transition-colors resize-none"
                    rows={3}
                    placeholder="Your address"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-bright text-bg px-6 py-3 rounded-lg text-xs tracking-widest uppercase font-medium hover:bg-light transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save changes'}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-subtle uppercase tracking-wider mb-1">Phone</p>
                  <p className="text-light">{profile.phone || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-xs text-subtle uppercase tracking-wider mb-1">City</p>
                  <p className="text-light">{profile.city || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-xs text-subtle uppercase tracking-wider mb-1">Address</p>
                  <p className="text-light">{profile.address || 'Not provided'}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-6">
          <h3 className="text-xs tracking-widest uppercase text-subtle mb-4">Account Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-xs text-subtle uppercase tracking-wider">Member since</span>
              <span className="text-light text-sm">
                {new Date(profile.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-subtle uppercase tracking-wider">Last updated</span>
              <span className="text-light text-sm">
                {new Date(profile.updated_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
