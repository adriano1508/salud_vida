# salud_vida

Proyecto educativo basado en la arquitectura de la imagen: una plataforma de salud con interfaz web, API Gateway, microservicios, persistencia de datos, mensajeria y observabilidad.

Esta version esta pensada para hacerse de manera sencilla, local y gratuita usando Visual Studio Code y Node.js. Docker o Podman son opcionales y no son necesarios para ejecutar la aplicacion.

## Que incluye

- Frontend Angular funcional con login demo, panel, citas, historial y farmacia.
- API Gateway local en Node.js.
- Microservicio de citas con registro, listado, disponibilidad y cancelacion.
- Microservicio de historial clinico con registro y consulta.
- Microservicio de farmacia e inventario con alertas de stock.
- Persistencia local gratuita en archivos JSON dentro de `data/`.
- Archivo `docker-compose.yml` con PostgreSQL, MongoDB, Redis, RabbitMQ, Prometheus y Grafana.
- Documentacion paso a paso en `docs/`.
- Recomendaciones gratuitas de extensiones para VS Code.

## Requisitos gratuitos

Instala solo herramientas gratuitas:

1. Visual Studio Code: https://code.visualstudio.com/
2. Node.js LTS: https://nodejs.org/
3. Git: https://git-scm.com/
4. Opcional: Podman Desktop, alternativa gratuita y de codigo abierto para contenedores: https://podman-desktop.io/

Extensiones recomendadas de VS Code, todas gratuitas:

- `ms-vscode.vscode-typescript-next`
- `dbaeumer.vscode-eslint`
- `esbenp.prettier-vscode`
- `humao.rest-client`
- `ms-azuretools.vscode-docker` solo si vas a practicar contenedores; no es obligatorio.

El proyecto ya trae el archivo `.vscode/extensions.json` para que VS Code te sugiera instalarlas.

## Como ejecutar la version sencilla

Abre una terminal dentro de la carpeta del proyecto y ejecuta:

```powershell
npm.cmd run start:all
```

Luego abre en el navegador:

```text
http://localhost:3000
```

## Como ejecutar con Angular

La version Angular esta en `frontend-angular/`. La primera vez instala sus dependencias gratuitas:

```powershell
npm.cmd run install:angular
```

Ese comando instala Angular dentro de `frontend-angular/` y no usa herramientas pagadas.

Despues usa dos terminales:

Terminal 1, backend:

```powershell
npm.cmd run start:all
```

Terminal 2, Angular:

```powershell
npm.cmd run start:angular
```

Abre:

```text
http://localhost:4200
```

Tambien puedes compilar Angular y servirlo desde el API Gateway en `http://localhost:3000`:

```powershell
npm.cmd run build:angular
npm.cmd run start:all
```

Si existe la carpeta compilada `frontend-angular/dist/`, el Gateway muestra Angular automaticamente. Si no existe, muestra el frontend simple anterior.

Desde esa pantalla puedes:

- Iniciar sesion con un login local demo.
- Ver estado de microservicios.
- Crear y cancelar citas.
- Crear historiales clinicos.
- Registrar medicamentos y revisar alertas de stock.

Puertos usados:

- Frontend y API Gateway: `http://localhost:3000`
- Citas: `http://localhost:4001`
- Historial clinico: `http://localhost:4002`
- Farmacia: `http://localhost:4003`

## Como levantar servicios de infraestructura

Esta parte es opcional. La aplicacion funciona sin contenedores porque guarda datos en archivos JSON.

Si quieres practicar contenedores con una alternativa gratuita, puedes usar Podman Desktop. Si usas Docker Desktop, revisa su licencia segun tu caso. Para este proyecto no lo necesitas.

Con Docker o una herramienta compatible, el archivo es:

```powershell
docker compose up -d
```

Servicios incluidos:

- PostgreSQL: `localhost:5432`
- MongoDB: `localhost:27017`
- Redis: `localhost:6379`
- RabbitMQ: `http://localhost:15672`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3001`

Credenciales locales:

- PostgreSQL: usuario `salud`, contrasena `salud`, base `salud_vida`
- RabbitMQ: usuario `salud`, contrasena `salud`
- Grafana: usuario `admin`, contrasena `admin`

## Documentacion

Lee estos archivos en orden:

1. [docs/arquitectura.md](docs/arquitectura.md)
2. [docs/paso-a-paso.md](docs/paso-a-paso.md)
3. [docs/api.md](docs/api.md)
4. [docs/angular.md](docs/angular.md)
5. [docs/contenedor.md](docs/contenedor.md)

## Nota importante

La imagen menciona Auth0, Kong, Kubernetes, Prometheus, Grafana, RabbitMQ, Redis, MongoDB y PostgreSQL. Para que el proyecto sea gratuito y sencillo:

- Auth0 se representa con un login local simulado.
- Kong se representa con un API Gateway hecho en Node.js.
- PostgreSQL, MongoDB, Redis, RabbitMQ, Prometheus y Grafana quedan como practica opcional de contenedores.
- Kubernetes queda como tema opcional avanzado, no necesario para que la app funcione.
- La app guarda datos en archivos JSON locales para funcionar sin pagar servidores ni instalar paquetes extra.

Si PowerShell muestra un error sobre `npm.ps1` y la politica de ejecucion, usa siempre `npm.cmd` en los comandos. Es gratuito y no requiere cambiar la seguridad de Windows.

Si aparece `EADDRINUSE` o los servicios finalizan con codigo 1, significa que el proyecto ya esta abierto en otra terminal o que los puertos quedaron ocupados. Ejecuta:

```powershell
npm.cmd run stop:ports
npm.cmd run start:all
```
