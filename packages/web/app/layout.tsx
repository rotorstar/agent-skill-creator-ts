import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Skill Creator',
  description: 'Create production-ready Agent Skills (agentskills.io)',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-zinc-900 antialiased">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-zinc-200 px-6 py-4">
            <nav className="mx-auto max-w-6xl flex items-center gap-8">
              <a href="/" className="text-lg font-semibold tracking-tight">
                Skill Creator
              </a>
              <div className="flex gap-6 text-sm text-zinc-500">
                <a href="/skills" className="hover:text-zinc-900 transition-colors">Skills</a>
                <a href="/skills/new" className="hover:text-zinc-900 transition-colors">Create</a>
                <a href="/security" className="hover:text-zinc-900 transition-colors">Security</a>
              </div>
            </nav>
          </header>
          <main className="flex-1 px-6 py-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}
