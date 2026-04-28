import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const SITE_URL = 'https://kowoo9.com';
const OG_IMAGE = '/foto/hero.jpg';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Luca Covarelli — Fotografo & Videomaker | kowoo9',
  description:
    'Fotografo e videomaker a Città di Castello, Umbria. Eventi, matrimoni, sport, drone e contenuti social. Racconto persone, luoghi ed emozioni.',
  keywords: [
    'fotografo Città di Castello',
    'fotografo Umbria',
    'videomaker Umbria',
    'fotografo matrimoni',
    'fotografo eventi',
    'drone',
    'reel Instagram',
    'kowoo9',
    'Luca Covarelli',
  ],
  authors: [{ name: 'Luca Covarelli' }],
  creator: 'Luca Covarelli',
  openGraph: {
    type: 'website',
    locale: 'it_IT',
    url: SITE_URL,
    title: 'Luca Covarelli — Fotografo & Videomaker',
    description:
      'Fotografo e videomaker a Città di Castello. Eventi, matrimoni, sport, drone, social content.',
    siteName: 'kowoo9',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'Luca Covarelli — kowoo9' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Luca Covarelli — Fotografo & Videomaker',
    description: 'Fotografo e videomaker a Città di Castello, Umbria.',
    images: [OG_IMAGE],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0a0a0a',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={inter.variable}>
      <body
        className="font-sans bg-[#0a0a0a] text-[#f5f5f5] antialiased selection:bg-white selection:text-black"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
