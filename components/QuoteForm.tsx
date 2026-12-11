'use client';
import { useState } from 'react';
import { supabase, hasSupabase } from '@/lib/supabase';
import { SITE } from '@/lib/config';
import { track } from '@/lib/track';

export default function QuoteForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('website')) return; // honeypot
    setState('sending');
    const row = {
      name: String(f.get('name') || ''), phone: String(f.get('phone') || ''),
      email: String(f.get('email') || '') || null, suburb: String(f.get('suburb') || '') || null,
      service: String(f.get('service') || '') || null, message: String(f.get('message') || '') || null,
    };
    if (!hasSupabase) { setState('error'); return; }
    const { error } = await supabase.from('enquiries').insert(row);
    if (error) { setState('error'); return; }
    track('generate_lead', { service: row.service, suburb: row.suburb });
    setState('done');
  }

  if (state === 'done')
    return <div className="card thanks"><h3>Thanks, we have your enquiry.</h3><p>We will be in touch shortly.</p></div>;

  return (
    <form className="card form" onSubmit={onSubmit}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
      <label>Name<input name="name" required autoComplete="name" /></label>
      <label>Phone<input name="phone" type="tel" required autoComplete="tel" /></label>
      <label>Email<input name="email" type="email" autoComplete="email" /></label>
      <label>Suburb<input name="suburb" placeholder="e.g. Maitland" /></label>
      <label>What do you need?
        <select name="service" defaultValue="">
          <option value="" disabled>Select a service</option>
          {SITE.services.map(s => <option key={s.title}>{s.title}</option>)}
          <option>Something else</option>
        </select>
      </label>
      <label>Tell us about the job<textarea name="message" rows={4} /></label>
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Request a free quote'}</button>
      {state === 'error' && <p className="err">Something went wrong. Please call or email us instead.</p>}
    </form>
  );
}
