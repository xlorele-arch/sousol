import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SouSol — Private Gaming Club',
  description: 'Закрытый игровой клуб для друзей'
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>
}
