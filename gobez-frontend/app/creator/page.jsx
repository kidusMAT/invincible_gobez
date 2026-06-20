'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { Plus, Package, TrendingUp, DollarSign, Users, BarChart3 } from 'lucide-react'

export default function CreatorDashboard() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchCreatorData()
  }, [isAuthenticated, router])

  const fetchCreatorData = async () => {
    try {
      const token = localStorage.getItem('access_token')
      
      // Fetch creator's products and stats
      const productsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const productsData = await productsRes.json()
      setProducts(Array.isArray(productsData) ? productsData : productsData.results || [])

      // Calculate stats from products
      const totalSales = productsData.reduce((sum, p) => sum + (p.stock || 0), 0)
      const totalRevenue = productsData.reduce((sum, p) => sum + (p.price * (100 - p.stock) || 0), 0)
      const activeProducts = productsData.filter(p => p.is_active).length

      setStats({
        totalProducts: productsData.length,
        activeProducts,
        totalSales,
        totalRevenue,
        averagePrice: productsData.length > 0 ? totalRevenue / productsData.length : 0,
      })
    } catch (err) {
      console.error('Failed to fetch creator data:', err)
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
      label: 'Total Products',
      value: stats?.totalProducts || 0,
      icon: Package,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      label: 'Active Products',
      value: stats?.activeProducts || 0,
      icon: BarChart3,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
    },
    {
      label: 'Total Sales',
      value: stats?.totalSales || 0,
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
    },
    {
      label: 'Total Revenue',
      value: `${stats?.totalRevenue?.toLocaleString() || 0} ETB`,
      icon: DollarSign,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-400/10',
    },
  ]

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-medium text-bright tracking-tight">Creator Dashboard</h1>
            <p className="text-sm text-subtle mt-1">Manage your products and track performance</p>
          </div>
          <button className="flex items-center gap-2 bg-bright text-bg px-4 py-2 text-xs tracking-widest uppercase rounded-sm hover:bg-light transition-colors">
            <Plus size={16} />
            Add Product
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
          {['overview', 'products', 'analytics', 'settings'].map((tab) => (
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
              <p className="text-sm text-subtle mb-6">
                Welcome to your creator dashboard. Here you can manage your products, track sales, and view analytics.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-bg border border-border rounded-lg p-4">
                  <h3 className="text-sm font-medium text-bright mb-3">Recent Products</h3>
                  {products.slice(0, 3).map((product) => (
                    <div key={product.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div>
                        <p className="text-sm text-light">{product.name}</p>
                        <p className="text-xs text-subtle">{product.price} ETB</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-sm uppercase ${
                        product.is_active 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-bg border border-border rounded-lg p-4">
                  <h3 className="text-sm font-medium text-bright mb-3">Quick Actions</h3>
                  <div className="space-y-2">
                    <button className="w-full text-left text-xs text-subtle hover:text-light py-2 px-3 rounded hover:bg-border transition-colors">
                      Add new product
                    </button>
                    <button className="w-full text-left text-xs text-subtle hover:text-light py-2 px-3 rounded hover:bg-border transition-colors">
                      View sales analytics
                    </button>
                    <button className="w-full text-left text-xs text-subtle hover:text-light py-2 px-3 rounded hover:bg-border transition-colors">
                      Update profile
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-bright">My Products</h2>
              </div>
              
              {products.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-subtle mx-auto mb-4" />
                  <p className="text-sm text-subtle">No products yet</p>
                  <button className="mt-4 bg-bright text-bg px-4 py-2 text-xs tracking-widest uppercase rounded-sm hover:bg-light transition-colors">
                    Add your first product
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {products.map((product) => (
                    <div key={product.id} className="bg-bg border border-border rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded" />
                        ) : (
                          <div className="w-16 h-16 rounded bg-border flex items-center justify-center text-dim">
                            <Package size={24} />
                          </div>
                        )}
                        <div>
                          <p className="text-sm text-light">{product.name}</p>
                          <p className="text-xs text-subtle">{product.category} · {product.price} ETB</p>
                          <p className="text-xs text-dim mt-1">{product.stock} in stock</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs px-2 py-1 rounded-sm uppercase ${
                          product.is_active 
                            ? 'bg-green-500/10 text-green-400' 
                            : 'bg-red-500/10 text-red-400'
                        }`}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <button className="text-xs text-subtle hover:text-light transition-colors">
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <h2 className="text-lg font-medium text-bright mb-4">Analytics</h2>
              <p className="text-sm text-subtle">
                Detailed sales analytics and performance metrics will be displayed here.
              </p>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-bg border border-border rounded-lg p-4">
                  <p className="text-xs text-subtle uppercase tracking-wider mb-2">Revenue This Month</p>
                  <p className="text-xl font-medium text-bright">0 ETB</p>
                </div>
                <div className="bg-bg border border-border rounded-lg p-4">
                  <p className="text-xs text-subtle uppercase tracking-wider mb-2">Orders This Month</p>
                  <p className="text-xl font-medium text-bright">0</p>
                </div>
                <div className="bg-bg border border-border rounded-lg p-4">
                  <p className="text-xs text-subtle uppercase tracking-wider mb-2">Conversion Rate</p>
                  <p className="text-xl font-medium text-bright">0%</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h2 className="text-lg font-medium text-bright mb-4">Settings</h2>
              <p className="text-sm text-subtle">
                Creator account settings and preferences will be displayed here.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
