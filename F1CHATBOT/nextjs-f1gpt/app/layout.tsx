import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Learning Assistant - RAG-Powered Academic Platform',
  description:
    'Your intelligent AI-powered learning companion for academic excellence',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0f172a" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
