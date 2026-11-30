import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { destinations } from '../src/data/destinations';
import { servicePages } from '../src/data/seoPages';
import { faqs, services } from '../src/data/staticData';
import { getLocalContent } from '../src/data/localContent';
import { getServiceFaqs } from '../src/data/serviceFaqs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://www.mudanzasmiranda.com.ar';
const SITE_NAME = 'Mudanzas Miranda';
const DEFAULT_IMAGE = `${SITE_URL}/img/mudanzas-miranda-camiones.webp`;

interface PageDefinition {
  file: string;
  url: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  detail?: string;
  kind: 'home' | 'about' | 'service' | 'local';
  serviceName?: string;
  destinationName?: string;
  faqs?: Array<{ question: string; answer: string }>;
  comparisonTable?: { title: string; caption: string; headers: [string, string]; rows: Array<[string, string]> };
}

const esc = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const canonical = (slug: string) => `${SITE_URL}${slug ? `/${slug}` : ''}`;

const pages: PageDefinition[] = [
  {
    file: 'index.html',
    url: SITE_URL,
    title: 'Mudanzas en Mendoza - Profesionales y Seguras | Mudanzas Miranda',
    description: 'Servicio profesional de mudanzas en Mendoza. Traslados residenciales y de oficinas. Rápido, seguro y sin estrés. ¡Cotizá tu mudanza online en minutos!',
    heading: 'Mudanzas Miranda',
    intro: 'Mudanzas Miranda es una empresa de mudanzas y traslados en Mendoza. Realizamos mudanzas residenciales, de oficinas, embalaje profesional, mudanzas combinadas y logística integral.',
    detail: 'Atendemos Mendoza y las principales zonas del Gran Mendoza con presupuesto personalizado, coordinación previa y contacto directo.',
    kind: 'home',
    faqs,
  },
  {
    file: 'nosotros.html',
    url: canonical('nosotros.html'),
    title: 'Sobre Nosotros - Historia, Misión y Valores | Mudanzas Miranda',
    description: 'Conocé la historia, misión y valores de Mudanzas Miranda. Más de 20 años de trayectoria brindando tranquilidad y confianza en mudanzas en Mendoza.',
    heading: 'Sobre Mudanzas Miranda',
    intro: 'Mudanzas Miranda brinda servicios profesionales de mudanzas y traslados en Mendoza, con foco en el cuidado de las pertenencias, la coordinación y la atención personalizada.',
    detail: 'La empresa atiende mudanzas residenciales, oficinas y soluciones logísticas para clientes de Mendoza.',
    kind: 'about',
  },
  {
    file: 'destinos.html',
    url: canonical('destinos.html'),
    title: 'Zonas de Cobertura y Destinos | Mudanzas Miranda',
    description: 'Mudanzas desde Godoy Cruz y Gran Mendoza hacia destinos provinciales y rutas nacionales. Consultá la cobertura para tu origen y destino.',
    heading: 'Zonas de Cobertura y Destinos',
    intro: 'La base operativa está en Godoy Cruz. Atendemos Gran Mendoza y coordinamos traslados por la provincia y rutas nacionales con salidas semanales.',
    kind: 'about',
    comparisonTable: {
      title: 'Cobertura por zona',
      caption: 'Base operativa, localidades con información de cobertura y rutas nacionales',
      headers: ['Zona', 'Localidades y alcance'],
      rows: [
        ['Base operativa', 'Godoy Cruz, Mendoza'],
        ...Array.from(new Set(destinations.map((destination) => destination.region))).map((region) => [
          region,
          destinations.filter((destination) => destination.region === region).map((destination) => destination.name).join(', '),
        ] as [string, string]),
        ['Rutas nacionales', 'Traslados interprovinciales con salidas semanales'],
      ],
    },
  },
  {
    file: 'servicios.html',
    url: canonical('servicios.html'),
    title: 'Servicios de Mudanzas y Traslados en Mendoza | Mudanzas Miranda',
    description: 'Mudanzas residenciales, traslados de oficinas, embalaje profesional, mudanzas combinadas y logística integral en Mendoza. Conocé todas nuestras soluciones.',
    heading: 'Servicios de Mudanzas y Traslados en Mendoza',
    intro: 'Diseñamos cada servicio a la medida de tu necesidad. Desde mudanzas residenciales hasta logística corporativa, con más de 20 años de trayectoria respaldando cada traslado.',
    kind: 'about',
    comparisonTable: {
      title: 'Comparación rápida de servicios',
      caption: 'Servicios de mudanzas y traslados de Mudanzas Miranda',
      headers: ['Servicio', 'Descripción'],
      rows: services.map((service) => [service.title, service.description] as [string, string]),
    },
  },
];

