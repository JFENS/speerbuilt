export const SITE = {
  name: 'Speer Built',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://speerbuilt.com.au',
  phone: process.env.NEXT_PUBLIC_PHONE || '0431 070 102',
  email: process.env.NEXT_PUBLIC_EMAIL || '',
  abn: process.env.NEXT_PUBLIC_ABN || '',
  licence: process.env.NEXT_PUBLIC_LICENCE || '',
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM || 'https://www.instagram.com/speerbuilt',
  facebook: process.env.NEXT_PUBLIC_FACEBOOK || '',
  areas: ['Newcastle', 'Lake Macquarie', 'Maitland', 'Cessnock', 'Lower Hunter Valley'],
  services: [
    { title: 'Kitchen Renovations', text: 'Layouts that work, joinery that lasts, and a finish you will be proud of.' },
    { title: 'Bathroom Renovations', text: 'Fully waterproofed, tiled and fitted out, from small ensuites to full family bathrooms.' },
    { title: 'Home Renovations', text: 'Update the spaces you live in without the stress of managing multiple trades.' },
    { title: 'Extensions', text: 'More room for a growing family, designed to blend with your existing home.' },
  ],
  categories: ['Kitchen', 'Bathroom', 'Renovation', 'Extension'],
};
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || '';
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '';
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || '';
