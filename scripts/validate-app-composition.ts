import { destinations } from '../src/data/destinations';
import { servicePages } from '../src/data/seoPages';
import { readFile } from 'node:fs/promises';
import { getPageSeo } from '../src/app/getPageSeo';

const routeCases = [
  { path: '/', slug: '' },
  { path: '/nosotros.html', slug: 'nosotros' },
  { path: '/destinos.html', slug: 'destinos' },
  { path: '/servicios.html', slug: 'servicios' },
  ...destinations.map((destination) => ({
    path: `/mudanzas-mendoza/${destination.slug}.html`,
    slug: destination.slug,
  })),
  ...servicePages.map((service) => ({
    path: `/servicios/${service.slug}.html`,
    slug: service.slug,
  })),
];

for (const route of routeCases) {
  const destination = destinations.find((item) => item.slug === route.slug);
  const service = servicePages.find((item) => item.slug === route.slug);
  const seo = getPageSeo(route.slug, destination, service);

  if (!seo.title || !seo.description || !seo.canonicalUrl) {
    throw new Error(`Invalid SEO contract for ${route.path}`);
  }
}

const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
if (!appSource.includes("import HomePage from './pages/HomePage'")) {
  throw new Error('Homepage component must be mounted for the root route.');
}
if (appSource.includes('ServerOutagePage')) {
  throw new Error('Server outage simulation must not replace the commercial homepage.');
}

console.log(`App composition contracts validated: ${routeCases.length} route cases and commercial homepage mount.`);