for (const service of servicePages) {
  pages.push({
    file: `servicios/${service.slug}.html`,
    url: canonical(`servicios/${service.slug}.html`),
    title: service.title,
    description: service.description,
    heading: service.heroHeadline,
    intro: service.leadText,
    detail: service.detailText,
    kind: 'service',
    serviceName: service.name,
    faqs: getServiceFaqs(service.slug),
  });
}

for (const destination of destinations) {
  pages.push({
    file: `mudanzas-mendoza/${destination.slug}.html`,
    url: canonical(`mudanzas-mendoza/${destination.slug}.html`),
    title: destination.title,
    description: destination.description,
    heading: destination.heroHeadline,
    intro: destination.leadText,
    detail: destination.detailText,
    kind: 'local',
    destinationName: destination.name,
    faqs: getLocalContent(destination.slug, destination.name).faqs,
  });
}

const organizationId = `${SITE_URL}/#organization`;

function schemaFor(page: PageDefinition) {
  const graph: Record<string, unknown>[] = [
    {
      '@type': ['Organization', 'LocalBusiness', 'MovingCompany'],
      '@id': organizationId,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/img/brand-dark.png`,
      image: DEFAULT_IMAGE,
      description: 'Empresa de mudanzas y traslados con base en Godoy Cruz, Mendoza, con más de 20 años de trayectoria, flota propia, seguro de carga incluido y completo, habilitación CNRT, seguimiento satelital, camiones alfombrados y salidas semanales.',
      telephone: '+542615130910',
      email: 'info@mudanzasmiranda.com.ar',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Armada Argentina 584',
        addressLocality: 'Godoy Cruz',
        addressRegion: 'Mendoza',
        postalCode: '5501',
        addressCountry: 'AR',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: -32.929482,
        longitude: -68.837296,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '08:30',
          closes: '21:00',
        },
      ],
      sameAs: ['https://www.instagram.com/mudanzasmiranda/', 'https://www.facebook.com/mudanzasmiranda4'],
      hasMap: 'https://www.google.com/maps/search/?api=1&query=-32.929482,-68.837296',
      contactPoint: [{ '@type': 'ContactPoint', telephone: '+542615130910', contactType: 'customer service', areaServed: 'AR', availableLanguage: ['es-AR'] }],
      areaServed: [
        { '@type': 'AdministrativeArea', name: 'Godoy Cruz, Mendoza, Argentina' },
        { '@type': 'AdministrativeArea', name: 'Mendoza, Argentina' },
        { '@type': 'AdministrativeArea', name: 'Gran Mendoza, Mendoza, Argentina' },
        { '@type': 'Country', name: 'Argentina' },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { '@id': organizationId },
      inLanguage: 'es-AR',
    },
    {
      '@type': 'WebPage',
      '@id': `${page.url}#webpage`,
      url: page.url,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': organizationId },
      inLanguage: 'es-AR',
    },
  ];

  if (page.kind === 'service' && page.serviceName) {
    graph.push({
      '@type': 'Service',
      '@id': `${page.url}#service`,
      name: page.serviceName,
      description: page.description,
      url: page.url,
      provider: { '@id': organizationId },
      areaServed: [
        { '@type': 'AdministrativeArea', name: 'Gran Mendoza, Mendoza, Argentina' },
        { '@type': 'Country', name: 'Argentina' },
      ],
    });
  }

  if (page.url === canonical('servicios.html')) {
    for (const service of servicePages) {
      graph.push({
        '@type': 'Service',
        '@id': `${canonical(`servicios/${service.slug}.html`)}#service`,
        name: service.name,
        description: service.description,
        url: canonical(`servicios/${service.slug}.html`),
        provider: { '@id': organizationId },
        areaServed: [
          { '@type': 'AdministrativeArea', name: 'Gran Mendoza, Mendoza, Argentina' },
          { '@type': 'Country', name: 'Argentina' },
        ],
      });
    }
  }

  if (page.kind === 'local' && page.destinationName) {
    graph.push({
      '@type': 'Place',
      '@id': `${page.url}#place`,
      name: page.destinationName,
      containedInPlace: { '@type': 'AdministrativeArea', name: 'Mendoza, Argentina' },
    });
  }

  if (page.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${page.url}#faq`,
      mainEntity: page.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  if (page.kind !== 'home') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${page.url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: page.heading, item: page.url },
      ],
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

function renderPage(page: PageDefinition) {
  // Prevent data containing </script> from terminating the JSON-LD element.
  const schema = JSON.stringify(schemaFor(page)).replace(/</g, '\\u003c');
  const bodyDetail = page.detail ? `<p>${esc(page.detail)}</p>` : '';
  const comparisonTableHtml = page.comparisonTable
    ? `<section aria-labelledby="comparison-table-title"><h2 id="comparison-table-title">${esc(page.comparisonTable.title)}</h2><div class="comparison-table-scroll" role="region" aria-label="Tabla comparativa" tabindex="0"><table class="comparison-table"><caption>${esc(page.comparisonTable.caption)}</caption><thead><tr>${page.comparisonTable.headers.map((header) => `<th scope="col">${esc(header)}</th>`).join('')}</tr></thead><tbody>${page.comparisonTable.rows.map(([label, description]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(description)}</td></tr>`).join('')}</tbody></table></div></section>`
    : '';
  const faqHtml = page.faqs?.length
    ? `<section aria-labelledby="faq-title"><h2 id="faq-title">Preguntas frecuentes</h2>${page.faqs.map((item) => `<article><h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p></article>`).join('')}</section>`
    : '';
  return `<!doctype html>
