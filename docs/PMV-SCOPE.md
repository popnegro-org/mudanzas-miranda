# Alcance del PMV — Mudanzas Miranda

## Objetivo comercial

Convertir visitas con intención de contratar en solicitudes de presupuesto para Mudanzas Miranda en Mendoza.

Journey: necesidad → servicio → confianza → zona de cobertura → presupuesto/contacto.

## Integraciones que se mantienen

- **WhatsApp:** canal principal de conversión. El usuario revisa y envía el mensaje preparado; el sitio no presume que el lead fue recibido.
- **Google Maps Places/Geocoding:** autocompletado y ayuda para completar origen/destino del presupuesto. El ingreso manual sigue disponible.
- **Google Analytics 4:** medición de visitas, interacción y pasos del funnel en el dominio de producción.
- **Google Search Console:** verificación y seguimiento de indexación orgánica.

Estas integraciones apoyan directamente contacto, calidad de la solicitud, medición o adquisición orgánica. No son necesarias credenciales privadas de Google Calendar.

## Integraciones eliminadas

- **Instagram:** se conserva el enlace oficial en el footer y en los datos estructurados `sameAs` como perfil social de la empresa. No se integra feed, API, token de acceso ni widget Spectragram.
- **Google Calendar:** no hay disponibilidad en tiempo real, reservas ni sincronización de agenda. La fecha ingresada es orientativa y debe confirmarse por el canal comercial.

## Fuera del PMV

- Reserva automática o confirmación de disponibilidad.
- CRM, sincronización de agenda y automatizaciones externas.
- Widgets de redes sociales.

## Criterios de aceptación

1. El usuario puede identificar servicios y zonas de cobertura.
2. Puede preparar una solicitud con origen, destino, servicio, datos de contacto y fecha estimada.
3. Puede abrir WhatsApp para revisar y enviar la solicitud.
4. El sitio no promete disponibilidad ni confirma reservas.
5. Las mediciones no atribuyen como lead enviado algo que el sitio no puede verificar.
6. No se cargan SDKs, feeds, APIs ni credenciales de Instagram/Spectragram o Google Calendar.
