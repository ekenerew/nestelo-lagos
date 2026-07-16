import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: { default: 'Nestelo — Lagos Property Intelligence', template: '%s | Nestelo' },
  description: 'Renting or owning property in Lagos made easy. AI-powered neighbourhood intelligence, verified listings, electricity scores, flood risk, and commute times.',
  keywords: ['Lagos property', 'rent Lagos', 'Lekki flat', 'VI apartment for rent', 'Lagos real estate', 'Nestelo'],
  openGraph: { type: 'website', locale: 'en_NG', siteName: 'Nestelo' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-white antialiased">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: { background: '#1A1A2E', color: '#fff', fontSize: '14px' },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
            error: { iconTheme: { primary: '#E63946', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  )
}
