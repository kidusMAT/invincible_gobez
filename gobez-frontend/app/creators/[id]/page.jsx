'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getCreator, getProducts } from '@/lib/api'
import ProductCard from '@/components/ui/ProductCard'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import Link from 'next/link'

export default function CreatorProfilePage() {
  const { id }     = useParams()
  const router     = useRouter()
  const [creator, setCreator]   = useState(null)
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([getCreator(id), getProducts({ creator: id })])
      .then(([c, p]) => {
        setCreator(c)
        setProducts(p.results || p)
      })
      .catch(() => router.push('/creators'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-dim text-sm tracking-widest animate-pulse uppercase">Loading...</div>
    </main>
  )

  if (!creator) return null

  return (
    <main>
      {/* Back */}
      <div className="px-6 py-4 border-b border-border">
        <Link href="/creators" className="flex items-center gap-2 text-subtle text-xs tracking-widest uppercase hover:text-light transition-colors w-fit">
          <ArrowLeft size={14} /> All creators
        </Link>
      </div>

      {/* Profile header */}
      <div className="px-6 py-10 border-b border-border">
        <div className="flex items-start gap-5 mb-6">
          <div className="w-16 h-16 rounded-full bg-surface border border-muted flex items-center justify-center text-xl font-medium text-subtle flex-shrink-0">
            {creator.avatar
              ? <img src={creator.avatar} alt={creator.name} className="w-full h-full object-cover rounded-full" />
              : creator.name?.slice(0, 2).toUpperCase()
            }
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="text-2xl font-medium tracking-tight text-bright">{creator.name}</h1>
              {creator.is_verified && (
                <span className="text-[9px] tracking-widest px-2 py-1 bg-bright text-bg rounded-sm uppercase font-medium">
                  Verified
                </span>
              )}
            </div>
            <p className="text-[11px] text-dim tracking-widest mb-2">{creator.handle} · {creator.platform}</p>
            {creator.bio && <p className="text-sm text-subtle leading-relaxed max-w-md">{creator.bio}</p>}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-8">
          {[
            { num: creator.followers || '—', label: 'Followers' },
            { num: creator.product_count ?? products.length, label: 'Drops' },
            { num: creator.total_sales ?? 0, label: 'Total sales' },
          ].map(s => (
            <div key={s.label}>
              <p className="text-xl font-medium text-bright">{s.num}</p>
              <p className="text-[10px] text-dim tracking-widest uppercase mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="py-8">
        <div className="flex justify-between items-center px-6 mb-6">
          <p className="text-[11px] tracking-widest text-dim uppercase">{creator.name}'s drops</p>
          <span className="text-[11px] text-dim">{products.length} item{products.length !== 1 ? 's' : ''}</span>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20 text-dim">
            <p className="text-4xl mb-4">📦</p>
            <p className="text-sm tracking-widest uppercase">No drops yet</p>
            <p className="text-xs text-[#333] mt-2">Check back soon</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="px-6 py-6 flex justify-between items-center border-t border-border">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <span className="text-[11px] text-[#2a2a2a] tracking-wider">© 2025 Gobez</span>
      </footer>
    </main>
  )
}
