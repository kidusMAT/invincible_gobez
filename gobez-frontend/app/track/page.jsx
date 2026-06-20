'use client'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getOrder } from '@/lib/api'
import { Package, Truck, CheckCircle, Clock, Trophy, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const STATUS_STEPS = [
  { key: 'pending',   label: 'Order placed',  Icon: Clock },
  { key: 'confirmed', label: 'Confirmed',      Icon: CheckCircle },
  { key: 'shipped',   label: 'Shipped',        Icon: Truck },
  { key: 'delivered', label: 'Delivered',      Icon: Package },
]
const STATUS_INDEX = { pending:0, confirmed:1, shipped:2, delivered:3 }

function TrackContent() {
  const params = useSearchParams()
  const [orderId, setOrderId] = useState(params.get('order') || '')
  const [order,   setOrder]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  useEffect(() => {
    if (params.get('order')) fetchOrder(params.get('order'))
  }, [])

  async function fetchOrder(id) {
    if (!id) { setError('Please enter an order ID.'); return }
    setLoading(true); setError(''); setOrder(null)
    try { setOrder(await getOrder(id)) }
    catch { setError('Order not found. Please check your order ID.') }
    finally { setLoading(false) }
  }

  const stepIndex = order ? (STATUS_INDEX[order.status] ?? 0) : -1

  return (
    <main className="max-w-lg mx-auto px-6 py-10">
      <Link href="/" className="flex items-center gap-2 text-subtle text-xs tracking-widest uppercase hover:text-light transition-colors mb-8 w-fit">
        <ArrowLeft size={14} /> Home
      </Link>
      <h1 className="text-2xl font-medium tracking-tight text-bright mb-2">Track your order</h1>
      <p className="text-sm text-subtle mb-8">Enter your order ID to check your delivery status.</p>

      <div className="flex mb-10">
        <input value={orderId} onChange={e => setOrderId(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchOrder(orderId)}
          placeholder="Order ID e.g. 42"
          className="flex-1 bg-card border border-muted text-bright px-4 py-3 text-sm rounded-l outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
        <button onClick={() => fetchOrder(orderId)} disabled={loading}
          className="bg-bright text-bg px-6 py-3 text-xs tracking-widest uppercase font-medium rounded-r hover:bg-light transition-colors disabled:opacity-50">
          {loading ? '...' : 'Track'}
        </button>
      </div>

      {error && <div className="bg-red/10 border border-red text-red text-sm px-4 py-3 rounded mb-6">{error}</div>}

      {order && (
        <div className="animate-fade-in space-y-4">
          {/* Summary */}
          <div className="bg-surface border border-muted rounded-xl p-5">
            <div className="flex justify-between mb-4">
              <div><p className="text-[11px] text-dim tracking-widest uppercase mb-1">Order</p><p className="text-lg font-medium text-bright">#{order.id}</p></div>
              <div className="text-right"><p className="text-[11px] text-dim tracking-widest uppercase mb-1">Total</p><p className="text-lg font-medium text-bright">{Number(order.total).toLocaleString()} ETB</p></div>
            </div>
            <div className="flex justify-between border-t border-border pt-4">
              <div><p className="text-[11px] text-dim tracking-widest uppercase mb-1">Customer</p><p className="text-sm text-light">{order.first_name} {order.last_name}</p></div>
              <div className="text-right"><p className="text-[11px] text-dim tracking-widest uppercase mb-1">City</p><p className="text-sm text-light">{order.city}</p></div>
            </div>
          </div>

          {/* Stepper */}
          <div className="bg-surface border border-muted rounded-xl p-5">
            <p className="text-[11px] tracking-widest text-dim uppercase mb-6">Delivery status</p>
            <div className="flex flex-col">
              {STATUS_STEPS.map(({ key, label, Icon }, i) => {
                const done = i <= stepIndex, isLast = i === STATUS_STEPS.length - 1
                return (
                  <div key={key} className="flex gap-4 items-start">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${done ? 'bg-bright border-bright' : 'bg-card border-muted'}`}>
                        <Icon size={14} className={done ? 'text-bg' : 'text-dim'} />
                      </div>
                      {!isLast && <div className={`w-px my-1 ${done ? 'bg-bright/30' : 'bg-border'}`} style={{minHeight:24}} />}
                    </div>
                    <div className="pb-5">
                      <p className={`text-sm font-medium ${done ? 'text-bright' : 'text-dim'}`}>{label}</p>
                      {i === stepIndex && order.status !== 'delivered' && <p className="text-[11px] text-subtle mt-0.5">In progress</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Items */}
          {order.items?.length > 0 && (
            <div className="bg-surface border border-muted rounded-xl p-5">
              <p className="text-[11px] tracking-widest text-dim uppercase mb-4">Items</p>
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-[#141414] last:border-0">
                  <div>
                    <p className="text-sm text-light">{item.product_name}</p>
                    {item.size && <p className="text-[11px] text-dim mt-0.5">Size: {item.size}</p>}
                  </div>
                  <p className="text-sm text-bright">{Number(item.line_total).toLocaleString()} ETB</p>
                </div>
              ))}
            </div>
          )}

          {/* Reward entry */}
          <div className="bg-card border border-muted rounded-xl p-5 flex items-center gap-4">
            <Trophy size={24} className="text-bright flex-shrink-0" />
            <div>
              <p className="text-sm text-light font-medium">Reward entry #{order.reward_entry}</p>
              <p className="text-[11px] text-dim mt-0.5">Batch #{order.batch_number} · You're in the draw!</p>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-16 pt-6 border-t border-border flex justify-between">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <span className="text-[11px] text-[#2a2a2a]">© 2025 Gobez</span>
      </footer>
    </main>
  )
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p className="text-dim text-sm tracking-widest animate-pulse uppercase">Loading...</p></div>}>
      <TrackContent />
    </Suspense>
  )
}
