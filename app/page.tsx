import { SITE } from '@/lib/config';
import { supabase, hasSupabase, photoUrl, type Project, type Testimonial } from '@/lib/supabase';
import QuoteForm from '@/components/QuoteForm';

export const revalidate = 60;

async function load() {
  if (!hasSupabase) return { projects: [] as Project[], testimonials: [] as Testimonial[] };
  const [p, t] = await Promise.all([
    supabase.from('projects').select('*').order('sort').order('created_at', { ascending: false }),
    supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
  ]);
  return { projects: (p.data || []) as Project[], testimonials: (t.data || []) as Testimonial[] };
}

export default async function Home() {
  const { projects, testimonials } = await load();
  const tel = SITE.phone ? `tel:${SITE.phone.replace(/\s/g, '').replace(/^0/, '+61')}` : '#quote';

  return (
    <>
      <header className="nav">
        <a href="#top" className="brand">SPEER<span>BUILT</span></a>
        <nav>
          <a href="#services">Services</a>
          <a href="#projects">Projects</a>
          <a href="#quote">Contact</a>
          <a className="btn small" href={tel}>{SITE.phone ? 'Call Now' : 'Free quote'}</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap">
            <p className="eyebrow">Newcastle &amp; Lower Hunter Valley</p>
            <h1>Building your dream,<br />done properly.</h1>
            <p className="lead">Kitchens, bathrooms, renovations and extensions from a builder with 18 years of experience.</p>
            <div className="cta">
              {SITE.phone && <a className="btn" href={tel}><span className="mob">Call Now</span><span className="desk">Call {SITE.phone}</span></a>}
              <a className="btn ghost" href="#quote">Get a free quote</a>
            </div>
          </div>
        </section>

        <section id="services" className="wrap section">
          <h2>What we do</h2>
          <div className="grid4">
            {SITE.services.map(s => (
              <div key={s.title} className="card"><h3>{s.title}</h3><p>{s.text}</p></div>
            ))}
          </div>
        </section>

        <section id="projects" className="band">
          <div className="wrap section">
            <h2>Recent projects</h2>
            <div className="gallery">
              {projects.length > 0
                ? projects.map(p => (
                    <figure key={p.id}>
                      <img src={photoUrl(p.image_path)} alt={`${p.title} - ${p.category} by Speer Built`} loading="lazy" />
                      <figcaption><strong>{p.title}</strong><span>{p.category}</span>{p.caption && <em>{p.caption}</em>}</figcaption>
                    </figure>
                  ))
                : SITE.categories.concat(['Renovation', 'Extension']).slice(0, 6).map((c, i) => (
                    <figure key={i} className={`ph ph${i % 4}`}>
                      <div className="phbox"><span>Project photo coming soon</span></div>
                      <figcaption><strong>{c} project</strong><span>{c}</span></figcaption>
                    </figure>
                  ))}
            </div>
            <p className="follow">Follow our latest work on <a href={SITE.instagram} target="_blank" rel="noopener">Instagram @speerbuilt</a></p>
          </div>
        </section>

        {testimonials.length > 0 && (
          <section className="wrap section">
            <h2>What clients say</h2>
            <div className="grid3">
              {testimonials.map(t => (
                <blockquote key={t.id} className="card">
                  <p>“{t.quote}”</p>
                  <footer>{t.name}{t.suburb ? `, ${t.suburb}` : ''}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        <section className="wrap section areas">
          <h2>Areas we service</h2>
          <p>{SITE.areas.join(' · ')}</p>
        </section>

        <section id="quote" className="band">
          <div className="wrap section two">
            <div>
              <h2>Get a free quote</h2>
              <p>Tell us about your project and we will get back to you. No pressure, no obligation.</p>
              {SITE.phone && <p><a href={tel}><strong>{SITE.phone}</strong></a></p>}
              {SITE.email && <p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>}
            </div>
            <QuoteForm />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <strong>Speer Built</strong>
          <span>{[SITE.licence && `Licence ${SITE.licence}`, SITE.abn && `ABN ${SITE.abn}`].filter(Boolean).join(' · ')}</span>
          <span><a href={SITE.instagram} target="_blank" rel="noopener">Instagram</a>{SITE.facebook && <> · <a href={SITE.facebook} target="_blank" rel="noopener">Facebook</a></>}</span>
        </div>
      </footer>
    </>
  );
}
