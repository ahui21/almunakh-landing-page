import type { Metadata, Viewport } from 'next'
import { Inter, Instrument_Sans, IBM_Plex_Mono } from 'next/font/google'
import Script from 'next/script'
import './globals.css'

const text = Inter({ subsets: ['latin'], variable: '--font-text' })
const display = Instrument_Sans({ subsets: ['latin'], variable: '--font-display' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })

const GA_ID = 'G-T7YGE17L4W'
const title = 'Almunakh: climate risk software for airlines, retail, and tourism'
const description =
  'Almunakh estimates what a weather event will cost your business in dollars, warns you before it arrives, and recommends what to do about it.'

export const metadata: Metadata = {
  metadataBase: new URL('https://almunakh.com'),
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: 'https://almunakh.com', siteName: 'Almunakh', locale: 'en_US', type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Almunakh: know what the weather will cost you before it hits.' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.jpg'] },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#04070d' }

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': 'https://almunakh.com/#organization',
      name: 'Almunakh', url: 'https://almunakh.com/', description,
      logo: 'https://almunakh.com/logo-512.png', image: 'https://almunakh.com/og-image.jpg',
      email: 'contact@almunakh.com',
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: 'contact@almunakh.com' },
      address: { '@type': 'PostalAddress', addressLocality: 'New York', addressRegion: 'NY', addressCountry: 'US' },
      knowsAbout: ['Climate risk', 'Weather risk', 'Airline operations', 'Retail supply chains', 'Tourism'],
    },
    { '@type': 'WebSite', '@id': 'https://almunakh.com/#website', name: 'Almunakh', url: 'https://almunakh.com/', inLanguage: 'en-US', publisher: { '@id': 'https://almunakh.com/#organization' } },
    {
      '@type': 'SoftwareApplication', '@id': 'https://almunakh.com/#software',
      name: 'Almunakh', url: 'https://almunakh.com/', description,
      applicationCategory: 'BusinessApplication', operatingSystem: 'Web',
      screenshot: 'https://almunakh.com/images/dashboard.webp',
      audience: { '@type': 'BusinessAudience', audienceType: 'Airlines, retailers, and tourism companies' },
      provider: { '@id': 'https://almunakh.com/#organization' },
    },
  ],
}

// Runs before first paint. `live` turns on the scroll-driven globe story; without it
// (no JavaScript, reduced motion, no WebGL) the page renders the static composition.
const liveFlag = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.WebGL2RenderingContext)document.documentElement.classList.add('live')}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${display.variable} ${mono.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
        <script dangerouslySetInnerHTML={{ __html: liveFlag }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        {children}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
          document.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[data-cta]');
            if (a) gtag('event', 'book_demo_click', { location: a.getAttribute('data-cta') });
          });
        `}</Script>
      </body>
    </html>
  )
}
