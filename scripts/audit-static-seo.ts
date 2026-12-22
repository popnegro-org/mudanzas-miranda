import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { destinations } from '../src/data/destinations';
import { servicePages } from '../src/data/seoPages';
import { getServiceFaqs } from '../src/data/serviceFaqs';
import { loadEnv } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const HTML_ROOT = existsSync(path.join(DIST, 'index.html')) ? DIST : ROOT;
const buildEnv = loadEnv('production', ROOT, 'VITE_');
const gaMeasurementId = process.env.VITE_GA_MEASUREMENT_ID?.trim() || buildEnv.VITE_GA_MEASUREMENT_ID?.trim();
const gscVerification = process.env.VITE_GSC_VERIFICATION?.trim() || buildEnv.VITE_GSC_VERIFICATION?.trim();
const SITE_URL = 'https://www.mudanzasmiranda.com.ar';
const CANONICAL_ORIGIN = new URL(SITE_URL).origin;
const EXCLUDED_SERVICE_SLUGS = new Set(['mudanzas-combinadas', 'logistica-integral']);

const pages = [
  '/',
  '/nosotros.html',
  '/destinos.html',
  '/servicios.html',
  ...servicePages.map((service) => '/servicios/' + service.slug + '.html'),
  ...destinations.map((destination) => '/mudanzas-mendoza/' + destination.slug + '.html'),
];

const expectedSitemapPaths = new Set([
  '/',
  '/nosotros.html',
  '/destinos.html',
  '/servicios.html',
  ...servicePages
    .filter((service) => !EXCLUDED_SERVICE_SLUGS.has(service.slug))
    .map((service) => '/servicios/' + service.slug + '.html'),
  ...destinations.map((destination) => '/mudanzas-mendoza/' + destination.slug + '.html'),
]);

const faqPages = new Set([
  '/',
  ...servicePages.filter((service) => getServiceFaqs(service.slug).length > 0).map((service) => '/servicios/' + service.slug + '.html'),
  ...destinations.map((destination) => '/mudanzas-mendoza/' + destination.slug + '.html'),
]);

const fileFor = (urlPath: string) =>
  urlPath === '/' ? path.join(HTML_ROOT, 'index.html') : path.join(HTML_ROOT, urlPath.slice(1));

const required = (html: string, pattern: RegExp, label: string, page: string) => {
  if (!pattern.test(html)) throw new Error(page + ': missing ' + label);
};

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function sitemapPaths(file: string): Promise<Set<string>> {
  const xml = await readFile(file, 'utf8');
  const locs = Array.from(xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi), (match) => match[1].trim());
  if (locs.length === 0) throw new Error(file + ': sitemap contains no <loc> entries');

  const paths = locs.map((loc) => {
    let parsed: URL;
    try {
      parsed = new URL(loc);
    } catch {
      throw new Error(file + ': invalid sitemap URL: ' + loc);
    }
    if (parsed.origin !== CANONICAL_ORIGIN || parsed.username || parsed.password || parsed.search || parsed.hash) {
      throw new Error(file + ': non-canonical sitemap URL: ' + loc);
    }
    return parsed.pathname || '/';
  });

  if (new Set(paths).size !== paths.length) throw new Error(file + ': duplicate sitemap URLs');
  return new Set(paths);
}

const titles = new Set<string>();
const canonicals = new Set<string>();

