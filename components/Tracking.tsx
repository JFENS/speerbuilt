'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { GA4_ID, PIXEL_ID, GTM_ID } from '@/lib/config';
import { track } from '@/lib/track';

const KEY = 'sb_consent';

export default function Tracking() {
  const [consent, setConsent] = useState<'granted' | 'denied' | null>(null);

  useEffect(() => {
    try { setConsent((localStorage.getItem(KEY) as any) || null); } catch {}
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('tel:')) track('click_to_call');
      else if (href.startsWith('mailto:')) track('click_email');
      else if (href.includes('instagram.com')) track('click_instagram');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (consent && typeof window !== 'undefined') {
      window.gtag?.('consent', 'update', {
        ad_storage: consent, analytics_storage: consent,
        ad_user_data: consent, ad_personalization: consent,
      });
      if (consent === 'granted') window.fbq?.('consent', 'grant');
    }
  }, [consent]);

  const choose = (v: 'granted' | 'denied') => {
    try { localStorage.setItem(KEY, v); } catch {}
    setConsent(v);
  };

  return (
    <>
      {/* Consent Mode v2: everything denied until the visitor accepts */}
      <Script id="consent-default" strategy="beforeInteractive">{`
        window.dataLayer=window.dataLayer||[];
        function gtag(){dataLayer.push(arguments);}
        window.gtag=gtag;
        gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
        try{var c=localStorage.getItem('${KEY}');if(c){gtag('consent','update',{ad_storage:c,analytics_storage:c,ad_user_data:c,ad_personalization:c});}}catch(e){}
      `}</Script>

      {GTM_ID && (
        <Script id="gtm" strategy="afterInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
          var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
          j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${GTM_ID}');
        `}</Script>
      )}

      {!GTM_ID && GA4_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`gtag('js',new Date());gtag('config','${GA4_ID}');`}</Script>
        </>
      )}

      {!GTM_ID && PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('consent', localStorage.getItem('${KEY}')==='granted'?'grant':'revoke');
          fbq('init','${PIXEL_ID}');fbq('track','PageView');
        `}</Script>
      )}

      {consent === null && (
        <div className="consent" role="dialog" aria-label="Cookie consent">
          <p>We use cookies to understand how the site is used and to measure our advertising.</p>
          <div>
            <button className="btn ghost" onClick={() => choose('denied')}>Decline</button>
            <button className="btn" onClick={() => choose('granted')}>Accept</button>
          </div>
        </div>
      )}
    </>
  );
}
