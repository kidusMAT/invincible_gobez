'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Check, X, Eye, Edit } from 'lucide-react'

export default function AdminCreators() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [creators, setCreators] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('approved')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchData()
  }, [isAuthenticated, router, activeTab])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('access_token')
      
      if (activeTab === 'approved') {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/creators/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await res.json()
        setCreators(Array.isArray(data) ? data : data.results || [])
      } else {
        // For applications, we'd need to create this endpoint
        setApplications([])
      }
    } catch (err) {
      console.error('Failed to fetch creators:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (creatorId) => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/creators/${creatorId}/approve/`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'approved' })
      })
      fetchData()
    } catch (err) {
      console.error('Failed to approve creator:', err)
    }
  }

  const handleReject = async (creatorId) => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/creators/${creatorId}/approve/`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'rejected' })
      })
      fetchData()
    } catch (err) {
      console.error('Failed to reject creator:', err)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-subtle">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <Link href="/admin" className="flex items-center gap-2 text-sm text-subtle hover:text-light mb-6">
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-medium text-bright tracking-tight">Creators</h1>
        </div>

        <div className="flex gap-2 mb-6 border-b border-border">
          {['approved', 'pending', 'rejected'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-xs tracking-widest uppercase transition-colors ${
                activeTab === tab
                  ? 'text-bright border-b-2 border-bright'
                  : 'text-subtle hover:text-light'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'approved' && (
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            {creators.length === 0 ? (
              <div className="p-8 text-center text-subtle">No approved creators yet</div>
            ) : (
              <table className="w-full">
                <thead className="bg-bg border-b border-border">
                  <tr>
                    <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Creator</th>
                    <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Handle</th>
                    <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Platform</th>
                    <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Products</th>
                    <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Revenue Share</th>
                    <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {creators.map((creator) => (
                    <tr key={creator.id} className="border-b border-border hover:bg-bg transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-border flex items-center justify-center text-bright text-sm font-medium">
                            {creator.name?.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm text-light">{creator.name}</p>
                            <p className="text-xs text-subtle">{creator.followers}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-light">{creator.handle}</td>
                      <td className="px-6 py-4 text-sm text-light">{creator.platform}</td>
                      <td className="px-6 py-4 text-sm text-light">{creator.product_count || 0}</td>
                      <td className="px-6 py-4 text-sm text-light">{creator.revenue_share}%</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-2 text-subtle hover:text-light transition-colors">
                            <Eye size={16} />
                          </button>
                          <button className="p-2 text-subtle hover:text-light transition-colors">
                            <Edit size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'pending' && (
          <div className="bg-surface border border-border rounded-lg p-8 text-center text-subtle">
            Pending creator applications will appear here
          </div>
        )}

        {activeTab === 'rejected' && (
          <div className="bg-surface border border-border rounded-lg p-8 text-center text-subtle">
            Rejected creator applications will appear here
          </div>
        )}
      </div>
    </main>
  )
}
