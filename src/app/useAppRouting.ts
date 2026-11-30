import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { destinations } from '../data/destinations';
import { servicePages } from '../data/seoPages';
import { trackEvent } from '../lib/analytics';

type Destination = (typeof destinations)[number];
type ServicePage = (typeof servicePages)[number];

function resolveCurrentPath(): string {
  const path = window.location.pathname;
  const htmlMatch = path.match(/\/mudanzas-mendoza\/(mudanzas-[a-z-]+)\.html/);
  const serviceMatch = path.match(/\/servicios\/([a-z-]+)\.html/);
  const simpleMatch = path.match(/^\/([a-z-]+)(\.html)?$/);
  const slugCandidate = htmlMatch?.[1] ?? serviceMatch?.[1] ?? simpleMatch?.[1] ?? '';

  if (destinations.some((item) => item.slug === slugCandidate)) return slugCandidate;
  if (servicePages.some((item) => item.slug === slugCandidate)) return slugCandidate;
  if (slugCandidate === 'nosotros' || slugCandidate === 'destinos' || slugCandidate === 'servicios') return slugCandidate;
  return '';
}

export function useAppRouting() {
  const [activePage, setActivePage] = useState(resolveCurrentPath);

  useEffect(() => {
    const handleUrlChange = () => setActivePage(resolveCurrentPath());
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  useLayoutEffect(() => {
    if (window.location.hash) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activePage]);

  const navigate = useCallback((slug: string) => {
    const selectedDestination = destinations.find((item) => item.slug === slug);
    const selectedService = servicePages.find((item) => item.slug === slug);
    if (selectedDestination) trackEvent('destination_select', { destination: selectedDestination.name, slug });
    if (selectedService) trackEvent('service_select', { service: selectedService.name, slug });

    setActivePage(slug);
    let newPath = '/';
    if (slug) {
      if (selectedDestination) newPath = `/mudanzas-mendoza/${slug}.html`;
      else if (selectedService) newPath = `/servicios/${slug}.html`;
      else if (slug === 'nosotros') newPath = '/nosotros.html';
      else if (slug === 'destinos') newPath = '/destinos.html';
      else if (slug === 'servicios') newPath = '/servicios.html';
    }
    window.history.pushState({}, '', newPath);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const currentDestination = useMemo<Destination | undefined>(
    () => destinations.find((item) => item.slug === activePage),
    [activePage],
  );
  const currentService = useMemo<ServicePage | undefined>(
    () => servicePages.find((item) => item.slug === activePage),
    [activePage],
  );

  return { activePage, currentDestination, currentService, navigate };
}
