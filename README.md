# Mudanzas Miranda

Sitio web comercial de **Mudanzas Miranda**, empresa de mudanzas con base en Godoy Cruz, Mendoza.

## Stack

- React 19
- Vite 8
- TypeScript
- Tailwind CSS 4
- Vercel
- Generación de entry points estáticos para SEO

## Requisitos

- Node.js 22+
- npm

## Desarrollo

```bash
npm install
npm run dev
```

## Validaciones

```bash
npm run typecheck
npm run audit:static-seo
npm run validate:app-composition
npm run build
```

`npm run build` genera primero las páginas SEO estáticas y luego compila todas las entradas con Vite. `npm run audit:static-seo` también genera las entradas antes de auditarlas, por lo que funciona en un checkout limpio.

## Datos comerciales validados

- Más de 20 años de trayectoria
- Flota propia
- Seguro de carga incluido
- Habilitación CNRT
- Seguimiento satelital
- Camiones alfombrados
- Seguro completo
- Salidas semanales
- Servicios: mudanzas residenciales, oficinas, combinadas/grupales, embalaje profesional, guardamuebles y logística integral
- WhatsApp: +54 261 513-0910
- Email: info@mudanzasmiranda.com.ar

## Producción

El deploy de producción debe configurarse con las variables de entorno necesarias para la disponibilidad mediante Google Calendar. Nunca incorporar credenciales de Google al repositorio.

## SEO Local

Los datos variables del Perfil de Empresa de Google, como la cantidad de reseñas, no se hardcodean en Schema.org. El sitio mantiene la entidad, dirección, teléfono, horarios y servicios consistentes con los datos comerciales validados y evita el uso de `AggregateRating` autocontrolado.

## SEO técnico, GEO y medición

- Cada entrada estática incluye canonical, idioma `es-AR`, `hreflang="es-AR"`, Open Graph, Twitter Cards y datos estructurados.
- La entidad Schema.org mantiene `MovingCompany` / `LocalBusiness`, la base en Godoy Cruz y los canales comerciales validados. No se publica `AggregateRating` ni cantidades de reseñas autocontroladas.
- `public/llms.txt` y `public/llms-full.txt` describen la entidad, los servicios, la cobertura y los datos de contacto para sistemas de recuperación y motores generativos.
- GA4 se carga de forma asíncrona solo en el build de producción, en los dominios canónicos `mudanzasmiranda.com.ar` / `www.mudanzasmiranda.com.ar`, y cuando existe `VITE_GA_MEASUREMENT_ID`; los previews de Vercel quedan excluidos. El tracking contempla page views SPA y eventos de contacto/cotización.
- Google Search Console agrega la meta de verificación a todas las entradas durante el build cuando existe `VITE_GSC_VERIFICATION`.

### Variables de entorno en Vercel

Configurar en el proyecto Vercel, en los entornos donde corresponda:

| Variable | Uso |
| --- | --- |
| `VITE_GA_MEASUREMENT_ID` | ID de medición GA4 (formato `G-XXXXXXXXXX`). Se recomienda Production. |
| `VITE_GSC_VERIFICATION` | Contenido del token de verificación HTML de Search Console. |
| `VITE_GOOGLE_MAPS_API_KEY` | Clave pública restringida por HTTP referrer para autocompletado de direcciones. |

Las variables `VITE_*` quedan expuestas en el bundle del navegador: no colocar secretos ni credenciales privadas en ellas. Las credenciales de Google Calendar permanecen exclusivamente del lado servidor.
