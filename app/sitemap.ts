import { SITE } from '@/lib/config';
export default function sitemap() { return [{ url: SITE.url, lastModified: new Date() }]; }
