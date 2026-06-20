'use client'
import { useEffect, useState } from 'react'
import { getCreators, applyCreator } from '@/lib/api'
import { ArrowRight, X, Check } from 'lucide-react'
import Link from 'next/link'

const PLATFORMS = ['TikTok','Instagram','YouTube','Telegram','Other']

export default function CreatorsPage() {
  const [creators, setCreators] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(false)
  const [success,  setSuccess]  = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error,    setError]    = useState('')
  const [form, setForm] = useState({ name:'', phone:'', handle:'', platform:'', merch_idea:'' })

  useEffect(() => {
    getCreators()
      .then(d => setCreators(d.results || d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleApply() {
    if (!form.name || !form.phone || !form.handle) { setError('Please fill in required fields.'); return }
    setError(''); setSubmitting(true)
    try { await applyCreator(form); setSuccess(true) }
    catch (e) { setError(e.message || 'Something went wrong.') }
    finally { setSubmitting(false) }
  }

  return (
    <main>
      <div className="px-6 py-10 border-b border-border">
        <p className="text-[11px] tracking-widest text-subtle uppercase mb-4">The people behind the drops</p>
        <h1 className="text-3xl font-medium tracking-tight text-bright mb-2">Meet the creators</h1>
        <p className="text-sm text-subtle max-w-md leading-relaxed">Ethiopian creators bringing their vision to life through Gobez. Every drop supports a creator and enters buyers in the reward.</p>
      </div>

      {/* Creators grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {Array(6).fill(0).map((_,i) => <div key={i} className="bg-card h-48 animate-pulse" />)}
        </div>
      ) : creators.length === 0 ? (
        <div className="text-center py-20 text-dim">
          <p className="text-4xl mb-4">🎨</p>
          <p className="text-sm tracking-widest uppercase">No creators yet — be the first!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {creators.map(c => (
            <div key={c.id} className="bg-card hover:bg-surface transition-colors p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-full bg-surface border border-muted flex items-center justify-center text-sm font-medium text-subtle flex-shrink-0">
                  {c.name.slice(0,2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-light font-medium">{c.name}</p>
                  <p className="text-[11px] text-dim tracking-widest mt-0.5">{c.handle}</p>
                </div>
                {c.is_verified && (
                  <span className="bg-bright text-bg text-[9px] tracking-widest px-2 py-0.5 rounded-sm uppercase font-medium">Verified</span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3 mb-5 pb-5 border-b border-border">
                {[
                  { label:'Followers', value: c.followers || '—' },
                  { label:'Drops',     value: c.product_count },
                  { label:'Sales',     value: c.total_sales },
                ].map(s => (
                  <div key={s.label}>
                    <p className="text-base font-medium text-bright">{s.value}</p>
                    <p className="text-[10px] text-dim tracking-widest uppercase mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
              <Link href={`/shop?creator=${c.id}`} className="flex items-center justify-between text-xs text-subtle tracking-widest uppercase hover:text-light transition-colors">
                <span>View drops</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Join section */}
      <div className="px-6 py-16 border-t border-border text-center">
        <h2 className="text-2xl font-medium tracking-tight text-bright mb-2">Drop your merch on Gobez</h2>
        <p className="text-sm text-subtle max-w-sm mx-auto mb-8 leading-relaxed">Already a creator? Bring your audience and we handle production, shipping, and payments. No upfront costs.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto mb-10 text-left">
          {[
            { num:'01', title:'Apply', desc:'Tell us about your audience and what you want to drop.' },
            { num:'02', title:'Design', desc:'Work with us on the merch design.' },
            { num:'03', title:'Drop', desc:'We produce. You promote. Fans buy.' },
            { num:'04', title:'Earn', desc:'Get paid your cut after every sale.' },
          ].map(s => (
            <div key={s.num}>
              <p className="text-[11px] tracking-widest text-[#333] mb-2">{s.num}</p>
              <p className="text-sm text-light font-medium mb-1">{s.title}</p>
              <p className="text-xs text-dim leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <button onClick={() => { setModal(true); setSuccess(false); setError('') }}
          className="bg-bright text-bg px-8 py-3 text-xs tracking-widest uppercase font-medium rounded-sm hover:bg-light transition-colors">
          Apply as a creator
        </button>
      </div>

      {/* Apply modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="bg-surface border border-muted rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-5 border-b border-border">
              <span className="text-base font-medium text-bright">Apply as a creator</span>
              <button onClick={() => setModal(false)} className="text-subtle hover:text-bright transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5">
              {success ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-card border border-muted flex items-center justify-center mx-auto mb-4">
                    <Check size={22} className="text-bright" />
                  </div>
                  <p className="text-lg font-medium text-bright mb-2">Application received!</p>
                  <p className="text-sm text-subtle leading-relaxed">We'll reach out via phone or Telegram within 2–3 days.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { label:'Full name *',        key:'name',    type:'text', placeholder:'Your name' },
                    { label:'Phone / Telegram *', key:'phone',   type:'text', placeholder:'+251 9XX XXX XXX' },
                    { label:'TikTok / Instagram handle *', key:'handle', type:'text', placeholder:'@yourhandle' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">{f.label}</label>
                      <input value={form[f.key]} onChange={set(f.key)} type={f.type} placeholder={f.placeholder}
                        className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333]" />
                    </div>
                  ))}
                  <div>
                    <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">Platform</label>
                    <select value={form.platform} onChange={set('platform')}
                      className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none appearance-none cursor-pointer">
                      <option value="">Select platform</option>
                      {PLATFORMS.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-subtle tracking-widest uppercase block mb-1.5">What merch do you want to drop?</label>
                    <textarea value={form.merch_idea} onChange={set('merch_idea')} placeholder="e.g. hoodies, caps with my logo..."
                      className="w-full bg-card border border-muted text-bright px-3 py-2.5 text-sm rounded outline-none focus:border-subtle transition-colors placeholder:text-[#333] resize-none min-h-[80px] font-sans" />
                  </div>
                  {error && <div className="bg-red/10 border border-red text-red text-sm px-3 py-2 rounded">{error}</div>}
                  <button onClick={handleApply} disabled={submitting}
                    className="w-full bg-bright text-bg py-3 text-xs tracking-widest uppercase font-medium rounded-sm hover:bg-light transition-colors disabled:opacity-50">
                    {submitting ? 'Submitting...' : 'Submit application'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="px-6 py-6 flex justify-between items-center border-t border-border">
        <span className="text-sm tracking-[0.4em] text-[#333] uppercase">Gobez</span>
        <span className="text-[11px] text-[#2a2a2a]">© 2025 Gobez</span>
      </footer>
    </main>
  )
}
