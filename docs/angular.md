# Angular en Salud Vida

La version Angular del frontend esta guardada en:

```text
frontend-angular/
```

## Comandos principales

Instalar dependencias gratuitas de Angular:

```powershell
npm.cmd run install:angular
```

Compilar Angular:

```powershell
npm.cmd run build:angular
```

Ejecutar backend y microservicios:

```powershell
npm.cmd run start:all
```

Ejecutar Angular en modo desarrollo:

```powershell
npm.cmd run start:angular
```

## Forma recomendada para presentar

1. Ejecuta:

```powershell
npm.cmd run build:angular
```

2. Ejecuta:

```powershell
npm.cmd run start:all
```

3. Abre:

```text
http://localhost:3000
```

El API Gateway detecta la version Angular compilada y la muestra automaticamente.

## Acceso al sistema

La web inicia con una pantalla de login.

```text
Usuario: salud_vida
Contrasena: 123456789
```

## Si aparece error de puerto ocupado

Ejecuta:

```powershell
npm.cmd run stop:ports
npm.cmd run start:all
```

Si sigue igual, cierra todas las terminales donde el proyecto estaba abierto y vuelve a intentarlo.
