import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Home, Building, MapPin, Package, Warehouse, Truck, Users } from 'lucide-react';
import { services } from '../data/staticData';
import { servicePages } from '../data/seoPages';
import FormSection from '../components/FormSection';

interface ServicesPageProps {
  handleNavigation: (slug: string) => void;
}

const IconMap: Record<string, typeof Home> = { Home: Home, Building: Building, Package: Package, Warehouse: Warehouse, Truck: Truck, Users: Users };
const EXCLUDED_SERVICE_IDS = new Set(['combinada', 'logistica']);

export default function ServicesPage({ handleNavigation }: ServicesPageProps) {
  return (
    <motion.div
      key="serviciospage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-background"
    >
      {/* Breadcrumbs */}
      <div className="bg-background-soft border-b border-line text-ink-subtle py-3 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2">
          <a href="/" onClick={(e) => { e.preventDefault(); handleNavigation(''); }} className="hover:text-ink transition-colors cursor-pointer font-semibold">Inicio</a>
          <span>/</span>
          <span className="text-brand font-semibold">Servicios</span>
        </div>
      </div>

      {/* Hero */}
      <section className="relative bg-surface text-ink overflow-hidden py-16 lg:py-20 border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,#FFFFFF_0%,#F6F7F8_100%)] z-0" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand/5 blur-3xl rounded-full z-0 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/10 border border-brand/20 text-brand text-xs font-bold uppercase tracking-wider">
            <Truck className="w-4 h-4" />
            Soluciones Profesionales
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-ink leading-tight tracking-tight max-w-4xl mx-auto">
            Servicios de Mudanzas y Traslados en Mendoza
          </h1>
          <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-3xl mx-auto">
            Diseñamos cada servicio a la medida de tu necesidad. Desde mudanzas residenciales hasta logística corporativa, con más de 20 años de experiencia respaldando cada traslado.
          </p>
        </div>
      </section>

      <section className="bg-background py-12 sm:py-16" aria-labelledby="services-comparison-title">
        <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <h2 id="services-comparison-title" className="text-2xl font-serif font-bold text-ink">Comparación rápida de servicios</h2>
            <p className="text-sm leading-relaxed text-ink-secondary">Revisá las modalidades disponibles y consultá cuál se adapta al traslado que necesitás.</p>
          </div>
          <div role="region" aria-label="Tabla comparativa de servicios" tabIndex={0} className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <caption className="sr-only">Servicios de Mudanzas Miranda y descripción de cada modalidad</caption>
              <thead className="bg-background-soft text-ink">
                <tr>
                  <th scope="col" className="px-5 py-3 font-bold">Servicio</th>
                  <th scope="col" className="px-5 py-3 font-bold">Descripción</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className="border-t border-line align-top">
                    <th scope="row" className="px-5 py-4 font-semibold text-ink">{service.title}</th>
                    <td className="px-5 py-4 leading-relaxed text-ink-secondary">{service.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-background-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {services.filter((service) => !EXCLUDED_SERVICE_IDS.has(service.id)).map((svc) => {
              const Icon = IconMap[svc.icon] || Truck;
              const seoPage = servicePages.find((sp) => sp.serviceId === svc.id);

              return (
                <div
                  key={svc.id}
                  className="group flex flex-col h-full gap-6 rounded-3xl border border-line bg-surface overflow-hidden transition-all duration-300 hover:border-brand/30 hover:shadow-lg hover:shadow-ink/5"
                >
                  {/* Image */}
                  <div className="aspect-[16/9] overflow-hidden bg-background-soft border-b border-line">
                    <img
                      src={svc.image}
                      alt={svc.alt}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      loading="lazy"
                      width="800"
                      height="450"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 gap-4 p-6 sm:p-8 pt-6 -mt-6 bg-surface relative z-10 rounded-t-3xl">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-brand/10 border border-brand/20 rounded-xl flex items-center justify-center text-brand flex-shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h2 className="text-xl font-serif font-bold text-ink leading-snug">{svc.title}</h2>
                    </div>

                    <p className="text-sm text-ink-secondary leading-relaxed">{svc.description}</p>

                    {/* Features */}
                    {seoPage && (
                      <ul className="space-y-2">
                        {seoPage.features.slice(0, 3).map((feature, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                            <span className="text-xs text-ink-tertiary leading-relaxed">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto pt-2 flex items-center gap-3">
                      <a
                        href="#form"
                        className="inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white text-sm font-bold py-2.5 px-5 rounded-xl transition-all shadow-md shadow-brand/10 hover:shadow-brand/20 active:scale-[0.98]"
                      >
                        {svc.ctaText}
                        <ArrowRight className="w-4 h-4" />
                      </a>
                      {seoPage && (
                        <a
                          href={`/servicios/${seoPage.slug}.html`}
                          onClick={(e) => { e.preventDefault(); handleNavigation(seoPage.slug); }}
                          className="text-sm font-semibold text-brand hover:text-brand-dark transition-colors cursor-pointer"
                        >
                          Ver detalle
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="group flex h-full flex-col gap-6 overflow-hidden rounded-3xl border border-brand/20 bg-brand text-white shadow-lg shadow-brand/15">
              <div className="aspect-[16/9] overflow-hidden border-b border-white/15">
                <img
                  src="/img/mudanzas-miranda-camiones.webp"
                  alt="Camión de Mudanzas Miranda preparado para realizar traslados en Mendoza."
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                  width="800"
                  height="450"
                />
              </div>
              <div className="flex flex-1 flex-col gap-4 rounded-t-3xl bg-brand p-6 pt-6 sm:p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/75">Cobertura en Mendoza</p>
                  <h2 className="text-2xl font-serif font-bold leading-snug">¿A dónde necesitás mudarte?</h2>
                  <p className="text-sm leading-relaxed text-white/85">Conocé las localidades que cubrimos y encontrá información específica para organizar tu traslado.</p>
                </div>
                <a
                  href="/destinos.html"
                  onClick={(e) => { e.preventDefault(); handleNavigation('destinos'); }}
                  className="mt-auto inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand transition-all hover:bg-background-soft active:scale-[0.98]"
                >
                  Ver destinos
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FormSection
        title="Cotizá el servicio que necesitás"
        subtitle="Completá el formulario y recibí la cotización gratis por Whatsapp"
      />
    </motion.div>
  );
}
