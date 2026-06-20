'use client'
import { useEffect, useState } from 'react'
import { getRewardCounter } from '@/lib/api'

export default function RewardBar() {
  const [counter, setCounter] = useState({ current_batch: 73, total_sales: 273, batch_number: 4 })

  useEffect(() => {
    getRewardCounter().then(setCounter).catch(() => {})
    const t = setInterval(() => {
      getRewardCounter().then(setCounter).catch(() => {})
    }, 30000)
    return () => clearInterval(t)
  }, [])

  const pct = Math.min(100, Math.round((counter.current_batch / 100) * 100))

  return (
    <div className="bg-surface border-b border-border px-6 py-3 flex items-center gap-4 flex-wrap">
      <span className="text-[11px] tracking-widest text-subtle uppercase whitespace-nowrap">Reward counter</span>
      <div className="flex-1 min-w-[120px]">
        <div className="h-0.5 bg-card rounded overflow-hidden">
          <div className="h-0.5 bg-bright rounded transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-dim"><strong className="text-bright">{counter.current_batch}</strong> / 100</span>
          <span className="text-[10px] text-dim"><strong className="text-bright">{100 - counter.current_batch}</strong> until next winner</span>
        </div>
      </div>
      <span className="text-sm font-medium text-bright whitespace-nowrap">
        10,000 ETB <span className="text-[11px] text-dim font-normal">prize</span>
      </span>
    </div>
  )
}
