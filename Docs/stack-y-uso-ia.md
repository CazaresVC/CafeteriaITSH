# Stack tecnológico y uso de IA generativa

**Proyecto**: Sistema de Pedidos Anticipados — Cafetería ITSH
**Repositorio**: `cafeITSH`
**Fecha de elaboración**: 2026-11-16
**Alcance**: describe las tecnologías con las que está construido el sistema y la forma en
que se usó IA generativa para estructurarlo. Cada dato se contrastó con `backend/package.json`,
`frontend/package.json`, `.github/workflows/ci.yml`, `.specify/` y `specs/`.

---

## 1. Resumen

El proyecto es una aplicación web con arquitectura de tres capas:

- **Frontend**: SPA en React 19 + TypeScript, compilada con Vite.
- **Backend**: API REST en Node.js 22 LTS + Express 4, escrita en TypeScript estricto.
- **Datos**: MySQL 8.0+ accedido con SQL parametrizado mediante `mysql2` (sin ORM).

El desarrollo siguió un enfoque **Spec-Driven Development (SDD)** apoyado en
**GitHub Spec Kit** con integración de **GitHub Copilot**. La IA generativa se usó para
producir borradores de especificaciones, planes, tareas, contratos, código y pruebas; la
validación y la decisión final quedaron siempre del lado humano mediante revisión, pruebas
automatizadas y verificación contra MySQL real.

---

## 2. Stack tecnológico

### 2.1 Vista de arquitectura

```text
┌────────────────────────────────────────────────────────────┐
│ Navegador (móvil / escritorio)                             │
│ SPA React 19 + TypeScript + Tailwind v4                    │
│ Rutas por rol: /admin, /caja, /cocina, /menu, /mis-pedidos │
└──────────────────────────┬─────────────────────────────────┘
                           │ HTTP/JSON (axios, cookies httpOnly)
                           │ Vite proxy /api → :3000 en desarrollo
┌──────────────────────────▼─────────────────────────────────┐
│ API REST — Node.js 22 LTS + Express 4                      │
│ routes → controllers → services → utils                    │
│ Validación zod · JWT HS256 · bcryptjs · manejo de errores  │
└──────────────────────────┬─────────────────────────────────┘
                           │ SQL parametrizado (mysql2/promise)
┌──────────────────────────▼─────────────────────────────────┐
│ MySQL 8.0+ (base cafe_itsh)                                │
│ Migraciones SQL idempotentes + seeds de desarrollo         │
└────────────────────────────────────────────────────────────┘
```

### 2.2 Backend

| Componente | Tecnología | Versión | Uso en el proyecto |
|---|---|---|---|
| Runtime | Node.js | 22 LTS | Ejecución del servidor y del CI |
| Lenguaje | TypeScript | 5.7 | Tipado estricto (`strict`, `noUncheckedIndexedAccess`) |
| Framework HTTP | Express | 4.21 | API REST y middlewares |
| Acceso a datos | `mysql2` | 3.11 | `mysql2/promise`, consultas parametrizadas, transacciones |
| Validación | `zod` | 4.6 | Validación de body/params y esquemas compartidos |
| Autenticación | `jsonwebtoken` | 9.0 | JWT HS256 en cookie httpOnly `token` |
| Contraseñas | `bcryptjs` | 2.4 | Hash con costo 10 |
| Configuración | `dotenv` | 16.4 | Variables de entorno |
| Middlewares base | `cookie-parser`, `cors` | 1.4 / 2.8 | Cookies y CORS del origen de Vite |
| Pruebas | Vitest + `supertest` | 2.1 / 7.0 | Pruebas unitarias y de integración |
| Desarrollo | `tsx` | 4.19 | `tsx watch src/server.ts` |

El backend usa **CommonJS estricto**, imports relativos sin extensión y una estructura por
capas: `routes/`, `controllers/`, `services/`, `middlewares/`, `utils/`, `config/`.

### 2.3 Frontend

