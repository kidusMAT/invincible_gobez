import Link from 'next/link'
import RewardCounter from '@/components/ui/RewardCounter'
import { getProducts, getWinners } from '@/lib/api'
import ProductCard from '@/components/ui/ProductCard'

async function getData() {
  try {
    const [products, winners] = await Promise.all([
      getProducts({ sort: 'newest' }),
      getWinners(),
    ])
    return { products: products.results || products, winners: winners.results || winners }
  } catch { return { products: [], winners: [] } }
}

export default async function HomePage() {
  const { products, winners } = await getData()
  const featured = products.slice(0, 4)

  return (
    <main>
      {/* HERO */}
      <section className="px-6 pt-16 pb-12 text-center border-b border-border">
        <p className="text-[11px] tracking-[0.3em] text-subtle uppercase mb-6">
          Everyone is gobez in their own way
        </p>
        <h1 className="text-5xl md:text-6xl font-medium tracking-tight text-bright leading-[1.05] mb-4">
          Wear it.<br /><span className="text-muted">Win big.</span>
        </h1>
        <p className="text-sm text-subtle max-w-sm mx-auto leading-relaxed mb-10">
          Premium streetwear from Ethiopia's creators. Every 100 pieces sold, one buyer wins 10,000 ETB cash.
        </p>

        <RewardCounter />

        <div className="flex gap-4 justify-center mt-10 flex-wrap">
          <Link
            href="/shop"
            className="bg-bright text-bg px-8 py-3 text-xs tracking-widest uppercase font-medium rounded-sm hover:bg-light transition-colors"
          >
            Shop now
          </Link>
          <Link
            href="/creators"
            className="border border-muted text-subtle px-8 py-3 text-xs tracking-widest uppercase rounded-sm hover:border-subtle hover:text-light transition-colors"
          >
            For creators
          </Link>
        </div>
      </section>

      {/* RECENT WINNERS */}
      {winners.length > 0 && (
        <section className="px-6 py-10 border-b border-border">
          <div className="flex justify-between items-center mb-6">
            <p className="text-[11px] tracking-widest text-dim uppercase">Recent winners</p>
            <Link href="/winners" className="text-[11px] text-subtle tracking-widest hover:text-light transition-colors">
              View all
            </Link>
          </div>
          <div className="border border-border rounded-lg overflow-hidden">
            {winners.slice(0, 3).map((w, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-4 bg-card border-b border-[#141414] last:border-0 hover:bg-surface transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-surface border border-muted flex items-center justify-center text-[11px] text-subtle font-medium">
                    {w.winner_name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-light">{w.winner_name}</p>
                    <p className="text-[11px] text-dim tracking-wider mt-0.5">{w.product_name} · Batch #{w.batch_number}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-bright">{Number(w.prize_amount).toLocaleString()} ETB</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FEATURED DROPS */}
      <section className="py-10 border-b border-border">
        <div className="flex justify-between items-center px-6 mb-6">
          <p className="text-[11px] tracking-widest text-dim uppercase">Latest drops</p>
          <Link href="/shop" className="text-[11px] text-subtle tracking-widest hover:text-light transition-colors">
            All drops
          </Link>
        </div>
        {featured.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <p className="text-center text-dim text-sm py-12">No drops yet — check back soon.</p>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 py-12 border-b border-border">
        <p className="text-[11px] tracking-widest text-dim uppercase mb-8">How it works</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { num:'01', title:'Browse drops', desc:'Find merch from your favourite Ethiopian creators.' },
            { num:'02', title:'Place order', desc:'Pay via Telebirr, CBE Birr, or on delivery.' },
            { num:'03', title:'Get entered', desc:'Every purchase = 1 entry in the reward draw.' },
            { num:'04', title:'Hit 100 — win', desc:'One random buyer wins 10,000 ETB cash.' },
          ].map(s => (
            <div key={s.num}>
              <p className="text-[11px] tracking-widest text-[#333] mb-2">{s.num}</p>
              <p className="text-sm text-light font-medium mb-2">{s.title}</p>
              <p className="text-xs text-dim leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-border">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <div className="flex gap-6">
          {[
            { label:'TikTok', href:'#' },
            { label:'Telegram', href:'#' },
            { label:'Instagram', href:'#' },
          ].map(s => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
              className="text-[11px] tracking-widest text-dim uppercase hover:text-subtle transition-colors">
              {s.label}
            </a>
          ))}
        </div>
        <span className="text-[11px] text-[#2a2a2a] tracking-wider">© 2025 Gobez</span>
      </footer>
    </main>
  )
}
