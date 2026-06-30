import type { Metadata } from 'next'
import { AuthProvider } from '@/context/AuthContext'
import './globals.css'

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || 'DSA Journey Tracker',
  description: 'Track your complete DSA learning journey',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: '#09101c', color: '#dce8f5', margin: 0 }}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