| Componente | Tecnología | Versión | Uso en el proyecto |
|---|---|---|---|
| UI | React + React DOM | 19.2 | SPA única organizada por rol |
| Build/dev server | Vite | 8.3 | `vite`, `vite build`, proxy `/api` |
| Plugin React | `@vitejs/plugin-react` | 6.1 | Transformación y Fast Refresh |
| Lenguaje | TypeScript | 5.7 | Tipado de componentes y librerías |
| Enrutamiento | `react-router-dom` | 7.1 | Rutas protegidas por sesión y rol |
| Estado de servidor | TanStack Query | 5.62 | Consultas, caché, `refetchInterval` (polling) |
| Cliente HTTP | axios | 1.7 | Instancia `api` con `baseURL /api` y `withCredentials` |
| Formularios | `react-hook-form` + `@hookform/resolvers` | 7.54 / 3.9 | Formularios con `zodResolver` |
| Validación | `zod` | 4.6 | Esquemas de formularios |
| Estilos | Tailwind CSS + `@tailwindcss/vite` | 4.3 | Tokens y utilidades de diseño |
| Utilidades CSS | `clsx` + `tailwind-merge` | 2.1 / 2.6 | Composición condicional de clases |
| Pruebas | Vitest 5 + Testing Library + jsdom | 5.0 / 16.3 / 26 | Pruebas de componentes y páginas |
| Calidad | ESLint + `typescript-eslint` + plugins React | 10 / 8.19 | `npm run lint` |

**Nota de fidelidad**: la especificación menciona `shadcn/ui` como referencia de diseño. La
implementación no añade la dependencia `shadcn` ni Radix: los componentes de
`frontend/src/components/ui/` son propios, con el mismo enfoque de composición y los tokens
de `Docs/DESIGN.md`.

### 2.4 Base de datos

- **MySQL 8.0+**, base `cafe_itsh`, con `dateStrings: true` y `DECIMAL` tratado como string
  (se convierte con `Number()` en la lógica de negocio).
- **Migraciones SQL** en `database/migrations/`, aplicadas en orden por
  `backend/src/db/migrate.ts` y registradas en la tabla `migracion_aplicada` (idempotencia).
- Cada archivo SQL inicia con `SET NAMES utf8mb4;` para preservar acentos.
- Tablas principales: `rol`, `usuario`, `platillo`, `menu_dia`, `estado_pedido`,
  `transicion_estado`, `pedido`, `pedido_detalle`, `pedido_estado_historial`, `pago`,
  `notificacion`.
- Seeds: `002_seed_inicial.sql`, `003_seed_usuarios.sql` y `005_seed_demo.sql` (solo
  desarrollo).

### 2.5 Infraestructura, calidad y CI

| Elemento | Detalle |
|---|---|
| Control de versiones | Git + GitHub |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |
| Job backend | `npm ci`, `npm test`, `npm run typecheck`, `npm run build` |
| Job frontend | `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` |
| Job integración | MySQL 8.0 como service container + `npm run test:integration` |
| Auditoría | `npm audit --omit=dev --audit-level=high` en ambas capas |
| Dependencias | Dependabot (`.github/dependabot.yml`) |
| Pruebas | Vitest en ambas capas; integración real contra MySQL |
| Entornos | `.env` no versionado; `.env.example` como plantilla |

Comandos oficiales del proyecto:

- Backend: `npm.cmd run dev`, `npm.cmd test`, `npm.cmd run typecheck`,
  `npm.cmd run build`, `npm.cmd run migrate`, `npm.cmd run test:integration`.
- Frontend: `npm.cmd run dev`, `npm.cmd test`, `npm.cmd run typecheck`,
  `npm.cmd run lint`, `npm.cmd run build`.

### 2.6 Estructura del repositorio

```text
cafeITSH/
├── backend/              # API REST (Express + TypeScript, CommonJS)
│   ├── src/              # app, server, routes, controllers, services, middlewares, utils
│   └── tests/            # unitarias, integración y setup
├── frontend/             # SPA (React + Vite, ESM)
│   ├── src/              # pages por rol, components, lib, router
│   └── tests/            # Vitest + Testing Library
├── database/migrations/  # esquema, seeds y notificaciones (SQL)
├── specs/                # 001–010: spec, plan, research, data-model, contracts, tasks
├── Docs/                 # diseño, sprints, demo, QA y esta documentación
├── .specify/             # Spec Kit: constitución, plantillas, scripts y workflow
├── .github/              # CI, Dependabot, plantilla de PR y skills de speckit
└── AGENTS.md             # contexto y convenciones para agentes/IA
```

### 2.7 Decisiones y restricciones del proyecto

Tomadas de `.specify/memory/constitution.md`:

1. **TypeScript estricto de extremo a extremo** sobre Node.js LTS.
2. **Aplicación web única** React + Vite, organizada por rutas de rol.
3. **API REST simple** sobre Express, con capas mínimas.
4. **MySQL 8.0+** como fuente de verdad relacional, sin ORM.
5. **Seguridad no negociable**: JWT, autorización por rol, contraseñas hasheadas, secretos en
   variables de entorno y prohibición de almacenar datos de tarjetas.
6. **Flujo de pedidos anticipados y de mostrador** con estados y transiciones válidas.
7. **Validación y errores uniformes**: `{ error: { codigo, mensaje } }`, sin stack traces.
8. **Vitest y simplicidad del MVP**: pruebas de la lógica crítica y prohibición de
   dependencias innecesarias.

