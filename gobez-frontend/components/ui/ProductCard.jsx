import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'

const BADGE_STYLES = {
  live: 'bg-red text-white',
  new:  'bg-bright text-bg',
  sold: 'bg-card text-dim',
}

const ICONS = {
  hoodie: '👕',
  tee:    '👕',
  cap:    '🧢',
  bag:    '👜',
  other:  '📦',
}

export default function ProductCard({ product }) {
  const stockPct = Math.min(100, Math.round((product.stock / 30) * 100))
  const lowStock = product.stock > 0 && product.stock <= 8

  return (
    <Link href={`/product/${product.id}`} className="group block bg-card hover:bg-surface transition-colors">
      {/* Image */}
      <div className="relative aspect-square bg-[#111] flex items-center justify-center overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-5xl opacity-20">{ICONS[product.category] || '📦'}</span>
        )}

        {/* Badge */}
        <span className={`absolute top-3 left-3 text-[9px] tracking-widest px-2 py-1 rounded-sm uppercase font-medium ${BADGE_STYLES[product.badge] || BADGE_STYLES.new}`}>
          {product.badge}
        </span>

        {/* Hover CTA */}
        <div className="absolute inset-0 flex items-end justify-end p-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="bg-bright text-bg text-[10px] tracking-widest uppercase px-3 py-2 rounded-sm font-medium flex items-center gap-1">
            <ShoppingBag size={12} /> Buy now
          </span>
        </div>

        {/* Stock bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-border">
          <div className="h-0.5 bg-bright transition-all" style={{ width: `${stockPct}%` }} />
        </div>
      </div>

      {/* Body */}
      <div className="p-4 border-t border-border">
        <p className="text-[10px] text-dim tracking-widest uppercase mb-1">{product.creator_name}</p>
        <p className="text-sm text-light mb-3">{product.name}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-bright">
            {Number(product.price).toLocaleString()} ETB
          </span>
          <span className={`text-[10px] tracking-widest uppercase ${lowStock ? 'text-red' : 'text-dim'}`}>
            {product.stock === 0 ? 'Sold out' : lowStock ? `${product.stock} left` : `${product.stock} available`}
          </span>
        </div>
      </div>
    </Link>
  )
}
