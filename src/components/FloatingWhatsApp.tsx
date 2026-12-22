import WhatsAppIcon from './WhatsAppIcon';
import { trackEvent } from '../lib/analytics';
import { getWhatsAppUrl } from '../config/contact';

export default function FloatingWhatsApp() {
  return (
    <a
      href={getWhatsAppUrl("Hola Mudanzas Miranda! Quisiera consultar por un servicio de mudanza para Mendoza.")}
      onClick={() => trackEvent('whatsapp_click', { source: 'floating_button' })}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-4 right-4 z-50 flex items-center justify-center rounded-full bg-[#25D366] p-3.5 text-white shadow-lg shadow-green-600/30 ring-4 ring-green-500/10 transition-all hover:scale-110 hover:bg-[#20ba56] active:scale-95 sm:p-4"
      style={{
        right: 'max(1rem, env(safe-area-inset-right))',
        bottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
      aria-label="Contactar a Mudanzas Miranda por WhatsApp"
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-300 group-hover:max-w-xs group-hover:ml-2 sm:inline-block">
        ¿En qué te ayudamos?
      </span>
    </a>
  );
}
