'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, Edit, Eye, Trash2 } from 'lucide-react'

export default function AdminProducts() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchProducts()
  }, [isAuthenticated, router, filter])

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const url = filter === 'all' 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/products/`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/products/?is_active=${filter === 'active'}`
      
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      setProducts(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      console.error('Failed to fetch products:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (productId, currentStatus) => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${productId}/`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_active: !currentStatus })
      })
      fetchProducts()
    } catch (err) {
      console.error('Failed to update product:', err)
    }
  }

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    try {
      const token = localStorage.getItem('access_token')
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${productId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      fetchProducts()
    } catch (err) {
      console.error('Failed to delete product:', err)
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
          <h1 className="text-3xl font-medium text-bright tracking-tight">Products</h1>
          <button className="flex items-center gap-2 bg-bright text-bg px-4 py-2 text-xs tracking-widest uppercase rounded-sm hover:bg-light transition-colors">
            <Plus size={16} />
            Add Product
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          {['all', 'active', 'inactive'].map((f) => (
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
          {products.length === 0 ? (
            <div className="p-8 text-center text-subtle">No products found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-bg border-b border-border">
                <tr>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Product</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Creator</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Category</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Price</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Stock</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Status</th>
                  <th className="text-left text-xs text-subtle uppercase tracking-wider px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-bg transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded" />
                        ) : (
                          <div className="w-12 h-12 rounded bg-border flex items-center justify-center text-dim">
                            <Eye size={20} />
                          </div>
                        )}
                        <div>
                          <p className="text-sm text-light">{product.name}</p>
                          <p className="text-xs text-subtle">{product.badge}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-light">{product.creator_name}</td>
                    <td className="px-6 py-4 text-sm text-light capitalize">{product.category}</td>
                    <td className="px-6 py-4 text-sm text-light">{product.price} ETB</td>
                    <td className="px-6 py-4 text-sm text-light">{product.stock}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-sm uppercase ${
                        product.is_active 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {product.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button className="p-2 text-subtle hover:text-light transition-colors">
                          <Eye size={16} />
                        </button>
                        <button className="p-2 text-subtle hover:text-light transition-colors">
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleToggleActive(product.id, product.is_active)}
                          className="p-2 text-subtle hover:text-light transition-colors"
                        >
                          {product.is_active ? '🔴' : '🟢'}
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-subtle hover:text-red transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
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
