import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowLeft, Locate, CheckCircle2, Phone, User, Calendar, MapPin, Briefcase, ChevronDown, FileText, ExternalLink, Copy, Loader2 } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { getWhatsAppUrl } from '../config/contact';
import { useAddressAutocomplete, reverseGeocode } from '../lib/addressAutocomplete';

interface QuoteFormProps {
  destinationName?: string;
  initialService?: string;
}

interface FormData {
  origin: string;
  destination: string;
  service: string;
  name: string;
  phone: string;
  date: string;
  inventory: string;
}

interface FormErrors {
  origin?: string;
  destination?: string;
  service?: string;
  name?: string;
  phone?: string;
  date?: string;
}

const FIELD_IDS: Record<keyof FormErrors, string> = {
  origin: 'quote-origin',
  destination: 'quote-destination',
  service: 'quote-service',
  name: 'quote-name',
  phone: 'quote-phone',
  date: 'quote-date',
};


export default function QuoteForm({ destinationName, initialService }: QuoteFormProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    origin: '',
    destination: destinationName || '',
    service: initialService || 'residencial',
    name: '',
    phone: '',
    date: '',
    inventory: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeolocating, setIsGeolocating] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | undefined>();
  const successRef = useRef<HTMLElement | null>(null);
  const [geolocationError, setGeolocationError] = useState<string | undefined>();

  const setOriginAddress = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, origin: value }));
    setErrors((prev) => ({ ...prev, origin: undefined }));
  }, []);

  const setDestinationAddress = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, destination: value }));
    setErrors((prev) => ({ ...prev, destination: undefined }));
  }, []);

  const originRef = useAddressAutocomplete({
    value: formData.origin,
    onChange: setOriginAddress,
    idPrefix: 'quote-origin',
    onError: () => undefined,
  });

  const destinationRef = useAddressAutocomplete({
    value: formData.destination,
    onChange: setDestinationAddress,
    idPrefix: 'quote-destination',
    onError: () => undefined,
  });

  useEffect(() => {
    if (destinationName) setFormData((prev) => ({ ...prev, destination: destinationName }));
    if (initialService) setFormData((prev) => ({ ...prev, service: initialService }));
  }, [destinationName, initialService]);

  useEffect(() => {
    if (!isSubmitted) return;
    const id = window.requestAnimationFrame(() => {
      successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [isSubmitted]);

  const handleGeolocate = () => {
    setGeolocationError(undefined);
    if (!navigator.geolocation) {
      setGeolocationError('Tu navegador no soporta geolocalización. Ingresá la dirección manualmente.');
      return;
    }
    setIsGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const address = await reverseGeocode(position.coords.latitude, position.coords.longitude);
          setOriginAddress(address);
          setGeolocationError(undefined);
        } catch {
          setGeolocationError('No se pudo obtener la dirección. Por favor, ingresala manualmente.');
        } finally {
          setIsGeolocating(false);
        }
      },
      () => {
        setIsGeolocating(false);
        setGeolocationError('No se pudo obtener la ubicación. Por favor, ingresala manualmente.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60_000 },
    );
  };

  useEffect(() => {
    const activeLegend = document.getElementById(`quote-step-${step}`);
    if (activeLegend instanceof HTMLElement) {
      activeLegend.focus();
    }
  }, [step]);


  const formatPhoneNumber = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 10);
    if (digits.length > 6) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    if (digits.length > 3) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return digits;
  };

  const validateField = (name: keyof FormData, value: string): string | undefined => {
    switch (name) {
      case 'origin': return !value.trim() ? 'El origen es obligatorio.' : undefined;
      case 'destination': return !value.trim() ? 'El destino es obligatorio.' : undefined;
      case 'service': return !value ? 'Debe seleccionar un tipo de servicio.' : undefined;
      case 'name': return !value.trim() ? 'El nombre es obligatorio.' : undefined;
      case 'phone':
        if (!value.trim()) return 'El teléfono es obligatorio.';
        if (!/^\d{7,15}$/.test(value.replace(/\s/g, ''))) return 'Ingrese un número de teléfono válido.';
        return undefined;
      case 'date': return !value ? 'La fecha es obligatoria.' : undefined;
      default: return undefined;
    }
  };

  const focusFirstError = (fieldErrors: FormErrors) => {
    const order: (keyof FormErrors)[] = ['origin', 'destination', 'service', 'name', 'phone', 'date'];
    const first = order.find((key) => fieldErrors[key]);
    if (!first) return;
    const el = document.getElementById(FIELD_IDS[first]);
    if (el instanceof HTMLElement) {
      el.focus();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.origin.trim()) newErrors.origin = 'El origen es obligatorio.';
    if (!formData.destination.trim()) newErrors.destination = 'El destino es obligatorio.';
    if (!formData.service) newErrors.service = 'Debe seleccionar un tipo de servicio.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      window.requestAnimationFrame(() => focusFirstError(newErrors));
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio.';
    if (!formData.phone.trim()) newErrors.phone = 'El teléfono es obligatorio.';
    else if (!/^\d{7,15}$/.test(formData.phone.replace(/\s/g, ''))) newErrors.phone = 'Ingrese un número de teléfono válido.';
    if (!formData.date) newErrors.date = 'La fecha es obligatoria.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      window.requestAnimationFrame(() => focusFirstError(newErrors));
      return false;
    }
    return true;
  };

  const buildWhatsappMessage = (): string => {
    const serviceMap: Record<string, string> = {
      residencial: 'Mudanza Residencial', oficina: 'Mudanza de Oficina', embalaje: 'Embalaje Profesional',
      guardamuebles: 'Guardamuebles', logistica: 'Logística y Distribución', combinada: 'Mudanza Combinada', otro: 'Otro',
    };
    const inventoryText = formData.inventory.trim() ? `\n*Detalles:* ${formData.inventory.trim()}` : '';
    const [year, month, day] = formData.date.split('-');
    const formattedDate = `${day}/${month}/${year}`;
    return `Hola! Quisiera cotizar una mudanza con los siguientes datos:\n*Origen:* ${formData.origin}\n*Destino:* ${formData.destination}\n*Servicio:* ${serviceMap[formData.service] || 'No especificado'}\n*Fecha:* ${formattedDate}\n*Nombre:* ${formData.name}\n*Teléfono:* ${formData.phone}${inventoryText}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateStep2()) return;
    setIsSubmitting(true);
    const message = buildWhatsappMessage();
    const url = getWhatsAppUrl(message);
    setWhatsappUrl(url);
    trackEvent('quote_submit', { service: formData.service, destination: formData.destination });
    trackEvent('whatsapp_click', { source: 'quote_form', service: formData.service });
    let opened = false;
    try {
      const popup = window.open(url, '_blank');
      if (popup) {
        // Detach the new tab immediately while retaining a handle to detect popup blocking.
        popup.opener = null;
        opened = !popup.closed;
      }
    } catch {
      opened = false;
    }
    setWhatsappOpened(opened);
    setIsSubmitted(true);
    setIsSubmitting(false);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsappMessage());
      setCopyFeedback('Mensaje copiado. Pegalo en WhatsApp.');
    } catch {
      setCopyFeedback('No se pudo copiar. Usá el enlace de WhatsApp.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target as { name: keyof FormData; value: string };
    const nextValue = name === 'phone' ? formatPhoneNumber(value) : value;
    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    const error = validateField(name, name === 'phone' ? value.replace(/\D/g, '') : value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const todayParts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Mendoza',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  const today = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;

  if (isSubmitted) {
    return (
      <section ref={successRef} id="quote-success" aria-live="polite" className="text-center bg-surface border border-line rounded-3xl p-12 max-w-2xl mx-auto shadow-lg shadow-ink/5">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-2xl font-bold text-ink mb-2">Continuá tu solicitud en WhatsApp</h3>
        <p className="text-ink-secondary mb-6">
          {whatsappOpened
            ? 'WhatsApp se abrió con el mensaje preparado. Revisalo y presioná Enviar para que recibamos tu consulta.'
            : 'No pudimos abrir WhatsApp automáticamente. Usá el botón de abajo para revisar y enviar tu mensaje.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-4">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { source: 'quote_form_fallback', service: formData.service })}
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
            >
              Abrir WhatsApp <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
          <button type="button" onClick={() => { void handleCopyMessage(); }} className="inline-flex items-center gap-2 bg-background-soft hover:bg-line text-ink font-bold py-3 px-6 rounded-xl transition-colors">
            Copiar mensaje <Copy className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {copyFeedback && <p role="status" className="text-sm text-ink-secondary mb-4">{copyFeedback}</p>}
        <button
          type="button"
          onClick={() => {
            setIsSubmitted(false);
            setWhatsappUrl(null);
            setWhatsappOpened(false);
            setCopyFeedback(undefined);
            setStep(1);
          }}
          className="bg-brand hover:bg-brand-dark text-white font-bold py-2 px-5 rounded-lg transition-colors"
        >
          Crear una nueva cotización
        </button>
      </section>
    );
  }

  const inputClass = (error?: string) => `w-full bg-background border ${error ? 'border-red-500' : 'border-line'} rounded-xl py-3 px-4 text-sm text-ink placeholder-ink-subtle/50 focus:ring-2 focus:ring-brand/30 focus:border-brand focus:outline-none transition-all`;
  const labelClass = "block text-sm font-semibold text-ink mb-1.5";

  return (
    <form id="booking-form" onSubmit={handleSubmit} className="max-w-3xl mx-auto bg-surface border border-line rounded-3xl p-6 sm:p-10 shadow-lg shadow-ink/10 space-y-6" noValidate aria-label="Solicitud de cotización de mudanza">
      <nav aria-label={`Progreso de la solicitud: paso ${step} de 2`} className="flex items-center gap-3">
        <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-brand' : 'bg-line'}`} aria-hidden="true" />
        <span className="sr-only">Paso 1: Ruta y Servicio</span>
        <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-brand' : 'bg-line'}`} aria-hidden="true" />
        <span className="sr-only">Paso 2: Contacto y Fecha</span>
      </nav>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.fieldset key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} className="space-y-6">
            <legend id="quote-step-1" tabIndex={-1} className="text-xl font-bold text-ink mb-6 outline-none">Paso 1: Ruta y Servicio</legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="quote-origin" className={labelClass}>Dirección de Origen</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                  <input ref={originRef} id="quote-origin" type="text" name="origin" autoComplete="street-address" placeholder="Ej: San Martín 123, Ciudad" value={formData.origin} onChange={handleChange} aria-invalid={Boolean(errors.origin)} aria-describedby={errors.origin ? 'quote-origin-error' : geolocationError ? 'quote-geolocation-error' : undefined} className={`${inputClass(errors.origin)} pl-10 pr-12`} />
                  <button type="button" onClick={handleGeolocate} disabled={isGeolocating} aria-label="Usar mi ubicación actual como origen" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-brand p-1 transition-colors disabled:opacity-50">
                    {isGeolocating ? <Loader2 className="w-5 h-5 animate-spin text-brand" aria-hidden="true" /> : <Locate className="w-5 h-5 text-red-500" aria-hidden="true" />}
                  </button>
                </div>
                {errors.origin && <p id="quote-origin-error" role="alert" className="text-red-500 text-xs mt-1">{errors.origin}</p>}
                {geolocationError && <p id="quote-geolocation-error" role="status" className="text-red-500 text-xs mt-1">{geolocationError}</p>}
              </div>

              <div>
                <label htmlFor="quote-destination" className={labelClass}>Dirección de Destino</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                  <input ref={destinationRef} id="quote-destination" type="text" name="destination" autoComplete="street-address" placeholder="Ej: Godoy Cruz 456, Maipú" value={formData.destination} onChange={handleChange} aria-invalid={Boolean(errors.destination)} aria-describedby={errors.destination ? 'quote-destination-error' : undefined} className={`${inputClass(errors.destination)} pl-10`} />
                </div>
                {errors.destination && <p id="quote-destination-error" role="alert" className="text-red-500 text-xs mt-1">{errors.destination}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="quote-service" className={labelClass}>Tipo de Servicio</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                <select id="quote-service" name="service" value={formData.service} onChange={handleChange} aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? 'quote-service-error' : undefined} className={`${inputClass(errors.service)} pl-10 pr-10 appearance-none cursor-pointer`}>
                  <option value="residencial">Mudanza Residencial</option>
                  <option value="oficina">Mudanza de Oficina</option>
                  <option value="embalaje">Embalaje Profesional</option>
                  <option value="guardamuebles">Guardamuebles</option>
                  <option value="combinada">Mudanza Combinada</option>
                  <option value="logistica">Logística y Distribución</option>
                  <option value="otro">Otro</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
              </div>
              {errors.service && <p id="quote-service-error" role="alert" className="text-red-500 text-xs mt-1">{errors.service}</p>}
            </div>

            <div>
              <label htmlFor="quote-inventory" className={labelClass}>Detalles del Inventario o Comentarios <span className="text-ink-subtle font-normal">(opcional)</span></label>
              <div className="relative">
                <FileText className="absolute left-3 top-3.5 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                <textarea id="quote-inventory" name="inventory" rows={3} placeholder="Ej: 2 camas, 1 placard, 1 heladera, vajilla delicada, 10 cajas de libros..." value={formData.inventory} onChange={handleChange} className={`${inputClass()} pl-10 resize-none`} />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={() => { if (validateStep1()) { trackEvent('quote_start', { service: formData.service }); setStep(2); } }} className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-brand/20 hover:shadow-brand/30 active:scale-[0.98]">Siguiente <ArrowRight className="w-5 h-5" aria-hidden="true" /></button>
            </div>
          </motion.fieldset>
        )}

        {step === 2 && (
          <motion.fieldset key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="space-y-6">
            <legend id="quote-step-2" tabIndex={-1} className="text-xl font-bold text-ink mb-6 outline-none">Paso 2: Contacto y Fecha</legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="quote-name" className={labelClass}>Nombre Completo</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                  <input id="quote-name" type="text" name="name" autoComplete="name" placeholder="Ej: Juan Pérez" value={formData.name} onChange={handleChange} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'quote-name-error' : undefined} className={`${inputClass(errors.name)} pl-10`} />
                </div>
                {errors.name && <p id="quote-name-error" role="alert" className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="quote-phone" className={labelClass}>Teléfono</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                  <input id="quote-phone" type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="Ej: 261 123 4567" value={formData.phone} onChange={handleChange} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'quote-phone-error' : undefined} className={`${inputClass(errors.phone)} pl-10`} />
                </div>
                {errors.phone && <p id="quote-phone-error" role="alert" className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="quote-date" className={labelClass}>Fecha Estimada de Mudanza</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle pointer-events-none" aria-hidden="true" />
                <input id="quote-date" type="date" name="date" autoComplete="off" value={formData.date} onChange={handleChange} min={today} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? 'quote-date-error' : undefined} className={`${inputClass(errors.date)} pl-10`} />
              </div>
              {errors.date && <p id="quote-date-error" role="alert" className="text-red-500 text-xs mt-1">{errors.date}</p>}
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">La fecha es orientativa y será confirmada por nuestro equipo al revisar tu solicitud.</p>
            </div>

            <div className="flex justify-between items-center">
              <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 bg-background-soft hover:bg-line text-ink font-bold px-6 py-3 rounded-xl transition-all active:scale-[0.98]"><ArrowLeft className="w-5 h-5" aria-hidden="true" /> Anterior</button>
              <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-green-600/20 hover:shadow-green-600/30 active:scale-[0.98]">
                {isSubmitting ? (<><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Abriendo WhatsApp…</>) : (<>Enviar Solicitud <CheckCircle2 className="w-5 h-5" aria-hidden="true" /></>)}
              </button>
            </div>
          </motion.fieldset>
        )}
      </AnimatePresence>
    </form>
  );
}
