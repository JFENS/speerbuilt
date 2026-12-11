declare global { interface Window { gtag?: (...a: any[]) => void; fbq?: (...a: any[]) => void; dataLayer?: any[] } }
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', event, params);
  window.dataLayer?.push({ event, ...params });
  const fb: Record<string, string> = { generate_lead: 'Lead', click_to_call: 'Contact', click_email: 'Contact' };
  if (fb[event]) window.fbq?.('track', fb[event]);
}
