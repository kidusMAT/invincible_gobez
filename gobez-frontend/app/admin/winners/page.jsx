'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Trophy, Check, X, Megaphone } from 'lucide-react'

export default function AdminWinners() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [winners, setWinners] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchWinners()
  }, [isAuthenticated, router, filter])

  const fetchWinners = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/winners/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      let winnersData = Array.isArray(data) ? data : data.results || []
      
      if (filter === 'announced') {
        winnersData = winnersData.filter(w => w.announced)
      } else if (filter === 'unannounced') {
        winnersData = winnersData.filter(w => !w.announced)
      } else if (filter === 'paid') {
        winnersData = winnersData.filter(w => w.paid)
      } else if (filter === 'unpaid') {
        winnersData = winnersData.filter(w => !w.paid)
      }
      
      setWinners(winnersData)
    } catch (err) {
      console.error('Failed to fetch winners:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAnnounce = async (winnerId) => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/winners/${winnerId}/announce/`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ announced: true })
      })
      fetchWinners()
    } catch (err) {
      console.error('Failed to announce winner:', err)
    }
  }

  const handleMarkPaid = async (winnerId) => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/winners/${winnerId}/pay/`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ paid: true })
      })
      fetchWinners()
    } catch (err) {
      console.error('Failed to mark winner as paid:', err)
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
          <h1 className="text-3xl font-medium text-bright tracking-tight">Winners</h1>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'announced', 'unannounced', 'paid', 'unpaid'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-xs tracking-widest uppercase rounded-sm transition-colors ${
                filter === f
                  ? 'bg-bright text-bg'
                  : 'bg-surface border border-border text-subtle hover:border-subtle'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          {winners.length === 0 ? (
            <div className="p-8 text-center text-subtle">No winners found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-bg border-b border-border">
                <tr>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Winner</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Product</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Batch</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Prize</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Announced</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Paid</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {winners.map((winner) => (
                  <tr key={winner.id} className="border-b border-border hover:bg-bg transition-colors">
                    <td className="px-6 py-4 text-sm text-light">{winner.winner_name}</td>
                    <td className="px-6 py-4 text-sm text-light">{winner.product_name}</td>
                    <td className="px-6 py-4 text-sm text-light">#{winner.batch_number}</td>
                    <td className="px-6 py-4 text-sm text-light">{winner.prize_amount} ETB</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-sm uppercase ${
                        winner.announced 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {winner.announced ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-sm uppercase ${
                        winner.paid 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {winner.paid ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {!winner.announced && (
                          <button 
                            onClick={() => handleAnnounce(winner.id)}
                            className="p-2 text-subtle hover:text-blue transition-colors"
                            title="Announce winner"
                          >
                            <Megaphone size={16} />
                          </button>
                        )}
                        {!winner.paid && winner.announced && (
                          <button 
                            onClick={() => handleMarkPaid(winner.id)}
                            className="p-2 text-subtle hover:text-green transition-colors"
                            title="Mark as paid"
                          >
                            <Check size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  )
}
