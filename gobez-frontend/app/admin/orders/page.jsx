'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Eye, Package, CheckCircle, XCircle, Truck } from 'lucide-react'

export default function AdminOrders() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchOrders()
  }, [isAuthenticated, router, filter])

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      let ordersData = Array.isArray(data) ? data : data.results || []
      
      if (filter !== 'all') {
        ordersData = ordersData.filter(order => order.status === filter)
      }
      
      setOrders(ordersData)
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/${orderId}/`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      })
      fetchOrders()
    } catch (err) {
      console.error('Failed to update order status:', err)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500/10 text-yellow-400',
      confirmed: 'bg-blue-500/10 text-blue-400',
      shipped: 'bg-purple-500/10 text-purple-400',
      delivered: 'bg-green-500/10 text-green-400',
      cancelled: 'bg-red-500/10 text-red-400',
    }
    return colors[status] || 'bg-gray-500/10 text-gray-400'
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
          <h1 className="text-3xl font-medium text-bright tracking-tight">Orders</h1>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((f) => (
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
          {orders.length === 0 ? (
            <div className="p-8 text-center text-subtle">No orders found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-bg border-b border-border">
                <tr>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Order ID</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Customer</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Items</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Total</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Payment</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Status</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-border hover:bg-bg transition-colors">
                    <td className="px-6 py-4 text-sm text-light">#{order.id}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-light">{order.first_name} {order.last_name}</p>
                        <p className="text-xs text-subtle">{order.phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-light">{order.items?.length || 0} items</td>
                    <td className="px-6 py-4 text-sm text-light">{order.total} ETB</td>
                    <td className="px-6 py-4 text-sm text-light capitalize">{order.payment_method}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-sm uppercase ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button className="p-2 text-subtle hover:text-light transition-colors">
                          <Eye size={16} />
                        </button>
                        {order.status === 'pending' && (
                          <button 
                            onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                            className="p-2 text-subtle hover:text-green transition-colors"
                            title="Confirm"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        {order.status === 'confirmed' && (
                          <button 
                            onClick={() => handleStatusUpdate(order.id, 'shipped')}
                            className="p-2 text-subtle hover:text-blue transition-colors"
                            title="Mark as shipped"
                          >
                            <Truck size={16} />
                          </button>
                        )}
                        {order.status === 'shipped' && (
                          <button 
                            onClick={() => handleStatusUpdate(order.id, 'delivered')}
                            className="p-2 text-subtle hover:text-green transition-colors"
                            title="Mark as delivered"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                          <button 
                            onClick={() => handleStatusUpdate(order.id, 'cancelled')}
                            className="p-2 text-subtle hover:text-red transition-colors"
                            title="Cancel"
                          >
                            <XCircle size={16} />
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
