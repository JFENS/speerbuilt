import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase = Boolean(url && key);
export const supabase = hasSupabase ? createClient(url!, key!) : (null as any);
export const photoUrl = (path: string) =>
  `${url}/storage/v1/object/public/photos/${path}`;
export type Project = { id: string; title: string; category: string; caption: string | null; image_path: string; created_at: string };
export type Testimonial = { id: string; name: string; suburb: string | null; quote: string };
