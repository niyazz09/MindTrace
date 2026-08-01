import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MindTrace — Understand Your Mind. One Day at a Time.',
  description:
    'MindTrace is a private AI-powered emotional wellness platform. Journal intelligently, recognize your patterns, and build lasting clarity — your data never leaves your device.',
  keywords: ['mental wellness', 'AI journal', 'emotion tracking', 'mood analytics', 'mindfulness'],
  openGraph: {
    title: 'MindTrace — Calm Intelligence for Your Inner Life',
    description: 'Journal smarter. Feel better. MindTrace surfaces the patterns in your emotional life — privately.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#090909',
}

import { AuthProvider } from '@/lib/auth-context'
import { SettingsProvider } from '@/lib/settings-context'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={inter.className} style={{ backgroundColor: '#090909' }}>
      <body>
        <AuthProvider>
          <SettingsProvider>
            {children}
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
