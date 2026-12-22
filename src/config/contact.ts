export const CONTACT = {
  phoneE164: '+542615130910',
  whatsappNumber: '5492615130910',
  email: 'info@mudanzasmiranda.com.ar',
} as const;

export function getWhatsAppUrl(message?: string): string {
  const baseUrl = `https://wa.me/${CONTACT.whatsappNumber}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
}
