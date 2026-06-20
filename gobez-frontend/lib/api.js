const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || err.message || 'Request failed')
  }
  return res.json()
}

// Reward
export const getRewardCounter = () => request('/reward/')

// Winners
export const getWinners = () => request('/winners/')

// Creators
export const getCreators   = ()       => request('/creators/')
export const getCreator    = (id)     => request(`/creators/${id}/`)
export const applyCreator  = (data)   => request('/creators/apply/', { method: 'POST', body: JSON.stringify(data) })

// Products
export const getProducts   = (params = {}) => {
  const qs = new URLSearchParams(params).toString()
  return request(`/products/${qs ? '?' + qs : ''}`)
}
export const getProduct    = (id) => request(`/products/${id}/`)

// Orders
export const placeOrder    = (data) => request('/orders/', { method: 'POST', body: JSON.stringify(data) })
export const getOrder      = (id)   => request(`/orders/${id}/`)
