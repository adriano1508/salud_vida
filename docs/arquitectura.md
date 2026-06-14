# Arquitectura del proyecto Salud Vida

La imagen propone una arquitectura moderna para un sistema de salud. En este proyecto la convertimos en una version sencilla y gratuita para practicar.

## Componentes principales

| Componente de la imagen | Implementacion sencilla en este proyecto |
| --- | --- |
| Interfaz de usuario con Angular | Frontend web simple en `frontend/index.html` |
| Auth0 | Login simulado en `/api/v1/auth/login` |
| Kong API Gateway | API Gateway local en `apps/gateway/server.js` |
| Microservicio de citas | `services/citas/server.js` |
| Microservicio de historial clinico | `services/historial/server.js` |
| Microservicio de farmacia e inventario | `services/farmacia/server.js` |
| PostgreSQL | Servicio gratuito local con Docker |
| MongoDB | Servicio gratuito local con Docker |
| Redis | Servicio gratuito local con Docker |
| RabbitMQ | Servicio gratuito local con Docker |
| Prometheus y Grafana | Servicios gratuitos locales con Docker |
| Kubernetes | Opcional avanzado; no es necesario para la primera entrega |

## Flujo sencillo

1. El usuario abre `http://localhost:3000`.
2. El frontend llama al API Gateway.
3. El API Gateway decide a que microservicio enviar la peticion.
4. El microservicio responde con datos.
5. Prometheus puede leer `/metrics`.
6. Grafana puede conectarse a Prometheus para ver graficas.

## Por que se simplifico

La arquitectura completa de la imagen es buena para un sistema grande, pero puede ser pesada para empezar. Por eso esta base prioriza:

- Que funcione gratis.
- Que se entienda facil.
- Que puedas abrirlo y modificarlo desde Visual Studio Code.
- Que luego puedas reemplazar las partes simples por herramientas reales.

## Como evolucionarlo despues

Cuando domines la version inicial, puedes avanzar asi:

1. Cambiar el frontend simple por Angular.
2. Reemplazar el login simulado por Auth0 gratuito.
3. Guardar citas en PostgreSQL.
4. Guardar historial clinico en MongoDB.
5. Usar Redis para cachear disponibilidad de citas.
6. Publicar eventos entre servicios con RabbitMQ.
7. Crear dashboards en Grafana.
8. Contenerizar los servicios propios con Docker.
9. Aprender Kubernetes al final.
