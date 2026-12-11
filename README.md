# Speer Built website

Next.js + Supabase, hosted on Vercel.

## Go-live checklist
1. Create a Supabase project. In SQL Editor, run `supabase/schema.sql`.
2. Supabase > Authentication > Users: add your cousin (email + password). Then Auth settings: turn OFF "Allow new users to sign up".
3. Push this folder to GitHub, import into Vercel, and add the env vars from `.env.example`.
4. Point speerbuilt.com.au at Vercel (Project > Domains).
5. Your cousin logs in at /admin on his phone to add photos and testimonials.

## Tracking
- GA4: set NEXT_PUBLIC_GA4_ID. Meta Pixel: set NEXT_PUBLIC_META_PIXEL_ID.
- Or use GTM only: set NEXT_PUBLIC_GTM_ID and leave the other two blank.
- Events: generate_lead (quote form, mapped to Meta Lead), click_to_call, click_email, click_instagram.
- Consent Mode v2: nothing is tracked until the visitor accepts.
- In GA4, mark generate_lead and click_to_call as key events.
