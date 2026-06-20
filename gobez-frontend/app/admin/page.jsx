'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { Users, Package, ShoppingCart, Trophy, TrendingUp, DollarSign } from 'lucide-react'

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    // Check if user is admin (you can add admin field to user model)
    // For now, we'll assume authenticated users can access admin
    fetchStats()
  }, [isAuthenticated, router])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('access_token')
      
      // Fetch various stats in parallel
      const [creatorsRes, productsRes, ordersRes, winnersRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/creators/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/winners/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
      ])

      const creators = await creatorsRes.json()
      const products = await productsRes.json()
      const orders = await ordersRes.json()
      const winners = await winnersRes.json()

      const creatorsData = Array.isArray(creators) ? creators : creators.results || []
      const productsData = Array.isArray(products) ? products : products.results || []
      const ordersData = Array.isArray(orders) ? orders : orders.results || []
      const winnersData = Array.isArray(winners) ? winners : winners.results || []

      // Calculate total revenue
      const totalRevenue = ordersData
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + parseFloat(o.total || 0), 0)

      setStats({
        totalCreators: creatorsData.length,
        totalProducts: productsData.length,
        totalOrders: ordersData.length,
        totalWinners: winnersData.length,
        totalRevenue,
        pendingOrders: ordersData.filter(o => o.status === 'pending').length,
        activeProducts: productsData.filter(p => p.is_active).length,
      })
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-subtle">Loading dashboard...</div>
      </main>
    )
  }

  const statCards = [
    {
      label: 'Total Creators',
      value: stats?.totalCreators || 0,
      icon: Users,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts || 0,
      icon: Package,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
    },
    {
      label: 'Total Winners',
      value: stats?.totalWinners || 0,
      icon: Trophy,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/10',
    },
    {
      label: 'Total Revenue',
      value: `${stats?.totalRevenue?.toLocaleString() || 0} ETB`,
      icon: DollarSign,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-400/10',
    },
    {
      label: 'Pending Orders',
      value: stats?.pendingOrders || 0,
      icon: TrendingUp,
      color: 'text-orange-400',
      bgColor: 'bg-orange-400/10',
    },
  ]

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-medium text-bright tracking-tight">Admin Dashboard</h1>
            <p className="text-sm text-subtle mt-1">Manage creators, products, and orders</p>
          </div>
          <div className="text-sm text-subtle">
            Welcome, {user?.first_name}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-surface border border-border rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-subtle uppercase tracking-wider mb-1">{stat.label}</p>
                  <p className="text-2xl font-medium text-bright">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                  <stat.icon size={24} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          {['overview', 'creators', 'products', 'orders', 'winners'].map((tab) => (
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

        {/* Tab Content */}
        <div className="bg-surface border border-border rounded-lg p-6">
          {activeTab === 'overview' && (
            <div>
              <h2 className="text-lg font-medium text-bright mb-4">Overview</h2>
              <p className="text-sm text-subtle">
                Welcome to the Gobez admin dashboard. Use the tabs above to manage different aspects of the platform.
              </p>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-bg border border-border rounded-lg p-4">
                  <h3 className="text-sm font-medium text-bright mb-2">Quick Actions</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setActiveTab('creators')}
                      className="w-full text-left text-xs text-subtle hover:text-light py-2 px-3 rounded hover:bg-border transition-colors"
                    >
                      Review creator applications
                    </button>
                    <button
                      onClick={() => setActiveTab('products')}
                      className="w-full text-left text-xs text-subtle hover:text-light py-2 px-3 rounded hover:bg-border transition-colors"
                    >
                      Add new product
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="w-full text-left text-xs text-subtle hover:text-light py-2 px-3 rounded hover:bg-border transition-colors"
                    >
                      Process pending orders
                    </button>
                  </div>
                </div>
                <div className="bg-bg border border-border rounded-lg p-4">
                  <h3 className="text-sm font-medium text-bright mb-2">Recent Activity</h3>
                  <p className="text-xs text-subtle">
                    {stats?.pendingOrders > 0 
                      ? `${stats.pendingOrders} orders pending processing`
                      : 'No pending orders'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'creators' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-bright">Creators</h2>
                <button className="text-xs bg-bright text-bg px-4 py-2 rounded-sm hover:bg-light transition-colors">
                  Add Creator
                </button>
              </div>
              <p className="text-sm text-subtle">Manage creator accounts and applications</p>
              <div className="mt-4 text-xs text-dim">
                Creator management interface will be implemented here
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-bright">Products</h2>
                <button className="text-xs bg-bright text-bg px-4 py-2 rounded-sm hover:bg-light transition-colors">
                  Add Product
                </button>
              </div>
              <p className="text-sm text-subtle">Manage product inventory and pricing</p>
              <div className="mt-4 text-xs text-dim">
                Product management interface will be implemented here
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-bright">Orders</h2>
                <div className="flex gap-2">
                  <button className="text-xs bg-surface border border-border text-subtle px-3 py-2 rounded-sm hover:border-subtle transition-colors">
                    Export
                  </button>
                </div>
              </div>
              <p className="text-sm text-subtle">Manage order fulfillment and shipping</p>
              <div className="mt-4 text-xs text-dim">
                Order management interface will be implemented here
              </div>
            </div>
          )}

          {activeTab === 'winners' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-bright">Winners</h2>
                <button className="text-xs bg-surface border border-border text-subtle px-3 py-2 rounded-sm hover:border-subtle transition-colors">
                  Announce Winner
                </button>
              </div>
              <p className="text-sm text-subtle">Manage prize distribution and winner announcements</p>
              <div className="mt-4 text-xs text-dim">
                Winner management interface will be implemented here
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