Otras decisiones relevantes:

- Pagos mediante una **pasarela simulada** (`PasarelaSimulada`) que emula la autorización y
  devuelve una referencia; no se almacenan datos de tarjeta.
- Notificaciones con canal **in-app** por defecto (aviso persistido y consultable) y canal
  externo opcional si se configura `NOTIFICATION_API_KEY`/`NOTIFICATION_API_URL`.
- Actualización en vivo por **polling** con TanStack Query, no WebSocket/SSE.
- La notificación de "pedido listo" se dispara por evento de dominio fuera de la ruta
  crítica: un fallo del canal no revierte el cambio de estado.

---

## 3. Uso de IA generativa

### 3.1 Enfoque: Spec-Driven Development con Spec Kit + GitHub Copilot

El repositorio está configurado para **GitHub Spec Kit** con integración de **GitHub
Copilot** (`.specify/init-options.json` declara `"ai": "copilot"` y la integración
`copilot`). La IA no se usó para "escribir el proyecto de una vez", sino para recorrer un
flujo por artefactos donde cada salida se revisa y se valida antes de avanzar:

```text
constitución → especificación → aclaraciones → plan → tareas → implementación → verificación
```

La carpeta `.github/skills/speckit-*/` contiene las habilidades que habilitan este flujo:
`speckit.specify`, `speckit.clarify`, `speckit.plan`, `speckit.tasks`, `speckit.implement`,
`speckit.analyze`, `speckit.checklist`, `speckit.constitution`, `speckit.converge` y
`speckit.taskstoissues`.

### 3.2 Flujo de trabajo por sprint

Documentado en `Docs/sprints.md`:

1. Definir la feature del sprint en `specs/00N-*/spec.md`.
2. Generar el plan con `/speckit.plan` (`plan.md`, `research.md`, `data-model.md`,
   `contracts/openapi.yaml`) y **revisarlo antes de continuar**.
3. Generar las tareas con `/speckit.tasks` (`tasks.md` con casillas).
4. Implementar siguiendo `tasks.md`, marcando cada tarea y manteniendo el contrato
   reconciliado con respuestas **camelCase** reales.
5. Ejecutar todas las verificaciones (`typecheck`, `test`, `lint`, `build`,
   `test:integration` cuando aplica).
6. Demo del sprint y actualización de `Docs/sprints.md`.

La IA participa en los pasos 1–4; los pasos 5–6 son de verificación y aceptación humana.

### 3.3 Artefactos generados y versionados

| Artefacto | Propósito | Ubicación |
|---|---|---|
| Constitución | Principios y restricciones no negociables | `.specify/memory/constitution.md` |
| Especificación | Qué se construye y por qué, con criterios de aceptación | `specs/00N-*/spec.md` |
| Plan | Cómo se construye y qué principios cumple | `specs/00N-*/plan.md` |
| Investigación | Decisiones técnicas y alternativas descartadas | `specs/00N-*/research.md` |
| Modelo de datos | Entidades, relaciones y migraciones | `specs/00N-*/data-model.md` |
| Contrato OpenAPI | Endpoints, esquemas y códigos HTTP | `specs/00N-*/contracts/openapi.yaml` |
| Tareas | Desglose ejecutable y trazable con casillas | `specs/00N-*/tasks.md` |
| Checklists | Verificación de requisitos por sprint | `specs/00N-*/checklists/` |
| Trazabilidad | Matriz requisito → prueba (Sprint 6) | `specs/010-quality-assurance/traceability.md` |
| Contexto de agentes | Convenciones, comandos y estado del repo | `AGENTS.md` |

Estos artefactos funcionan como **contrato entre la IA y el equipo**: la implementación debe
respetar el plan y el OpenAPI, y las desviaciones deben reconciliarse explícitamente.

### 3.4 Qué hace la IA y qué valida el equipo humano

| Actividad | IA generativa | Supervisión humana |
|---|---|---|
| Especificación | Borrador de historias, FRs y criterios | Aclarar requisitos con la patrocinadora y aprobar alcance |
| Plan técnico | Propuesta de arquitectura, dependencias y cumplimiento | Revisar el plan antes de generar tareas |
| Contrato | Borrador de OpenAPI y esquemas | Verificar camelCase, códigos HTTP y reglas de privacidad |
| Código | Implementación guiada por tareas | Revisar diffs, estilo y seguridad |
| Pruebas | Casos de prueba de lógica crítica | Ejecutar suites y validar contra MySQL real |
| Migraciones | Borradores SQL | Probar idempotencia y datos semilla |
| Documentación | Borradores de docs y quickstarts | Contrastar con la realidad del repositorio |

