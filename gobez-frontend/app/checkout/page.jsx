'use client'
import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { getProduct, placeOrder } from '@/lib/api'
import { Trophy, Check, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const CITIES = ['Addis Ababa','Dire Dawa','Mekelle','Gondar','Hawassa','Bahir Dar','Adama','Other']
const PAYMENT_OPTIONS = [
  { value:'telebirr',    label:'Telebirr',         desc:'+251 9XX XXX XXX' },
  { value:'cbe_birr',    label:'CBE Birr',          desc:'Commercial Bank' },
  { value:'bank',        label:'Bank Transfer',     desc:'Manual transfer' },
  { value:'on_delivery', label:'Pay on Delivery',   desc:'Addis Ababa only' },
]

function CheckoutContent() {
  const params  = useSearchParams()
  const router  = useRouter()
  const pid     = params.get('product')
  const psize   = params.get('size') || 'M'

  const [product,  setProduct]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success,  setSuccess]  = useState(null)
  const [error,    setError]    = useState('')
  const [payment,  setPayment]  = useState('telebirr')
  const [size,     setSize]     = useState(psize)

  const [form, setForm] = useState({
    first_name:'', last_name:'', phone:'', email:'',
    city:'', address:'',
  })

  useEffect(() => {
    if (!pid) { router.push('/shop'); return }
    getProduct(pid)
      .then(setProduct)
      .catch(() => router.push('/shop'))
      .finally(() => setLoading(false))
  }, [pid])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const total = product ? Number(product.price) + 50 : 0

  async function handleSubmit() {
    const { first_name, last_name, phone, city, address } = form
    if (!first_name || !last_name || !phone || !city || !address) {
      setError('Please fill in all required fields.'); return
    }
    setError('')
    setSubmitting(true)
    try {
      const res = await placeOrder({
        ...form,
        payment_method: payment,
        items: [{ product: Number(pid), size, quantity: 1 }],
      })
      setSuccess(res)
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-dim text-sm tracking-widest animate-pulse uppercase">Loading...</div>
    </main>
  )

  // SUCCESS
  if (success) return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-surface border border-muted flex items-center justify-center mx-auto mb-6">
          <Check size={28} className="text-bright" />
        </div>
        <h1 className="text-2xl font-medium text-bright tracking-tight mb-2">Order placed!</h1>
        <p className="text-sm text-subtle leading-relaxed mb-8 max-w-xs mx-auto">
          We'll confirm your order via phone within 24 hours. You're now entered in the reward draw.
        </p>

        <div className="bg-surface border border-muted rounded-xl p-5 mb-6 text-left">
          <div className="flex justify-between mb-3">
            <span className="text-xs text-dim tracking-widest uppercase">Order ID</span>
            <span className="text-sm text-bright font-medium">#{success.order_id}</span>
          </div>
          <div className="flex justify-between mb-3">
            <span className="text-xs text-dim tracking-widest uppercase">Total paid</span>
            <span className="text-sm text-bright font-medium">{Number(success.total).toLocaleString()} ETB</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-border">
            <span className="text-xs text-dim tracking-widest uppercase flex items-center gap-1">
              <Trophy size={12} /> Reward entry
            </span>
            <span className="text-sm text-bright font-medium">
              #{success.reward_entry} · Batch {success.batch_number}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href={`/track?order=${success.order_id}`}
            className="w-full bg-bright text-bg py-3 text-xs tracking-widest uppercase rounded-sm font-medium hover:bg-light transition-colors text-center"
          >
            Track your order
          </Link>
          <Link
            href="/shop"
            className="w-full border border-muted text-subtle py-3 text-xs tracking-widest uppercase rounded-sm hover:border-subtle hover:text-light transition-colors text-center"
          >
            Keep shopping
          </Link>
        </div>
      </div>
    </main>
  )

  return (
    <main className="max-w-lg mx-auto px-6 py-10">
      <Link href={`/product/${pid}`} className="flex items-center gap-2 text-subtle text-xs tracking-widest uppercase hover:text-light transition-colors mb-8 w-fit">
        <ArrowLeft size={14} /> Back
      </Link>

      <h1 className="text-2xl font-medium tracking-tight text-bright mb-8">Place your order</h1>

      {/* Order summary */}
      {product && (
        <div className="bg-surface border border-muted rounded-xl p-4 flex gap-4 items-center mb-8">
          <div className="w-14 h-14 bg-card rounded flex items-center justify-center text-2xl flex-shrink-0">
            {product.image ? (
              <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded" />
            ) : '👕'}
          </div>
          <div className="flex-1">
            <p className="text-sm text-light">{product.name}</p>
            <p className="text-[11px] text-dim tracking-widest uppercase mt-0.5">{product.creator_name} · Size {size}</p>
          </div>
          <span className="text-sm font-medium text-bright">{Number(product.price).toLocaleString()} ETB</span>
        </div>
      )}

      {/* Customer details */}
      <section className="mb-6">
        <p className="text-[11px] tracking-widest text-dim uppercase mb-4 pb-2 border-b border-border">Your details</p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">First name *</label>
            <input value={form.first_name} onChange={set('first_name')} placeholder="Abebe"
              className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
          </div>
          <div>
            <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">Last name *</label>
            <input value={form.last_name} onChange={set('last_name')} placeholder="Kebede"
              className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
          </div>
        </div>
        <div className="mb-3">
          <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">Phone number *</label>
          <input value={form.phone} onChange={set('phone')} type="tel" placeholder="+251 91 234 5678"
            className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
        </div>
        <div>
          <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">Email (optional)</label>
          <input value={form.email} onChange={set('email')} type="email" placeholder="your@email.com"
            className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
        </div>
      </section>

      {/* Delivery */}
      <section className="mb-6">
        <p className="text-[11px] tracking-widest text-dim uppercase mb-4 pb-2 border-b border-border">Delivery address</p>
        <div className="mb-3">
          <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">City *</label>
          <select value={form.city} onChange={set('city')}
            className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors appearance-none cursor-pointer">
            <option value="">Select city</option>
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">Address / Landmark *</label>
          <input value={form.address} onChange={set('address')} placeholder="e.g. Bole, near Edna Mall"
            className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
        </div>
      </section>

      {/* Payment */}
      <section className="mb-6">
        <p className="text-[11px] tracking-widest text-dim uppercase mb-4 pb-2 border-b border-border">Payment method</p>
        <div className="flex flex-col gap-2">
          {PAYMENT_OPTIONS.map(opt => (
            <div
              key={opt.value}
              onClick={() => setPayment(opt.value)}
              className={`flex items-center gap-3 px-4 py-3 rounded border cursor-pointer transition-all ${
                payment === opt.value ? 'border-bright bg-surface' : 'border-muted bg-card hover:border-subtle'
              }`}
            >
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                payment === opt.value ? 'border-bright' : 'border-muted'
              }`}>
                {payment === opt.value && <div className="w-2 h-2 rounded-full bg-bright" />}
              </div>
              <span className="text-sm text-light flex-1">{opt.label}</span>
              <span className="text-[11px] text-dim">{opt.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Order total */}
      <div className="bg-surface border border-muted rounded-xl p-4 mb-6">
        <div className="flex justify-between text-sm text-subtle mb-2">
          <span>Item price</span><span>{product ? Number(product.price).toLocaleString() : 0} ETB</span>
        </div>
        <div className="flex justify-between text-sm text-subtle mb-3">
          <span>Delivery fee</span><span>50 ETB</span>
        </div>
        <div className="flex justify-between text-sm font-medium text-bright pt-3 border-t border-border">
          <span>Total</span><span>{total.toLocaleString()} ETB</span>
        </div>
      </div>

      {/* Reward notice */}
      <div className="bg-card border border-muted rounded p-4 flex gap-3 items-start mb-6">
        <Trophy size={16} className="text-bright flex-shrink-0 mt-0.5" />
        <p className="text-xs text-subtle leading-relaxed">
          This purchase gives you <strong className="text-light">1 entry</strong> in the next reward draw.
          When 100 pieces are sold, <strong className="text-light">one buyer wins 10,000 ETB</strong>.
        </p>
      </div>

      {error && (
        <div className="bg-red/10 border border-red text-red text-sm px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full bg-bright text-bg py-4 text-xs tracking-widest uppercase font-medium rounded-sm hover:bg-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? 'Placing order...' : 'Confirm order'}
      </button>
    </main>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p className="text-dim text-sm tracking-widest animate-pulse uppercase">Loading...</p></div>}>
      <CheckoutContent />
    </Suspense>
  )
}
