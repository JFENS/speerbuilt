import type { Metadata } from 'next';
import '@fontsource/lato/300.css';
import '@fontsource/lato/400.css';
import '@fontsource/lato/700.css';
import '@fontsource/lato/900.css';
import './globals.css';
import Tracking from '@/components/Tracking';
import { SITE } from '@/lib/config';


export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: 'Speer Built | Kitchen, Bathroom & Home Renovations Newcastle and Hunter Valley',
  description: 'Speer Built delivers kitchen renovations, bathroom renovations, home renovations and extensions across Newcastle, Maitland and the Lower Hunter Valley. 18 years of building experience.',
  openGraph: { title: 'Speer Built', description: 'Quality renovations and extensions in Newcastle and the Lower Hunter.', type: 'website', locale: 'en_AU' },
  alternates: { canonical: '/' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = {
    '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness',
    name: SITE.name, url: SITE.url, ...(SITE.phone && { telephone: SITE.phone }),
    ...(SITE.email && { email: SITE.email }),
    areaServed: SITE.areas.map(a => ({ '@type': 'Place', name: a })),
    sameAs: [SITE.instagram, SITE.facebook].filter(Boolean),
  };
  return (
    <html lang="en-AU">
      <body>
        {children}
        <Tracking />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </body>
    </html>
  );
}
