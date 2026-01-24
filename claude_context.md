# Contexto del proyecto (para Claude Code)

## Nombre del proyecto

**Spain NIF NIE CIF Validator API**

## Objetivo principal

Crear una API **muy simple, fiable y de bajo mantenimiento** para validar identificadores fiscales españoles:

- **NIF**
- **NIE**
- **CIF**

El producto se publicará en **RapidAPI** con planes de suscripción (Free / Basic / Pro) y debe poder **venderse solo**: documentación clara, ejemplos, respuestas consistentes y cero fricción.

## Perfil del autor y restricciones

- Soy **una sola persona** con conocimientos informáticos, pero **sin experiencia de producto/ventas**.
- No puedo hacer ventas directas ni llamadas: todo debe ser **self‑serve** (web/RapidAPI).
- Prioridad absoluta: **simplicidad + robustez + mínima carga de soporte**.

---

## Alcance (MVP)

La primera versión debe cubrir España (ES) al 100% para NIF/NIE/CIF.

### Endpoints mínimos

- **GET /health**  
  Devuelve un estado simple (para monitoreo).
- **GET /validate?value=...**  
  Valida el identificador proporcionado.

### Respuesta esperada (formato estable)

La respuesta debe ser fácil de consumir por cualquier cliente (frontend/backend) y mantener un esquema estable:

```json
{
  "input": "12345678Z",
  "normalized": "12345678Z",
  "country": "ES",
  "type": "NIF",
  "valid": true,
  "reason": "OK"
}
```

**Campos:**

- `input`: lo que envió el usuario
- `normalized`: valor normalizado (sin espacios/guiones, mayúsculas)
- `country`: siempre `"ES"` en el MVP
- `type`: `"NIF" | "NIE" | "CIF" | "UNKNOWN"`
- `valid`: boolean
- `reason`: texto corto y entendible (ej. `"OK"`, `"Unrecognized format"`, `"Invalid control"`)

---

## Requisitos de producto (importantes para RapidAPI)

- Debe ser **muy rápida** (responde en milisegundos).
- Debe comportarse de forma **determinista** (misma entrada → misma salida).
- Debe manejar entradas con espacios, guiones, minúsculas, etc. (normalización).
- Debe ser **tolerante a errores** y devolver motivos claros en `reason`.
- Debe incluir documentación básica y ejemplos de uso (para que se venda sola).

---

## Seguridad y publicación en RapidAPI

La API se consumirá desde RapidAPI como gateway.  
Necesitamos **evitar que la URL del backend sea usada directamente** (por fuera de RapidAPI).

Requisito de alto nivel:

- Solo aceptar peticiones que provengan del gateway de RapidAPI.
- El resto debe devolver un error claro (por ejemplo 403).

_(Claude puede decidir la forma concreta de implementarlo.)_

---

## Entregables esperados

1. API en **NestJS** lista para desplegar (producción).
2. Documentación simple (en README) enfocada a:
   - Qué hace la API
   - Cómo llamar al endpoint con ejemplos
   - Ejemplos de respuestas
3. Definición de endpoints para que se pueda exponer fácilmente en RapidAPI.
4. Tests básicos para asegurar que la validación de NIF/NIE/CIF funciona correctamente.
5. Buen manejo de errores y respuestas consistentes.

---

## No objetivos (para no complicar el MVP)

- No hacer “validador mundial” en esta fase.
- No integrar bases de datos ni almacenamiento.
- No scraping.
- No dependencias externas frágiles.

---

## Plan de monetización (contexto)

Se publicará en RapidAPI con 3 planes típicos:

- **Free**: pocas requests/mes (para probar)
- **Basic**: uso normal
- **Pro**: alto volumen

El producto debe estar preparado para que RapidAPI gestione:

- autenticación por API key a nivel gateway
- cuotas y límites por plan

---

## Roadmap (después del MVP)

Si el listing consigue tracción:

1. **POST /validate/batch** para validar múltiples IDs de una sola vez
2. Nueva API separada: **IBAN Validator API**
3. Solo si hay demanda: ampliar a otros países (por fases)

---

## Criterio de “listo para publicar”

- `/validate` devuelve el esquema acordado en todos los casos
- validación correcta de NIF/NIE/CIF (incluye checks de control)
- documentación mínima clara
- preparado para publicarse en RapidAPI sin soporte manual
- despliegue sencillo (una URL pública HTTPS)

Fin del contexto.
