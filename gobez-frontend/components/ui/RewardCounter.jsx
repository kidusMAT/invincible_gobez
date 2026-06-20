'use client'
import { useEffect, useState } from 'react'
import { getRewardCounter } from '@/lib/api'
import { Trophy } from 'lucide-react'

export default function RewardCounter() {
  const [counter, setCounter] = useState({ current_batch: 73, total_sales: 273, batch_number: 4 })
  const [secs, setSecs]       = useState(2 * 3600 + 47 * 60 + 33)

  useEffect(() => {
    getRewardCounter().then(setCounter).catch(() => {})
    const t = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [])

  const h   = String(Math.floor(secs / 3600)).padStart(2, '0')
  const m   = String(Math.floor((secs % 3600) / 60)).padStart(2, '0')
  const s   = String(secs % 60).padStart(2, '0')
  const pct = Math.min(100, Math.round((counter.current_batch / 100) * 100))

  return (
    <div className="bg-surface border border-muted rounded-xl p-6 max-w-sm w-full mx-auto">
      {/* Countdown */}
      <div className="flex items-center justify-between mb-5">
        <span className="text-[11px] tracking-widest text-subtle uppercase">Next reward in</span>
        <div className="flex gap-2">
          {[h, m, s].map((v, i) => (
            <div key={i} className="text-center">
              <span className="block bg-card px-2 py-1 rounded text-bright font-medium text-base min-w-[32px] text-center">{v}</span>
              <span className="text-[9px] text-dim tracking-widest mt-1 block uppercase">
                {['hrs','min','sec'][i]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-1">
        <div className="h-1 bg-card rounded overflow-hidden">
          <div
            className="h-1 bg-bright rounded transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="flex justify-between text-xs text-dim mb-5">
        <span><strong className="text-bright">{counter.current_batch}</strong> bought</span>
        <span><strong className="text-bright">{100 - counter.current_batch}</strong> remaining</span>
      </div>

      {/* Prize */}
      <div className="flex items-end justify-between pt-4 border-t border-border">
        <div>
          <p className="text-[10px] tracking-widest text-dim uppercase mb-1">Cash prize</p>
          <p className="text-3xl font-medium text-bright tracking-tight">10,000 ETB</p>
          <p className="text-[11px] text-dim mt-1 tracking-wider">one random buyer wins</p>
        </div>
        <div className="bg-card border border-muted rounded p-3 text-center">
          <Trophy size={20} className="text-bright mx-auto mb-1" />
          <span className="text-[10px] text-dim tracking-widest uppercase block">Batch #{counter.batch_number}</span>
        </div>
      </div>
    </div>
  )
}
