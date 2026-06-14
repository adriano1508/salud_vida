# Ejecutar Salud Vida en contenedor

El proyecto puede ejecutarse en contenedor con Docker Desktop Personal o con una herramienta compatible.

## Importante sobre Docker Desktop

Docker Desktop Personal cuesta 0 USD para uso personal, educativo, pequenos negocios y proyectos open source no comerciales. Si Docker Desktop muestra planes de pago, no significa necesariamente que debas pagar.

Si aparece `Virtualization support not detected`, el problema es que falta habilitar virtualizacion en Windows/BIOS.

## Preparar la app

Compila Angular antes de crear el contenedor:

```powershell
npm.cmd run build:angular
```

## Ejecutar con Docker

Cuando Docker Desktop ya este funcionando:

```powershell
docker compose -f docker-compose.app.yml up --build
```

Luego abre:

```text
http://localhost:3000
```

## Subir gratis a Render usando contenedor

Render puede desplegar servicios web desde Dockerfile. Este proyecto ya incluye:

```text
Dockerfile
render.yaml
```

Pasos:

1. Sube el proyecto a GitHub.
2. Entra a Render.
3. Crea un nuevo `Blueprint` o `Web Service`.
4. Selecciona tu repositorio.
5. Render detectara `render.yaml` y usara el Dockerfile.
6. Espera el deploy.
7. Abre la URL publica que Render te entregue.

Nota: en el plan gratuito los datos JSON pueden reiniciarse si el servicio se reconstruye o se reinicia. Para una demo funciona; para produccion se debe usar base de datos.

## Detener el contenedor

```powershell
docker compose -f docker-compose.app.yml down
```

## Si Docker no inicia

Revisa:

1. Administrador de tareas > Rendimiento > CPU > Virtualizacion: debe decir `Habilitado`.
2. Si dice `Deshabilitado`, entra al BIOS/UEFI y activa Intel VT-x o AMD-V.
3. En Windows activa WSL 2 y Virtual Machine Platform.
4. Reinicia la computadora.

Sin virtualizacion habilitada, Docker Desktop no puede iniciar contenedores en Windows.
