'use client'
import { useEffect, useState } from 'react'
import { getWinners, getRewardCounter } from '@/lib/api'

const DEFAULT_ITEMS = [
  { text: 'Drop #4 — Hoodie', highlight: '8 left' },
  { text: 'Next reward', highlight: '27 away' },
  { text: 'New drop live', highlight: 'Creator 02' },
  { text: 'Everyone is gobez', highlight: 'in their own way' },
]

export default function Ticker() {
  const [items, setItems] = useState(DEFAULT_ITEMS)

  useEffect(() => {
    async function load() {
      try {
        const [counter, winners] = await Promise.all([getRewardCounter(), getWinners()])
        const dynamic = [
          { text: 'Reward counter', highlight: `${counter.current_batch} / 100` },
          { text: 'Total sold', highlight: `${counter.total_sales} pieces` },
          ...(winners.results || winners).slice(0, 2).map(w => ({
            text: `${w.winner_name} just won`,
            highlight: `${Number(w.prize_amount).toLocaleString()} ETB`,
          })),
          ...DEFAULT_ITEMS,
        ]
        setItems(dynamic)
      } catch { /* use defaults */ }
    }
    load()
  }, [])

  const doubled = [...items, ...items]

  return (
    <div className="bg-surface border-b border-border overflow-hidden py-2">
      <div className="flex gap-12 whitespace-nowrap animate-ticker" style={{ width: 'max-content' }}>
        {doubled.map((item, i) => (
          <span key={i} className="text-[11px] tracking-widest uppercase text-dim flex-shrink-0">
            <span className="text-bright">{item.highlight}</span> — {item.text}
          </span>
        ))}
      </div>
    </div>
  )
}