<html lang="es-AR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}" />
    <link rel="canonical" href="${esc(page.url)}" />
    <link rel="alternate" hreflang="es-AR" href="${esc(page.url)}" />
    <meta name="robots" content="index,follow" />
    <meta property="og:title" content="${esc(page.title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${page.url}" />
    <meta property="og:image" content="${DEFAULT_IMAGE}" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(page.title)}" />
    <meta name="twitter:description" content="${esc(page.description)}" />
    <meta name="twitter:image" content="${DEFAULT_IMAGE}" />
    <link rel="icon" type="image/png" href="/img/favicon.png" />
    <style>.comparison-table-scroll{max-width:100%;overflow-x:auto}.comparison-table{border-collapse:collapse;width:100%;min-width:36rem}.comparison-table th,.comparison-table td{border:1px solid #dce3e7;padding:.65rem;text-align:left;vertical-align:top}</style>
    ${page.kind === 'home' ? '<link rel="preload" as="image" href="/img/mudanzas-miranda-camiones.webp" fetchpriority="high" />' : ''}
    <script id="seo-structured-data" type="application/ld+json">${schema}</script>
  </head>
  <body>
    <div id="root">
      <main>
        <article class="seo-fallback">
          <header>
            <h1>${esc(page.heading)}</h1>
          </header>
          <nav aria-label="Navegación principal"><a href="/">Inicio</a> · <a href="/servicios.html">Servicios</a> · <a href="/destinos.html">Destinos</a> · <a href="/nosotros.html">Nosotros</a></nav>
          ${page.kind === 'home' ? '<div class="hero-lcp-slot" style="width:100%;max-width:32rem;aspect-ratio:4/3;margin:1rem auto;background:#f1f3f5;border-radius:1rem;" aria-hidden="true"></div>' : ''}
          <p>${esc(page.intro)}</p>
          ${bodyDetail}
          ${comparisonTableHtml}
          ${faqHtml}
          <footer>
            <address><strong>Mudanzas Miranda</strong> · Godoy Cruz, Mendoza · <a href="tel:+542615130910">+54 261 513-0910</a> · <a href="mailto:info@mudanzasmiranda.com.ar">info@mudanzasmiranda.com.ar</a></address>
          </footer>
        </article>
      </main>
    </div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

await rm(path.join(ROOT, 'nosotros.html'), { force: true });
await rm(path.join(ROOT, 'destinos.html'), { force: true });
await rm(path.join(ROOT, 'servicios.html'), { force: true });
await rm(path.join(ROOT, 'servicios'), { recursive: true, force: true });
await rm(path.join(ROOT, 'mudanzas-mendoza'), { recursive: true, force: true });

for (const page of pages) {
  const target = path.join(ROOT, page.file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, renderPage(page), 'utf8');
}

console.log(`Generated ${pages.length} static SEO entry points.`);
console.log(pages.map((page) => page.file).join('\n'));
