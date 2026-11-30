import { useEffect } from 'react';
import { Destination, ServicePage } from '../types';
import { faqs } from '../data/staticData';
import { getLocalContent } from '../data/localContent';
import { getServiceFaqs } from '../data/serviceFaqs';
import { servicePages } from '../data/seoPages';

interface SEOProps {
  title: string;
  description: string;
  canonicalUrl: string;
  isLocalPage?: boolean;
  indexable?: boolean;
  destinationData?: Destination;
  serviceData?: ServicePage;
}

const SITE_URL = 'https://www.mudanzasmiranda.com.ar';
const SITE_NAME = 'Mudanzas Miranda';
const DEFAULT_IMAGE = `${SITE_URL}/img/mudanzas-miranda-camiones.webp`;

export default function SEO({ title, description, canonicalUrl, isLocalPage = false, indexable = true, destinationData, serviceData }: SEOProps) {
  useEffect(() => {
    document.title = title;
    const isStaging = window.location.hostname.endsWith('.vercel.app');
    const effectiveIndexable = indexable && !isStaging;
    const setMeta = (selector: string, attribute: string, content: string) => {
      let tag = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, selector.match(/\[([^=]+)=/)?.[1] ?? attribute);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };
    const setLink = (rel: string, href: string) => {
      let link = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.href = href;
    };
    setMeta('meta[name="description"]', 'name', description);
    setMeta('meta[name="robots"]', 'name', effectiveIndexable ? 'index,follow' : 'noindex,follow');
    setLink('canonical', canonicalUrl);
    let languageLink = document.head.querySelector('link[rel="alternate"][hreflang="es-AR"]') as HTMLLinkElement | null;
    if (!languageLink) {
      languageLink = document.createElement('link');
      languageLink.rel = 'alternate';
      languageLink.hreflang = 'es-AR';
      document.head.appendChild(languageLink);
    }
    languageLink.href = canonicalUrl;

    const ogTags: Record<string, string> = {
      'og:title': title, 'og:description': description, 'og:url': canonicalUrl,
      'og:type': 'website', 'og:site_name': SITE_NAME, 'og:image': DEFAULT_IMAGE,
      'og:image:width': '1200', 'og:image:height': '630', 'og:locale': 'es_AR',
    };
    Object.entries(ogTags).forEach(([property, content]) => {
      let tag = document.head.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
      if (!tag) { tag = document.createElement('meta'); tag.setAttribute('property', property); document.head.appendChild(tag); }
      tag.setAttribute('content', content);
    });

    const twitterTags: Record<string, string> = {
      'twitter:card': 'summary_large_image', 'twitter:title': title,
      'twitter:description': description, 'twitter:image': DEFAULT_IMAGE,
    };
    Object.entries(twitterTags).forEach(([name, content]) => {
      let tag = document.head.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!tag) { tag = document.createElement('meta'); tag.setAttribute('name', name); document.head.appendChild(tag); }
      tag.setAttribute('content', content);
    });

    const schemaId = 'seo-structured-data';
    document.getElementById(schemaId)?.remove();
    const organizationId = `${SITE_URL}/#organization`;
    const schemaData: Record<string, unknown>[] = [
      {
        '@type': ['Organization', 'LocalBusiness', 'MovingCompany'], '@id': organizationId,
        name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/img/brand-dark.png`, image: DEFAULT_IMAGE,
        description: 'Empresa de mudanzas y traslados con base en Godoy Cruz, Mendoza, con más de 20 años de trayectoria, flota propia, seguro de carga incluido y completo, habilitación CNRT, seguimiento satelital, camiones alfombrados y salidas semanales.',
        telephone: '+542615130910', email: 'info@mudanzasmiranda.com.ar',
        address: { '@type': 'PostalAddress', streetAddress: 'Armada Argentina 584', addressLocality: 'Godoy Cruz', addressRegion: 'Mendoza', postalCode: '5501', addressCountry: 'AR' },
        geo: { '@type': 'GeoCoordinates', latitude: -32.929482, longitude: -68.837296 },
        openingHoursSpecification: [
          { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:30', closes: '21:00' },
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
        '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME,
        publisher: { '@id': organizationId }, inLanguage: 'es-AR',
      },
      {
        '@type': 'WebPage', '@id': `${canonicalUrl}#webpage`, url: canonicalUrl,
        name: title, description, isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': organizationId }, inLanguage: 'es-AR',
      },
    ];

    if (canonicalUrl === SITE_URL) {
      schemaData.push({
        '@type': 'FAQPage',
        '@id': `${SITE_URL}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      });
    }

    const pageFaqs = serviceData
      ? getServiceFaqs(serviceData.slug)
      : destinationData
        ? getLocalContent(destinationData.slug, destinationData.name).faqs
        : [];
    if (pageFaqs.length > 0 && canonicalUrl !== SITE_URL) {
      schemaData.push({
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: pageFaqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      });
    }

    if (canonicalUrl !== SITE_URL) {
      const breadcrumbItems: Record<string, unknown>[] = [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL }];

      if (isLocalPage && destinationData) {
        breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: 'Destinos', item: `${SITE_URL}/destinos.html` });
        breadcrumbItems.push({ '@type': 'ListItem', position: 3, name: destinationData.name, item: canonicalUrl });
      } else if (serviceData) {
        breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: 'Servicios', item: `${SITE_URL}/servicios.html` });
        breadcrumbItems.push({ '@type': 'ListItem', position: 3, name: serviceData.name, item: canonicalUrl });
        schemaData.push({
          '@type': 'Service', '@id': `${canonicalUrl}#service`, name: serviceData.name,
          description: serviceData.description, url: canonicalUrl, provider: { '@id': organizationId },
          areaServed: [
            { '@type': 'AdministrativeArea', name: 'Gran Mendoza, Mendoza, Argentina' },
            { '@type': 'Country', name: 'Argentina' },
          ],
        });
      } else {
        const pageName = canonicalUrl.endsWith('/servicios.html')
          ? 'Servicios'
          : canonicalUrl.endsWith('/destinos.html')
            ? 'Destinos'
            : canonicalUrl.endsWith('/nosotros.html')
              ? 'Nosotros'
              : title;
        breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: pageName, item: canonicalUrl });

        if (canonicalUrl.endsWith('/servicios.html')) {
          servicePages.forEach((service) => {
            schemaData.push({
              '@type': 'Service',
              '@id': `${SITE_URL}/servicios/${service.slug}.html#service`,
              name: service.name,
              description: service.description,
              url: `${SITE_URL}/servicios/${service.slug}.html`,
              provider: { '@id': organizationId },
              areaServed: [
                { '@type': 'AdministrativeArea', name: 'Gran Mendoza, Mendoza, Argentina' },
                { '@type': 'Country', name: 'Argentina' },
              ],
            });
          });
        }
      }

      schemaData.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbItems });
    }

    const schemaScript = document.createElement('script');
    schemaScript.id = schemaId; schemaScript.type = 'application/ld+json';
    schemaScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': schemaData });
    document.head.appendChild(schemaScript);
    return () => schemaScript.remove();
  }, [title, description, canonicalUrl, indexable, isLocalPage, destinationData, serviceData]);
  return null;
}
