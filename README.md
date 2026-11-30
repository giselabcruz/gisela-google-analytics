# Web de audito: servicios y captación de leads

Página en Angular 22 que presenta los servicios de audito (RGPD, NIS2, ISO 27001 y firewall) y recoge solicitudes de diagnóstico.

## Ponerla en marcha

Requisito: Node.js 22.22.3 o superior (o 24.15+). Con Node 24 LTS funciona.

```bash
npm install     # solo la primera vez
npm start       # abre http://localhost:4200
```

| Comando | Para qué |
|---|---|
| `npm run check` | Lint, compilación y todas las pruebas |
| `npm run build` | Genera la web en `dist/web/browser/` |

Recién descargada, el formulario está en **modo de prueba**: funciona, pero no envía ni guarda nada.

## Antes de publicarla: revisa esto

- [ ] Servicios, pasos y preguntas son un **borrador**: `src/app/features/landing/content.ts`.
- [ ] Confirma que ofreces el **diagnóstico gratuito de 30 minutos**. Aparece en la portada (`landing.page.html`), en el formulario (`components/lead-form.html`), en `content.ts` y en la descripción de `src/index.html`.
- [ ] Rellena los datos de la empresa en `src/app/site.config.ts` (se ven resaltados mientras falten).
- [ ] Haz revisar el aviso legal y la política de privacidad (`src/app/features/legal/`).
- [ ] La respuesta sobre **NIS2** tiene fecha (30/11/2026). Actualízala cuando se publique la ley española.


## Recibir los leads en una hoja de Google

1. Crea una hoja de cálculo nueva en Google Sheets. Para datos reales, usa la cuenta de Google Workspace de la empresa, no una personal.
2. En la hoja: **Extensiones → Apps Script**. Borra lo que haya, pega el contenido de `apps-script/Codigo.gs` y guarda.
3. Opcional: escribe tu correo en `NOTIFY_EMAIL` para recibir un aviso por cada solicitud.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**.
5. Autoriza los permisos y copia la URL que termina en `/exec`. Al abrirla debe aparecer "Receptor de solicitudes activo".
6. Pégala en `leadEndpoint` dentro de `src/app/site.config.ts`.
7. Envía una solicitud de prueba desde la web y comprueba que aparece en la pestaña **Leads**.


Si cambias el script después: **Implementar → Gestionar implementaciones → editar → Nueva versión**.

La hoja contiene datos personales: compártela solo con quien los necesite. La URL `/exec` es pública (va dentro de la web); el script valida los datos, descarta duplicados y limita a 40 solicitudes por hora, pero no es una protección completa contra envíos falsos.

## Publicar en GitHub Pages

1. Escribe tu ID de medición `G-…` en `src/app/analytics/analytics.config.ts`.
2. Sube el contenido de esta carpeta a un repositorio de GitHub (público si usas el plan gratuito), rama `main`.
3. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
4. En **Actions**, ejecuta "Publicar en GitHub Pages" (después se ejecuta solo con cada cambio).

GitHub Pages sirve para probar. Sus condiciones no permiten usarlo como alojamiento gratuito de un negocio en línea, así que para el uso comercial valora otro alojamiento: basta con subir el contenido de `dist/web/browser/` y devolver `index.html` en las rutas internas.

## Medir con Google Analytics

Solo se carga si el visitante acepta las cookies.

| Evento | Cuándo | Dato |
|---|---|---|
| `pulsar_cta` | Pulsa un botón de contacto | `origen` |
| `elegir_servicio` | Marca un servicio | `servicio` |
| `abrir_pregunta` | Abre una pregunta frecuente | `pregunta` |
| `iniciar_formulario` | Entra en el formulario | |
| `error_formulario` | Intenta enviar con errores | `campos` |
| `generate_lead` | Envía la solicitud | `servicios`, `modo` (`prueba` o `real`) |
| `fallo_envio` | El envío falla | |

En GA4, marca `generate_lead` como **evento clave** y registra `origen`, `servicio`, `servicios`, `modo`, `pregunta` y `campos` como dimensiones personalizadas. Embudo: visita → `iniciar_formulario` → `generate_lead`.

### Saber de qué anuncio llega cada lead

Añade parámetros UTM a los enlaces de tus campañas; se guardan en la hoja junto a la solicitud:

```
https://tu-direccion/?utm_source=linkedin&utm_medium=cpc&utm_campaign=nis2
```

## Organización del código

```
src/app/
  site.config.ts      Datos de la empresa y dirección que recibe los leads
  domain/             Reglas: lead, servicios, campañas, autochequeo (TypeScript puro)
  data/               Envío de solicitudes tras una interfaz (LeadGateway)
  analytics/          Google Analytics y consentimiento
  layout/             Cabecera, pie y datos de empresa
  features/landing/   Página principal, textos, autochequeo y formulario
  features/legal/     Aviso legal y privacidad
apps-script/          Receptor para Google Sheets y sus pruebas
```

- **Cambiar dónde se guardan los leads** (un CRM, un servidor propio): crea otra implementación de `LeadGateway` y regístrala en `data/lead.providers.ts`.
- **Añadir un servicio:** `domain/services.ts`, `features/landing/content.ts` y la lista `SERVICES` de `Codigo.gs`. Las pruebas avisan si no coinciden. Si no es una auditoría, adapta también la página.
- **Marca:** logotipos en `public/brand/`; colores en `src/styles.scss`.
