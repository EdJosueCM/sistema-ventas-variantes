# Historial de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico](https://semver.org/lang/es/).

## [1.1.0] - 2026-11-30

### Añadido
- Variante Premium (`config/premium.json`) generada desde la misma base de código.
- Reportes estadísticos de ventas (Premium).
- Gestión de descuentos mediante reglas de precio sobre el módulo de ventas (Premium).
- Exportación de reportes a CSV (Premium).
- Interfaz web para reportes, descuentos y exportación, y rediseño visual para ambas variantes.
- Despliegue continuo en Render: el job `deploy` despliega Básica y Premium solo tras pruebas exitosas en `main` y verifica el commit en `/api/health`.
- Blueprint de Render (`render.yaml`) y endpoint de salud con el commit desplegado.

### Corregido
- La interfaz escapa el texto que llega de la API.

## [1.0.0] - 2026-11-25

### Añadido
- Módulos de inicio de sesión, productos y clientes.
- Módulo de ventas con control de stock y punto de extensión para reglas de precio.
- Pipeline de CI: instalación, pruebas, reporte de resultados y artefacto descargable.
- Modelo de características y variante Básica con feature flags.
- Validación automatizada de las configuraciones de variantes.
- Interfaz web.
- Documentación: modelo de características y diagrama CI/CD.

### Corregido
- El subtotal de la venta no multiplicaba el precio por la cantidad (#3).
