export type AnalyticsEvent =
  | 'whatsapp_click'
  | 'quote_start'
  | 'quote_submit'
  | 'phone_click'
  | 'email_click'
  | 'service_view'
  | 'location_view'
  | 'destination_select'
  | 'service_select';

type AnalyticsValue = string | number | boolean | undefined;
type AnalyticsPayload = Record<string, AnalyticsValue>;

interface GtagWindow extends Window {
  dataLayer?: unknown[][];
  gtag?: (...args: unknown[]) => void;
  __mudanzasMirandaAnalyticsInitialized?: boolean;
}

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
const PRODUCTION_HOSTS = new Set(['mudanzasmiranda.com.ar', 'www.mudanzasmiranda.com.ar']);

function isProductionRuntime(): boolean {
  return import.meta.env.PROD &&
    typeof window !== 'undefined' &&
    PRODUCTION_HOSTS.has(window.location.hostname);
}

function getAnalyticsWindow(): GtagWindow | undefined {
  return typeof window === 'undefined' ? undefined : (window as GtagWindow);
}

/** Loads GA4 asynchronously only in production and only with a configured measurement ID. */
export function initializeAnalytics(): void {
  if (!isProductionRuntime() || !MEASUREMENT_ID) return;

  const analyticsWindow = getAnalyticsWindow();
  if (!analyticsWindow || analyticsWindow.__mudanzasMirandaAnalyticsInitialized) return;

  analyticsWindow.dataLayer = analyticsWindow.dataLayer ?? [];
  analyticsWindow.gtag = (...args: unknown[]) => {
    analyticsWindow.dataLayer?.push(args);
  };
  analyticsWindow.__mudanzasMirandaAnalyticsInitialized = true;

  analyticsWindow.gtag('js', new Date());
  analyticsWindow.gtag('config', MEASUREMENT_ID, { send_page_view: false });

  if (!document.querySelector('script[data-mudanzas-ga4]')) {
    const script = document.createElement('script');
    script.async = true;
    script.dataset.mudanzasGa4 = 'true';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }
}

function sendEvent(name: string, payload: AnalyticsPayload): void {
  const analyticsWindow = getAnalyticsWindow();
  if (!isProductionRuntime() || !MEASUREMENT_ID || !analyticsWindow?.gtag) return;
  analyticsWindow.gtag('event', name, payload);
}

export function trackEvent(event: AnalyticsEvent, payload: AnalyticsPayload = {}): void {
  initializeAnalytics();

  switch (event) {
    case 'whatsapp_click':
      sendEvent('contact_whatsapp', payload);
      return;
    case 'quote_submit':
      // The form only prepares a WhatsApp message; it cannot confirm that the user sent it.
      sendEvent('quote_request_prepared', { form_name: 'quote_request', ...payload });
      return;
    case 'phone_click':
      sendEvent('contact_phone', payload);
      return;
    case 'email_click':
      sendEvent('contact_email', payload);
      return;
    default:
      sendEvent(event, payload);
  }
}

export function trackPageView(pagePath = window.location.pathname, pageTitle = document.title): void {
  initializeAnalytics();
  sendEvent('page_view', {
    page_location: `${window.location.origin}${pagePath}`,
    page_path: pagePath,
    page_title: pageTitle,
  });
}
