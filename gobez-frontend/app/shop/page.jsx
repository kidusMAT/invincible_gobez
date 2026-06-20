'use client'
import { useEffect, useState } from 'react'
import { getProducts } from '@/lib/api'
import ProductCard from '@/components/ui/ProductCard'
import RewardBar from '@/components/ui/RewardBar'
import { SlidersHorizontal } from 'lucide-react'

const CATEGORIES = ['all', 'hoodie', 'tee', 'cap', 'bag', 'other']
const SORTS = [
  { value: 'newest',     label: 'Newest' },
  { value: 'price_low',  label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'stock',      label: 'Least stock first' },
]

export default function ShopPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [category, setCategory] = useState('all')
  const [sort, setSort]         = useState('newest')

  useEffect(() => {
    setLoading(true)
    const params = { sort }
    if (category !== 'all') params.category = category
    getProducts(params)
      .then(data => setProducts(data.results || data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [category, sort])

  return (
    <main>
      <RewardBar />

      {/* Header */}
      <div className="px-6 py-8 border-b border-border">
        <h1 className="text-3xl font-medium tracking-tight text-bright mb-1">All drops</h1>
        <p className="text-sm text-subtle">Every purchase enters you in the next reward draw.</p>
      </div>

      {/* Filters */}
      <div className="px-6 py-4 border-b border-border flex flex-wrap gap-3 items-center">
        <SlidersHorizontal size={14} className="text-dim" />
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`text-[11px] tracking-widest uppercase px-3 py-1.5 rounded-sm border transition-all ${
              category === c
                ? 'bg-bright text-bg border-bright'
                : 'border-muted text-subtle hover:border-subtle hover:text-light'
            }`}
          >
            {c}
          </button>
        ))}
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="ml-auto bg-surface border border-muted text-subtle text-[11px] tracking-widest px-3 py-1.5 rounded-sm outline-none cursor-pointer"
        >
          {SORTS.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="bg-card aspect-square animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 text-dim">
          <p className="text-4xl mb-4">📦</p>
          <p className="text-sm tracking-widest uppercase">No drops in this category yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {/* Footer */}
      <footer className="px-6 py-6 flex justify-between items-center border-t border-border mt-0">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <span className="text-[11px] text-[#2a2a2a] tracking-wider">© 2025 Gobez</span>
      </footer>
    </main>
  )
}
