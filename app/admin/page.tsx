'use client';
import { useEffect, useState } from 'react';
import { supabase, hasSupabase, photoUrl, type Project, type Testimonial } from '@/lib/supabase';
import { SITE } from '@/lib/config';

type Enquiry = { id: string; name: string; phone: string; email: string | null; suburb: string | null; service: string | null; message: string | null; created_at: string };

// Shrink phone photos before upload (max 1800px, JPEG) so the site stays fast
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(b => res(b!), 'image/jpeg', 0.85));
}

export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<'photos' | 'reviews' | 'enquiries'>('photos');
  const [msg, setMsg] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [tests, setTests] = useState<Testimonial[]>([]);
  const [enqs, setEnqs] = useState<Enquiry[]>([]);

  useEffect(() => {
    if (!hasSupabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }: any) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e: any, s: any) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function refresh() {
    const [p, t, e] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
    ]);
    setProjects(p.data || []); setTests(t.data || []); setEnqs(e.data || []);
  }
  useEffect(() => { if (session) refresh(); }, [session]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    setMsg(error ? error.message : '');
  }

  async function addPhotos(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const files = (form.elements.namedItem('files') as HTMLInputElement).files;
    if (!files?.length) return;
    setMsg('Uploading…');
    for (const file of Array.from(files)) {
      const blob = await shrink(file);
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const up = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
      if (up.error) { setMsg(up.error.message); return; }
      await supabase.from('projects').insert({
        title: String(f.get('title') || 'Recent project'), category: String(f.get('category')),
        caption: String(f.get('caption') || '') || null, image_path: path,
      });
    }
    form.reset(); setMsg('Added. It will show on the site within a minute.'); refresh();
  }

  async function delProject(p: Project) {
    if (!confirm('Delete this photo?')) return;
    await supabase.storage.from('photos').remove([p.image_path]);
    await supabase.from('projects').delete().eq('id', p.id); refresh();
  }

  async function addTest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; const f = new FormData(form);
    await supabase.from('testimonials').insert({ name: f.get('name'), suburb: f.get('suburb') || null, quote: f.get('quote') });
    form.reset(); setMsg('Testimonial added.'); refresh();
  }
  async function delTest(id: string) {
    if (!confirm('Delete this testimonial?')) return;
    await supabase.from('testimonials').delete().eq('id', id); refresh();
  }

  if (!ready) return null;
  if (!hasSupabase) return <div className="admin"><h1>Admin</h1><p>Supabase is not configured yet. Add the environment variables and redeploy.</p></div>;

  if (!session) return (
    <div className="admin">
      <h1>Speer Built admin</h1>
      <form className="card form" onSubmit={login}>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn">Log in</button>
        {msg && <p className="err">{msg}</p>}
      </form>
    </div>
  );

  return (
    <div className="admin">
      <h1>Speer Built admin <button className="del" style={{ float: 'right', fontSize: '.8rem' }} onClick={() => supabase.auth.signOut()}>Log out</button></h1>
      <div className="tabs">
        {(['photos', 'reviews', 'enquiries'] as const).map(t => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setMsg(''); }}>
            {t === 'photos' ? 'Photos' : t === 'reviews' ? 'Reviews' : `Enquiries (${enqs.length})`}
          </button>
        ))}
      </div>
      {msg && <p className="msg">{msg}</p>}

      {tab === 'photos' && (<>
        <form className="card form" onSubmit={addPhotos}>
          <label>Photos (pick one or several)<input name="files" type="file" accept="image/*" multiple required /></label>
          <label>Job title<input name="title" placeholder="e.g. Kitchen reno, Maitland" required /></label>
          <label>Type<select name="category">{SITE.categories.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Short description (optional)<input name="caption" /></label>
          <button className="btn">Add to website</button>
        </form>
        <div className="list">{projects.map(p => (
          <div className="item" key={p.id}>
            <img src={photoUrl(p.image_path)} alt="" />
            <div><strong>{p.title}</strong><br /><small>{p.category}</small></div>
            <button className="del" onClick={() => delProject(p)}>Delete</button>
          </div>))}</div>
      </>)}

      {tab === 'reviews' && (<>
        <form className="card form" onSubmit={addTest}>
          <label>Client name<input name="name" required /></label>
          <label>Suburb<input name="suburb" /></label>
          <label>What they said<textarea name="quote" rows={4} required /></label>
          <button className="btn">Add testimonial</button>
        </form>
        <div className="list">{tests.map(t => (
          <div className="item" key={t.id}>
            <div><strong>{t.name}</strong>{t.suburb && `, ${t.suburb}`}<br /><small>{t.quote.slice(0, 120)}</small></div>
            <button className="del" onClick={() => delTest(t.id)}>Delete</button>
          </div>))}</div>
      </>)}

      {tab === 'enquiries' && (
        <div className="list">{enqs.length === 0 && <p>No enquiries yet.</p>}{enqs.map(e => (
          <div className="item" key={e.id} style={{ alignItems: 'flex-start' }}>
            <div>
              <strong>{e.name}</strong> · <a href={`tel:${e.phone}`}>{e.phone}</a>{e.email && <> · <a href={`mailto:${e.email}`}>{e.email}</a></>}<br />
              <small>{[e.service, e.suburb, new Date(e.created_at).toLocaleDateString('en-AU')].filter(Boolean).join(' · ')}</small>
              {e.message && <p style={{ margin: '6px 0 0' }}>{e.message}</p>}
            </div>
          </div>))}</div>
      )}
    </div>
  );
}
