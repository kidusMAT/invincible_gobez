'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getProduct } from '@/lib/api'
import RewardBar from '@/components/ui/RewardBar'
import { ArrowLeft, ShoppingBag, Trophy } from 'lucide-react'
import Link from 'next/link'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const ICONS = { hoodie: '👕', tee: '👕', cap: '🧢', bag: '👜', other: '📦' }

export default function ProductPage() {
  const { id }   = useParams()
  const router   = useRouter()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [size, setSize]       = useState('M')

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch(() => router.push('/shop'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-dim text-sm tracking-widest animate-pulse uppercase">Loading...</div>
    </main>
  )

  if (!product) return null

  const hasCategory = ['hoodie', 'tee'].includes(product.category)
  const lowStock    = product.stock > 0 && product.stock <= 8

  return (
    <main>
      <RewardBar />

      <div className="px-6 py-4 border-b border-border">
        <Link href="/shop" className="flex items-center gap-2 text-subtle text-xs tracking-widest uppercase hover:text-light transition-colors w-fit">
          <ArrowLeft size={14} /> Back to shop
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-0 min-h-[70vh]">
        {/* Image */}
        <div className="bg-[#111] flex items-center justify-center aspect-square md:aspect-auto border-r border-border relative">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[120px] opacity-10">{ICONS[product.category] || '📦'}</span>
          )}
          {product.badge && (
            <span className={`absolute top-4 left-4 text-[9px] tracking-widest px-2 py-1 rounded-sm uppercase font-medium
              ${product.badge === 'live' ? 'bg-red text-white' : product.badge === 'new' ? 'bg-bright text-bg' : 'bg-card text-dim'}`}>
              {product.badge}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-8 flex flex-col justify-between">
          <div>
            <p className="text-[11px] tracking-widest text-dim uppercase mb-2">{product.creator_name}</p>
            <h1 className="text-3xl font-medium tracking-tight text-bright mb-2">{product.name}</h1>
            <p className="text-2xl font-medium text-bright mb-6">{Number(product.price).toLocaleString()} ETB</p>

            {product.description && (
              <p className="text-sm text-subtle leading-relaxed mb-6">{product.description}</p>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-2 h-2 rounded-full ${product.stock === 0 ? 'bg-dim' : lowStock ? 'bg-red' : 'bg-bright'}`} />
              <span className={`text-xs tracking-widest uppercase ${product.stock === 0 ? 'text-dim' : lowStock ? 'text-red' : 'text-subtle'}`}>
                {product.stock === 0 ? 'Sold out' : lowStock ? `Only ${product.stock} left` : `${product.stock} available`}
              </span>
            </div>

            {/* Sizes */}
            {hasCategory && (
              <div className="mb-6">
                <p className="text-[11px] tracking-widest text-dim uppercase mb-3">Select size</p>
                <div className="flex gap-2 flex-wrap">
                  {SIZES.map(s => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`px-4 py-2 text-xs tracking-widest border rounded-sm transition-all ${
                        size === s
                          ? 'bg-bright text-bg border-bright'
                          : 'bg-card border-muted text-subtle hover:border-subtle hover:text-light'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Reward notice */}
            <div className="bg-card border border-muted rounded p-4 flex gap-3 items-start mb-6">
              <Trophy size={16} className="text-bright flex-shrink-0 mt-0.5" />
              <p className="text-xs text-subtle leading-relaxed">
                This purchase gives you <strong className="text-light">1 entry</strong> in the next reward draw.
                Every 100 pieces sold, <strong className="text-light">one buyer wins 10,000 ETB</strong> cash.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-col gap-3">
            {product.stock === 0 ? (
              <button disabled className="w-full bg-muted text-dim py-4 text-xs tracking-widest uppercase rounded-sm cursor-not-allowed">
                Sold out
              </button>
            ) : (
              <Link
                href={`/checkout?product=${product.id}&size=${size}`}
                className="w-full bg-bright text-bg py-4 text-xs tracking-widest uppercase rounded-sm font-medium hover:bg-light transition-colors text-center flex items-center justify-center gap-2"
              >
                <ShoppingBag size={14} /> Order now
              </Link>
            )}
            <Link
              href="/shop"
              className="w-full border border-muted text-subtle py-4 text-xs tracking-widest uppercase rounded-sm hover:border-subtle hover:text-light transition-colors text-center"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 py-6 flex justify-between items-center border-t border-border">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <span className="text-[11px] text-[#2a2a2a] tracking-wider">© 2025 Gobez</span>
      </footer>
    </main>
  )
}