Reglas de uso:

- La **constitución** y `AGENTS.md` son contexto obligatorio para la IA.
- La IA no decide el alcance: cualquier funcionalidad fuera del MVP requiere aprobación.
- La IA no introduce dependencias nuevas sin justificación (principio VIII / §22).
- La IA no maneja secretos reales; solo variables de entorno de ejemplo.
- Ningún cambio generado se considera terminado hasta pasar las verificaciones.

### 3.5 Verificación aplicada a las salidas de IA

| Nivel | Herramienta | Qué detecta |
|---|---|---|
| Backend unitario | Vitest + mock de `../src/config/db` | Regresiones en auth, permisos, estados, pagos y totales |
| Backend integración | Vitest + `supertest` + MySQL 8 real | Fallos que los mocks no revelan (SQL, transacciones, migraciones) |
| Frontend | Vitest + Testing Library + jsdom | Comportamiento de páginas y componentes |
| Tipos | `tsc --noEmit` / `tsc -p tsconfig.json` | Inconsistencias de contrato y tipos |
| Estilo | ESLint (frontend) | Reglas de React y TypeScript |
| Build | `vite build` y `tsc -p tsconfig.build.json` | Errores de empaquetado y compilación |
| CI | GitHub Actions + MySQL service | Reproducibilidad en entorno limpio |
| Auditoría | `npm audit` | Vulnerabilidades de dependencias |

Además se aplican revisiones específicas del dominio, por ejemplo:

- `GET /pedidos/{id}` de un pedido ajeno responde **404**, no 403, para no revelar su
  existencia.
- Las transiciones de estado se validan contra `estado_pedido`/`transicion_estado`.
- El registro crea al cliente con rol `usuario` pero **no emite cookie**; el flujo es
  registro → login.

### 3.6 Límites y buenas prácticas

- **No se delega la aceptación**: la demo con la patrocinadora y la validación de criterios
  son humanas.
- **No se aceptan salidas sin verificación**: toda tarea se marca `[x]` solo después de
  pasar las pruebas y el typecheck.
- **No se versionan secretos**: `.env` está excluido; `.env.example` documenta las claves.
- **No se inventan contratos**: el OpenAPI se reconcilia con las respuestas reales
  (camelCase, códigos de error).
- **Trazabilidad**: los requisitos se vinculan a pruebas y a tareas; el Sprint 6 mantiene la
  matriz en `specs/010-quality-assurance/traceability.md`.
- **Documentación como memoria**: los artefactos y `AGENTS.md` permiten que la IA retome el
  contexto sin depender de la conversación.

### 3.7 Evidencia en el repositorio

| Evidencia | Archivo |
|---|---|
| Integración de IA configurada como Copilot | `.specify/init-options.json`, `.specify/integration.json` |
| Versión de Spec Kit | `1.1.4.dev0` (`.specify/`) |
| Habilidades del flujo speckit | `.github/skills/speckit-*/SKILL.md` |
| Plantillas y scripts del flujo | `.specify/templates/`, `.specify/scripts/powershell/`, `.specify/workflows/` |
| Primer comando de especificación | `Docs/spec-input.md:1` (`/speckit.specify ...`) |
| Ciclo por sprint | `Docs/sprints.md:11-19` |
| Declaración de desarrollo guiado por especificación | `AGENTS.md` |
| Principios usados como contexto | `.specify/memory/constitution.md` |
| Artefactos por sprint | `specs/001-*` a `specs/010-*` |

---

## 4. Mantenimiento de este documento

Fuentes de verdad para actualizarlo:

- Versiones de dependencias: `backend/package.json` y `frontend/package.json`.
- Runtime y base de datos en CI: `.github/workflows/ci.yml`.
- Principios y restricciones: `.specify/memory/constitution.md`.
- Flujo de trabajo: `Docs/sprints.md` y `AGENTS.md`.
- Configuración de IA: `.specify/init-options.json` y `.specify/integration.json`.

Procedimiento recomendado:

1. Al añadir o actualizar una dependencia, ajustar la tabla correspondiente y verificar que
   no contradiga la constitución.
2. Al cambiar el flujo de IA (herramienta, integración o skills), actualizar la sección 3 y
   la evidencia.
3. Mantener la fecha de elaboración al día y registrar cambios relevantes en el historial de
   Git.

> Nota: este documento describe la configuración y el uso documentado de IA generativa en el
> repositorio. No afirma qué modelo específico se usó en cada sesión ni reproduce prompts
> privados; la evidencia disponible son los artefactos versionados y la configuración de
> herramientas.
