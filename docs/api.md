# API del proyecto

Todas las rutas pasan por el API Gateway:

```text
http://localhost:3000
```

## Login simulado

```http
POST http://localhost:3000/api/v1/auth/login
Content-Type: application/json

{
  "email": "demo@saludvida.local",
  "password": "demo"
}
```

## Consultar disponibilidad de citas

```http
GET http://localhost:3000/api/v1/citas/disponibilidad
```

## Consultar citas registradas

```http
GET http://localhost:3000/api/v1/citas
```

## Crear una cita

```http
POST http://localhost:3000/api/v1/citas
Content-Type: application/json

{
  "paciente": "Maria Perez",
  "horarioId": 1
}
```

## Cancelar una cita

```http
PUT http://localhost:3000/api/v1/citas/1/cancelar
```

## Eliminar una cita

```http
DELETE http://localhost:3000/api/v1/citas/1
```

## Eliminar varias citas

```http
DELETE http://localhost:3000/api/v1/citas
Content-Type: application/json

{
  "ids": [1, 2]
}
```

## Consultar historial clinico

```http
GET http://localhost:3000/api/v1/historial
```

## Crear historial clinico

```http
POST http://localhost:3000/api/v1/historial
Content-Type: application/json

{
  "pacienteId": 101,
  "paciente": "Maria Perez",
  "diagnostico": "Control general",
  "notas": "Paciente sin signos de alarma.",
  "medicamentoId": 1,
  "cantidadEntregada": 2
}
```

Si se envia `medicamentoId` y `cantidadEntregada`, el sistema descuenta esa cantidad del inventario de farmacia. Si no hay stock suficiente, el historial no se guarda y la API responde con error.

## Generar comprobante de recojo

```http
POST http://localhost:3000/api/v1/historial/1/reporte
Content-Type: application/json

{
  "correoPaciente": "paciente@correo.com"
}
```

## Listar comprobantes

```http
GET http://localhost:3000/api/v1/historial/reportes
```

## Eliminar comprobante

```http
POST http://localhost:3000/api/v1/historial/reportes/1/eliminar
```

## Eliminar comprobantes seleccionados

```http
POST http://localhost:3000/api/v1/historial/reportes/eliminar-seleccionados
Content-Type: application/json

{
  "ids": [1, 2]
}
```

## Consultar stock de farmacia

```http
GET http://localhost:3000/api/v1/farmacia/stock
```

## Registrar medicamento

```http
POST http://localhost:3000/api/v1/farmacia/stock
Content-Type: application/json

{
  "nombre": "Metformina 850mg",
  "categoria": "Antidiabetico",
  "stock": 12,
  "stockMinimo": 20,
  "sede": "H.I. Los Olivos"
}
```

## Actualizar stock

```http
PUT http://localhost:3000/api/v1/farmacia/stock/1
Content-Type: application/json

{
  "stock": 90
}
```

## Eliminar un medicamento

```http
DELETE http://localhost:3000/api/v1/farmacia/stock/1
```

## Eliminar varios medicamentos

```http
DELETE http://localhost:3000/api/v1/farmacia/stock
Content-Type: application/json

{
  "ids": [1, 2]
}
```

## Estado general de la plataforma

```http
GET http://localhost:3000/api/v1/status
```

## Salud de servicios

```http
GET http://localhost:3000/health
GET http://localhost:4001/health
GET http://localhost:4002/health
GET http://localhost:4003/health
```

## Metricas para Prometheus

```http
GET http://localhost:3000/metrics
GET http://localhost:4001/metrics
GET http://localhost:4002/metrics
GET http://localhost:4003/metrics
```
