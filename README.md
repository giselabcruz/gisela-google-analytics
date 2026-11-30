# Panel de publicidad de audito

Panel que reúne las métricas de **Google Ads, Meta Ads y LinkedIn Ads**. Web en Angular 22 y un servidor intermedio en Node.

## Puesta en marcha

Requisito: Node.js 22.22.3 o superior (o 24.15+).

```bash
npm run setup     # instala dependencias (solo la primera vez)
npm start         # arranca servidor y web
```

Abre http://localhost:4200. Sin credenciales funciona en **modo demostración** con datos inventados.

| Comando | Para qué |
|---|---|
| `npm run check` | Lint, compilación y todas las pruebas |
| `npm test` | Solo pruebas |
| `npm run build` | Comprueba tipos y genera la web en `web/dist/` |

## Publicar en GitHub Pages

La versión pública es **solo de demostración**: se genera en el navegador, sin servidor ni credenciales. Nunca pongas claves publicitarias en el código.

1. Escribe tu ID de medición `G-…` en `web/src/app/analytics/analytics.config.ts`.
2. Sube el proyecto a un repositorio de GitHub (público si usas el plan gratuito), en la rama `main`.
3. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
4. En **Actions**, ejecuta "Publicar en GitHub Pages" (después se ejecuta solo con cada cambio).

Para verla en tu equipo tal como se publicará: `npm run start:publica`.

## Analítica

Google Analytics 4 solo se carga si el visitante acepta las cookies. Eventos propios: `cambiar_periodo`, `filtrar_plataforma`, `actualizar_datos`, `cambiar_metrica`, `ver_tabla_diaria`, `buscar_campana`, `filtrar_estado`, `ordenar_campanas`. Para ver sus detalles en los informes, registra en GA4 las dimensiones personalizadas `dias`, `plataforma`, `visible`, `metrica`, `estado` y `columna`.

Antes de un uso real, añade tu política de privacidad y de cookies.

## Arquitectura

```
Navegador (Angular)  ──/api──▶  Servidor (Node)  ──▶  Google · Meta · LinkedIn
                                 (credenciales)
```

El navegador **nunca** habla con las plataformas ni conoce las claves.

```
shared/                     Contrato de datos y datos de demostración comunes
server/src/
  config/                   Lectura y validación de variables de entorno
  connectors/               Un conector por plataforma + el de demostración
  services/                 Agrega resultados y valida fechas
  http/                     Rutas y llamadas externas
web/src/app/
  domain/                   Cálculos de negocio (TypeScript puro)
  data/                     Acceso a datos tras una interfaz (DashboardGateway)
  analytics/                Google Analytics y consentimiento
  features/dashboard/       Estado (store con signals), página y componentes
```

### Principios de mantenibilidad aplicados

- **Dependencias hacia dentro:** el dominio no importa Angular ni HTTP; ESLint lo impide.
- **Puertos y adaptadores:** `PlatformConnector` (servidor) y `DashboardGateway` (web).
- **Un solo contrato:** un cambio en `shared/` se detecta al compilar ambos lados.
- **Contenedor y presentación:** la página conecta el estado; los componentes reciben datos y emiten eventos.
- **Fallos aislados:** si una plataforma falla, las demás se siguen mostrando.
- **Pocas dependencias:** el servidor no usa ninguna en ejecución; el gráfico es SVG propio.

### Marca

Los archivos del logotipo están en `web/public/brand/` (versión normal, versión para fondo oscuro e icono). Los colores se definen una sola vez en `web/src/styles.scss`.

### Añadir otra plataforma (p. ej. TikTok)

1. Añade su identificador a `PlatformId` en `shared/contract.ts`.
2. Completa `web/src/app/domain/platform.catalog.ts` (y un color en `styles.scss`) y los perfiles de `shared/demo-data.ts`. El compilador señala ambos.
3. Crea el conector, sus variables en `config.ts` y regístralo en `registry.ts`.

## Conectar las APIs reales

Copia `server/.env.example` como `server/.env`, rellena solo las plataformas que quieras activar y reinicia. El resto sigue en demostración.

| Plataforma | Qué necesitas | Variables |
|---|---|---|
| Google Ads (API v26) | Proyecto de Google Cloud con acceso a la API, cliente OAuth y token de actualización (permiso `adwords`). La cuenta de pruebas no accede a datos reales. | `GOOGLE_ADS_*` |
| Meta (Marketing API v26.0) | App en Meta for Developers y token con permiso `ads_read` (para uso estable, token de usuario del sistema). | `META_*` |
| LinkedIn (versión 202610) | App con acceso a la Advertising API y token con `r_ads_reporting` y `r_ads`. | `LINKEDIN_*` |

> Los conectores reales están probados con respuestas simuladas, **no contra las APIs reales**. Al conectar cada cuenta, compara las cifras con el panel oficial de la plataforma.

## Limitaciones conocidas

- Los tokens de LinkedIn y Meta caducan; este proyecto no los renueva solo.
- Todas las cuentas deben usar la misma moneda (`REPORT_CURRENCY`): no hay conversión.
- Cada plataforma define y atribuye las conversiones a su manera. LinkedIn suma conversiones web y formularios; Meta cuenta la acción `META_CONVERSION_ACTION`.
- Una cuenta de cada plataforma. Sin caché de resultados.
- Las versiones de las APIs caducan: revísalas cada pocos meses (constante `API_VERSION` de cada conector).

## Antes de publicarlo en internet

El servidor **no tiene inicio de sesión** y por eso solo escucha en tu equipo (`127.0.0.1`). Antes de exponerlo con datos reales, añade autenticación, HTTPS, límite de peticiones y un gestor de secretos.