for (const page of pages) {
  const html = await readFile(fileFor(page), 'utf8');
  const canonical = SITE_URL + (page === '/' ? '' : page);
  required(html, /<title>[^<]+<\/title>/i, 'title', page);
  required(html, /<meta[^>]+name="description"[^>]+content="[^"]+"/i, 'description', page);
  required(html, new RegExp('<link[^>]+rel="canonical"[^>]+href="' + escapeRegex(canonical) + '"', 'i'), 'canonical', page);
  required(html, /<link[^>]+rel="alternate"[^>]+hreflang="es-AR"[^>]+href=/i, 'hreflang es-AR', page);
  required(html, /<meta[^>]+name="robots"[^>]+content="index,follow"/i, 'indexable robots', page);
  required(html, /<meta[^>]+property="og:title"/i, 'Open Graph title', page);
  required(html, /<meta[^>]+property="og:image"/i, 'Open Graph image', page);
  required(html, /<meta[^>]+name="twitter:card"/i, 'Twitter card', page);
  required(html, /<main[\s\S]*?<h1>[^<]+<\/h1>/i, 'semantic main/H1', page);
  required(html, /<nav[^>]+aria-label="Navegación principal"/i, 'accessible primary navigation', page);
  required(html, /<address[\s\S]*?info@mudanzasmiranda\.com\.ar[\s\S]*?<\/address>/i, 'semantic business contact', page);
  required(html, /<script[^>]+id="seo-structured-data"[^>]+type="application\/ld\+json">/i, 'initial JSON-LD', page);

  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  if (h1Count !== 1) throw new Error(page + ': expected exactly one H1, found ' + h1Count);

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  if (title && titles.has(title)) throw new Error(page + ': duplicate title: ' + title);
  if (title) titles.add(title);
  if (canonicals.has(canonical)) throw new Error(page + ': duplicate canonical URL: ' + canonical);
  canonicals.add(canonical);

  const schemaMatch = html.match(/<script[^>]+id="seo-structured-data"[^>]*>([\s\S]*?)<\/script>/i);
  if (!schemaMatch) throw new Error(page + ': JSON-LD script could not be read');
  const schema = JSON.parse(schemaMatch[1]) as { '@graph'?: Array<Record<string, unknown>> };
  const graph = schema['@graph'] ?? [];
  const company = graph.find((item) => Array.isArray(item['@type']) && item['@type'].includes('MovingCompany') && item['@type'].includes('LocalBusiness'));
  if (!company) throw new Error(page + ': MovingCompany / LocalBusiness entity missing');
  if (schemaMatch[1].toLowerCase().includes('aggregaterating')) {
    throw new Error(page + ': self-controlled AggregateRating must not be emitted');
  }
  const address = company.address as Record<string, unknown> | undefined;
  if (address?.addressLocality !== 'Godoy Cruz' || address.addressRegion !== 'Mendoza' || address.addressCountry !== 'AR') {
    throw new Error(page + ': business address must remain Godoy Cruz, Mendoza, AR');
  }
  if (company.telephone !== '+542615130910' || company.email !== 'info@mudanzasmiranda.com.ar') {
    throw new Error(page + ': business phone/email mismatch');
  }
  if (!graph.some((item) => item['@type'] === 'WebPage')) throw new Error(page + ': WebPage graph node missing');
  if (page !== '/' && !graph.some((item) => item['@type'] === 'BreadcrumbList')) {
    throw new Error(page + ': BreadcrumbList graph node missing');
  }
  if ((page.startsWith('/servicios/') || page === '/servicios.html') && !graph.some((item) => item['@type'] === 'Service')) {
    throw new Error(page + ': Service graph node missing');
  }
  if (page === '/servicios.html' || page === '/destinos.html') {
    required(html, /<section[^>]+aria-labelledby="comparison-table-title"/i, 'visible comparison table section', page);
    required(html, /<table[^>]+class="comparison-table"/i, 'comparison table', page);
    required(html, /<caption>[^<]+<\/caption>/i, 'accessible table caption', page);
  }

  if (faqPages.has(page)) {
    if (!graph.some((item) => item['@type'] === 'FAQPage')) throw new Error(page + ': FAQPage graph node missing');
    required(html, /<h2[^>]*>Preguntas frecuentes<\/h2>/i, 'visible FAQ heading', page);
  }

  const fallback = html.match(/<article\b[^>]*\bclass="[^"]*\bseo-fallback\b[^"]*"[^>]*>/i);
  if (!fallback) throw new Error(page + ': visible SEO fallback article missing');
  if (/\bhidden\b/i.test(fallback[0]) || /\bstyle\s*=\s*["'][^"']*display\s*:\s*none/i.test(fallback[0])) {
    throw new Error(page + ': SEO fallback is hidden from initial HTML');
  }
  if (/G-FBVRRZJFP2/.test(html)) throw new Error(page + ': hardcoded GA4 measurement ID must be removed');

  console.log('PASS ' + page);
}

const publicSitemap = await sitemapPaths(path.join(ROOT, 'public', 'sitemap.xml'));
const sitemapFiles = [path.join(ROOT, 'public', 'sitemap.xml')];
if (existsSync(path.join(DIST, 'sitemap.xml'))) sitemapFiles.push(path.join(DIST, 'sitemap.xml'));

for (const file of sitemapFiles) {
  const actual = file === sitemapFiles[0] ? publicSitemap : await sitemapPaths(file);
  for (const expected of expectedSitemapPaths) {
    if (!actual.has(expected)) throw new Error(file + ': expected canonical URL missing: ' + expected);
  }
  for (const url of actual) {
    if (!expectedSitemapPaths.has(url)) throw new Error(file + ': unexpected or redirected URL included: ' + url);
  }
  if (actual.size !== expectedSitemapPaths.size) {
    throw new Error(file + ': expected ' + expectedSitemapPaths.size + ' URLs, found ' + actual.size);
  }
}

const robots = await readFile(path.join(ROOT, 'public', 'robots.txt'), 'utf8');
required(robots, /Sitemap:\s*https:\/\/www\.mudanzasmiranda\.com\.ar\/sitemap\.xml/i, 'canonical sitemap directive', 'robots.txt');

const llms = await readFile(path.join(ROOT, 'public', 'llms.txt'), 'utf8');
const llmsFull = await readFile(path.join(ROOT, 'public', 'llms-full.txt'), 'utf8');
for (const [label, content] of [['llms.txt', llms], ['llms-full.txt', llmsFull]] as const) {
  for (const fact of ['Godoy Cruz', 'Gran Mendoza', 'CNRT', 'seguimiento satelital', '+54 261 513-0910', 'info@mudanzasmiranda.com.ar']) {
    if (!content.toLowerCase().includes(fact.toLowerCase())) throw new Error(label + ': missing business fact ' + fact);
  }
}

for (const pageFile of ['HomePage.tsx', 'ServicePage.tsx', 'DestinationPage.tsx']) {
  const source = await readFile(path.join(ROOT, 'src', 'pages', pageFile), 'utf8');
  if (/ComponentType\\s*<\\s*any\\s*>/.test(source)) {
    throw new Error(pageFile + ': replace explicit any component types with concrete icon/component types');
  }
}

const homepage = await readFile(path.join(ROOT, 'src', 'pages', 'HomePage.tsx'), 'utf8');
if (
  homepage.includes('AggregateRating') ||
  homepage.includes('603 reseñas') ||
  homepage.includes('4.9 / 5')
) {
  throw new Error('HomePage: self-controlled review ratings/counts must not be hardcoded');
}

const analytics = await readFile(path.join(ROOT, 'src', 'lib', 'analytics.ts'), 'utf8');
for (const token of ['import.meta.env.PROD', 'mudanzasmiranda.com.ar', 'VITE_GA_MEASUREMENT_ID', 'googletagmanager.com/gtag/js', 'send_page_view: false', 'quote_request_prepared', 'contact_whatsapp', 'contact_phone', 'page_view']) {
  if (!analytics.includes(token)) throw new Error('analytics.ts: missing GA4 contract ' + token);
}
if (analytics.includes("sendEvent('generate_lead'")) {
  throw new Error('analytics.ts: do not count a prepared WhatsApp message as a confirmed lead');
}

const contactConfig = await readFile(path.join(ROOT, 'src', 'config', 'contact.ts'), 'utf8');
for (const token of ["phoneE164: '+542615130910'", "whatsappNumber: '5492615130910'", 'function getWhatsAppUrl']) {
  if (!contactConfig.includes(token)) throw new Error('contact.ts: missing contact contract ' + token);
}
for (const file of ['src/components/FloatingWhatsApp.tsx', 'src/pages/HomePage.tsx', 'src/pages/ServicePage.tsx', 'src/pages/DestinationPage.tsx', 'src/components/QuoteForm.tsx']) {
  const source = await readFile(path.join(ROOT, file), 'utf8');
  if (source.includes('wa.me/542615130910')) throw new Error(file + ': malformed WhatsApp international number');
  if (!source.includes('getWhatsAppUrl')) throw new Error(file + ': WhatsApp URL must use centralized contact configuration');
}

if (HTML_ROOT === DIST) {
  if (gscVerification) {
    for (const page of pages) {
      const html = await readFile(fileFor(page), 'utf8');
      if (!html.includes('name="google-site-verification"') || !html.includes(gscVerification)) {
        throw new Error(page + ': GSC verification meta missing or mismatched in dist');
      }
    }
  }
  const assetsDir = path.join(DIST, 'assets');
  const assets = await readdir(assetsDir);
  const javascript = assets.filter((file) => file.endsWith('.js'));
  if (javascript.length === 0) throw new Error('dist/assets: no JavaScript bundles found');
  const bundleContents = await Promise.all(javascript.map((file) => readFile(path.join(assetsDir, file), 'utf8')));
  if (gaMeasurementId && !bundleContents.some((content) => content.includes('googletagmanager.com/gtag/js'))) {
    throw new Error('dist/assets: GA4 asynchronous loader missing from production bundles');
  }
}

console.log(
  'Static SEO/GEO audit passed: ' + pages.length + '/' + pages.length +
  ' HTML entry points; schema, hreflang, social metadata, robots, llms.txt and sitemap verified (' +
  expectedSitemapPaths.size + ' canonical sitemap URLs). HTML source: ' + (HTML_ROOT === DIST ? 'dist/' : 'repository root') + '.',
);
