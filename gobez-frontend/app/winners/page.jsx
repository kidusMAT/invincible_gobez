'use client'
import { useEffect, useState } from 'react'
import { getWinners, getRewardCounter } from '@/lib/api'
import { Trophy, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import RewardBar from '@/components/ui/RewardBar'

export default function WinnersPage() {
  const [winners, setWinners] = useState([])
  const [counter, setCounter] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getWinners(), getRewardCounter()])
      .then(([w, c]) => { setWinners(w.results || w); setCounter(c) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <main>
      <RewardBar />
      <div className="px-6 py-4 border-b border-border">
        <Link href="/" className="flex items-center gap-2 text-subtle text-xs tracking-widest uppercase hover:text-light transition-colors w-fit">
          <ArrowLeft size={14} /> Home
        </Link>
      </div>

      <div className="px-6 py-10 text-center border-b border-border">
        <div className="w-14 h-14 rounded-full bg-surface border border-muted flex items-center justify-center mx-auto mb-4">
          <Trophy size={24} className="text-bright" />
        </div>
        <h1 className="text-3xl font-medium tracking-tight text-bright mb-2">Hall of Winners</h1>
        <p className="text-sm text-subtle max-w-sm mx-auto leading-relaxed">Every 100 pieces sold, one lucky buyer wins 10,000 ETB. These are the gobez winners.</p>
      </div>

      {counter && (
        <div className="grid grid-cols-3 gap-px bg-border border-b border-border">
          {[
            { label:'Total sold',     value: counter.total_sales },
            { label:'Winners so far', value: counter.batch_number - 1 },
            { label:'ETB given away', value: `${((counter.batch_number-1)*10000).toLocaleString()}` },
          ].map(s => (
            <div key={s.label} className="bg-card px-6 py-6 text-center">
              <p className="text-2xl font-medium text-bright mb-1">{s.value}</p>
              <p className="text-[11px] text-dim tracking-widest uppercase">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="max-w-2xl mx-auto px-6 py-10">
        {loading ? (
          <div className="space-y-3">{Array(5).fill(0).map((_,i) => <div key={i} className="h-16 bg-card rounded animate-pulse" />)}</div>
        ) : winners.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🏆</p>
            <p className="text-sm text-dim tracking-widest uppercase mb-2">No winners yet</p>
            <p className="text-xs text-[#333] mb-6">Be the first — every purchase is an entry.</p>
            <Link href="/shop" className="bg-bright text-bg px-6 py-3 text-xs tracking-widest uppercase font-medium rounded-sm hover:bg-light transition-colors inline-block">Shop now</Link>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            {winners.map((w, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-4 bg-card border-b border-[#141414] last:border-0 hover:bg-surface transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-[11px] text-[#333] tracking-widest w-6 text-center">#{i+1}</span>
                  <div className="w-10 h-10 rounded-full bg-surface border border-muted flex items-center justify-center text-xs font-medium text-subtle">
                    {w.winner_name?.slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-light font-medium">{w.winner_name}</p>
                    <p className="text-[11px] text-dim mt-0.5 tracking-widest">{w.product_name} · Batch #{w.batch_number}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-bright">{Number(w.prize_amount).toLocaleString()} ETB</p>
                  <p className="text-[10px] text-dim mt-0.5">{new Date(w.created_at).toLocaleDateString('en-ET',{month:'short',day:'numeric',year:'numeric'})}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && winners.length > 0 && (
          <div className="mt-10 bg-surface border border-muted rounded-xl p-6 text-center">
            <p className="text-sm text-light font-medium mb-2">You could be next</p>
            <p className="text-xs text-subtle mb-5 leading-relaxed">Counter is at <strong className="text-bright">{counter?.current_batch||'?'} / 100</strong>.</p>
            <Link href="/shop" className="bg-bright text-bg px-8 py-3 text-xs tracking-widest uppercase font-medium rounded-sm hover:bg-light transition-colors inline-block">Shop now</Link>
          </div>
        )}
      </div>

      <footer className="px-6 py-6 flex justify-between items-center border-t border-border">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <span className="text-[11px] text-[#2a2a2a]">© 2025 Gobez</span>
      </footer>
    </main>
  )
}
