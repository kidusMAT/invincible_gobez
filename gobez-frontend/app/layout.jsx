import './globals.css'
import { AuthProvider } from '@/lib/auth'
import Navbar from '@/components/layout/Navbar'
import Ticker from '@/components/layout/Ticker'

export const metadata = {
  title: 'Gobez — Wear it. Win big.',
  description: 'Premium streetwear from Ethiopian creators. Every 100 pieces sold, one buyer wins cash.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-bg text-bright min-h-screen">
        <AuthProvider>
          <Navbar />
          <Ticker />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
