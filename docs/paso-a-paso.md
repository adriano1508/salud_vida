# Paso a paso sencillo

## 1. Instalar herramientas gratuitas

Instala estas herramientas:

1. Visual Studio Code.
2. Node.js LTS.
3. Git.
4. Opcional: Podman Desktop si quieres practicar contenedores gratis.

Para ejecutar el proyecto no necesitas Docker. La aplicacion funciona con Node.js y archivos JSON locales.

## 2. Abrir el proyecto

1. Abre Visual Studio Code.
2. Selecciona `File > Open Folder`.
3. Abre la carpeta `C:\Users\USUARIO\Documents\salud_vida`.

VS Code te sugerira extensiones gratuitas. Acepta instalarlas si te aparece la notificacion.

## 3. Revisar la estructura

La estructura principal es:

```text
salud_vida/
  apps/gateway/
  services/citas/
  services/historial/
  services/farmacia/
  frontend/
  docs/
  docker-compose.yml
```

## 4. Ejecutar el sistema

En VS Code abre la terminal:

```powershell
Terminal > New Terminal
```

Ejecuta:

```powershell
npm.cmd run start:all
```

## 4.1. Ejecutar la version Angular

Si tu entrega pide Angular, usa esta version. La primera vez instala las dependencias gratuitas:

```powershell
npm.cmd run install:angular
```

Si ya las instalaste una vez, no tienes que repetir este paso.

Luego abre dos terminales en VS Code.

Terminal 1:

```powershell
npm.cmd run start:all
```

Terminal 2:

```powershell
npm.cmd run start:angular
```

Abre:

```text
http://localhost:4200
```

Angular usa el backend que ya esta en `http://localhost:3000` mediante un proxy local.

Para presentar todo desde un solo enlace, compila Angular y levanta el backend:

```powershell
npm.cmd run build:angular
npm.cmd run start:all
```

Luego abre:

```text
http://localhost:3000
```

El API Gateway detecta la version Angular compilada y la muestra automaticamente.

Si sigues viendo la version anterior, cierra las terminales donde el proyecto estaba corriendo y ejecuta de nuevo:

```powershell
npm.cmd run start:all
```

Esto es necesario porque Node carga los archivos al iniciar. Si el servidor estaba abierto antes de compilar Angular, puede seguir mostrando la version anterior hasta reiniciarlo.

Si todo esta bien, veras mensajes como:

```text
API Gateway y frontend en http://localhost:3000
Microservicio Citas en http://localhost:4001
Microservicio Historial en http://localhost:4002
Microservicio Farmacia en http://localhost:4003
```

Si PowerShell muestra un error sobre `npm.ps1`, no cambies nada avanzado de Windows. Usa `npm.cmd` como aparece arriba.

Si despues de ejecutar aparece `finalizo con codigo 1` o `EADDRINUSE`, libera los puertos del proyecto:

```powershell
npm.cmd run stop:ports
npm.cmd run start:all
```

## 5. Probar en navegador

Abre:

```text
http://localhost:3000
```

Presiona los botones:

- Panel.
- Citas.
- Historial.
- Farmacia.
- Arquitectura.

Cada seccion llama al API Gateway y el Gateway se comunica con el microservicio correspondiente.

Pruebas recomendadas:

1. Presiona `Ingresar` para activar el login local demo.
2. En `Citas`, registra una cita usando un horario disponible.
3. En `Citas`, selecciona sede, especialidad y tipo de atencion.
4. Todas las sedes tienen todas las especialidades, agrupadas por categoria.
5. Cada especialidad por sede atiende hasta 30 pacientes normales.
6. La emergencia grave tiene 10 cupos adicionales y exclusivos.
7. Si una sede lleno sus cupos de emergencia grave, el sistema deriva a otra sede con disponibilidad.
8. Cancela o elimina una cita registrada.
9. En `Historial`, crea un registro clinico.
10. En `Historial`, selecciona un medicamento y una cantidad entregada para descontarlo del inventario.
11. En `Historial`, genera el comprobante de recojo de medicamentos del paciente.
12. Descarga el comprobante o prepara el envio por correo.
13. En `Documentacion para recojo`, selecciona y elimina comprobantes cuando ya no sean necesarios.
14. En `Farmacia`, verifica que el stock bajo o actualizado se refleje en el inventario.
15. Regresa al `Panel` y revisa los contadores.

## 6. Probar con REST Client en VS Code

Si instalas la extension gratuita REST Client, puedes abrir `docs/api.md` y copiar las rutas para probarlas.

Ejemplo:

```http
GET http://localhost:3000/api/v1/citas/disponibilidad
```

## 7. Contenedores opcionales

Esta parte no es obligatoria para presentar el proyecto. La aplicacion ya funciona sin contenedores.

Si deseas practicar PostgreSQL, MongoDB, Redis, RabbitMQ, Prometheus y Grafana, puedes usar una herramienta compatible con Compose, como Docker o Podman. Si usas Docker Desktop, revisa su licencia segun tu caso. Si quieres evitar dudas de pago, usa Podman Desktop o no uses contenedores.

Archivo disponible:

```powershell
docker-compose.yml
```

Servicios definidos para practica:

- RabbitMQ: `http://localhost:15672`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3001`

Credenciales:

- RabbitMQ: `salud` / `salud`
- Grafana: `admin` / `admin`

## 8. Relacion con la imagen

La imagen muestra una arquitectura empresarial. Para tu proyecto puedes explicarlo asi:

- Los usuarios ingresan por la interfaz web.
- La autenticacion se centraliza.
- El API Gateway recibe las peticiones.
- Cada microservicio atiende una responsabilidad concreta.
- PostgreSQL sirve para datos relacionales como citas e inventario.
- MongoDB sirve para documentos clinicos.
- Redis sirve para cache.
- RabbitMQ sirve para eventos entre servicios.
- Prometheus y Grafana sirven para monitoreo.

## 9. Entrega recomendada

Para presentar el proyecto, muestra:

1. La arquitectura de la imagen.
2. La estructura de carpetas del proyecto.
3. El frontend funcionando.
4. Las rutas de la API.
5. Docker Compose con las herramientas gratuitas.
6. Una explicacion de como se podria mejorar a futuro.

## 10. Donde se guardan los datos

La version gratuita funcional guarda informacion en:

```text
data/citas.json
data/historial.json
data/farmacia.json
```

Esto permite practicar sin contratar bases de datos. Cuando quieras avanzar, puedes conectar los microservicios a PostgreSQL, MongoDB y Redis usando los contenedores de Docker.
