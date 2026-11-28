# Diseño de vistas: Cafetería ITSH

Diseño de las vistas con el **sistema actual sin cambios**: misma paleta, mismas formas, mismo sidebar y misma estructura por rol. Solo se pule el acabado y se suma la pantalla de Privacidad.

---

## 1. Sistema (sin cambios)

| Elemento | Valor |
|---|---|
| Verde principal | `#1E4632` (botón primario, logo, ítem seleccionado) |
| Verde claro | `#DCECE1` (ítem activo, chips, banners) |
| Fondo | `#F7F9F7` (crema) |
| Rojo | El que ya usas para cancelar y deshabilitar |
| Layout | Sidebar izquierdo (logo, ítems, usuario, "Cerrar sesión") y contenido a la derecha |
| Formas | Tarjetas blancas, esquinas redondeadas; botones y campos redondeados; chips tipo píldora |
| Ilustración | Taza de café y estados vacíos con taza |

### Pulido de acabado (todas las vistas)

1. **Título real** en la cabecera de cada pantalla; el subtítulo solo si aporta.
2. **Más aire** en tarjetas y entre secciones.
3. **Sombra suave** en tarjetas, además del borde claro.
4. **Botones destructivos con borde rojo** y fondo blanco. El rojo relleno queda solo en el botón final de un diálogo de confirmación.
5. **Texto secundario legible** (evitar gris muy claro y pequeño).
6. **Foco visible** y transiciones cortas (150 ms).
7. **Skeletons** al cargar y aviso breve de éxito o error tras cada acción.

### Botones

| Tipo | Apariencia |
|---|---|
| Primario | Relleno verde, texto blanco |
| Secundario | Borde verde, fondo blanco |
| Fantasma | Borde gris, texto gris |
| Peligro | Borde y texto rojo, fondo blanco |
| Peligro relleno | Solo en diálogos de confirmación |
| Deshabilitado | Gris |

### Chips de estado

| Estado | Estilo |
|---|---|
| Entregado, Activo, Listo | Verde claro con texto verde |
| Cancelado | Rojo claro con texto rojo |
| Inactivo | Gris claro |

---

## 2. Navegación

| Rol | Menú lateral |
|---|---|
| Cliente | Menú · Mis pedidos |
| Cajero | Inicio · Capturar pedido · Pedidos listos (con contador) |
| Cocinero | Pedidos |
| Administrador | Inicio · Usuarios · Platillos · Menú |

- **Privacidad** vive en el menú del avatar, junto a "Cerrar sesión".
- El ítem de Platillos usa un ícono de cubiertos (en lugar del actual, que parece wifi).

---

## 3. Vistas

### 3.1 Inicio de sesión

```
        ┌──────────────────────────┐
        │ ▔▔▔▔▔▔▔▔ (barra verde)   │
        │ ☕  Iniciar sesión        │
        │ Cafetería ITSH — Pedidos │
        │ Correo electrónico       │
        │ [                      ] │
        │ Contraseña            👁  │
        │ [                      ] │
        │ [      Ingresar       ]  │
        │ ¿No tienes cuenta?       │
        └──────────────────────────┘
```

- Ícono de taza junto al título.
- Ver/ocultar contraseña.
- El botón muestra "Ingresando…" mientras carga.

### 3.2 Registro

```
┌──────────────────────────────┐
│ Crear cuenta de cliente      │
│ Para alumnos y docentes      │
│ Nombre              [      ] │
│ Correo electrónico  [      ] │
│ Contraseña        👁 [      ] │
│ Mínimo 8 caracteres          │
│ ☑ Acepto el Aviso de         │
│   Privacidad v1.0            │
│ ▸ Ver resumen del Aviso      │
│ ┌──────────────────────────┐ │
│ │ Usamos tus datos solo... │ │
│ └──────────────────────────┘ │
│ [       Registrarme       ]  │
│ ¿Ya tienes cuenta? Inicia…   │
└──────────────────────────────┘
```

- Texto de la casilla: "Acepto el **Aviso de Privacidad v1.0**".
- Resumen desplegable (uso de datos y derechos). Sin casillas promocionales.
- El hint "Mínimo 8 caracteres" se pone rojo si no se cumple.
- "Registrarme" deshabilitado hasta aceptar el aviso.
- Responsable del Aviso: "por definir" mientras no haya dato oficial.

### 3.3 Cliente: Menú del día

```
Menú
Pedidos anticipados
┌ ☕ ¡Buen día! Tu café, en buenas manos ┐
│   Estos son los platillos publicados   │
└────────────────────────────────────────┘
Menú del día
┌────────────────────────────────────────┐
│                  ☕                     │
│     Aún no hay platillos publicados    │
│   El menú del día se publicará pronto  │
│          [ Ver mis pedidos ]           │
└────────────────────────────────────────┘
```

- Banner y tarjetas sin cambios.
- El estado vacío suma el botón secundario **Ver mis pedidos**.

### 3.4 Cliente: Mis pedidos

```
Mis pedidos
Tus pedidos anticipados
┌ ITS-20261104-4729             [Entregado] ┐
│ 4 nov 2026, 7:40 a.m.                     │
│ Recogido                          $55.00  │
└───────────────────────────────────────────┘
┌ ITS-20261104-1585             [Cancelado] ┐
│ 4 nov 2026, 7:38 a.m.                     │
│ No recogido                       $55.00  │
└───────────────────────────────────────────┘
```

- La cabecera dice "Mis pedidos" (hoy dice "Menú").
- Fechas en lenguaje natural en lugar de "ANTICIPADO" y "23:59".
- Un pedido pendiente muestra "Recoger hoy antes de 11:59 p.m.".
- Cada tarjeta abre el detalle del pedido.

### 3.5 Cliente: Privacidad (pantalla nueva)

Se construye con tarjetas, chips y botones existentes.

```
Privacidad y datos
Controla tus datos personales

┌ Consentimiento ───────────────────────────┐
│ [Aceptado · v1.0]   28 nov 2026           │
│ Autorizas el tratamiento de tus datos     │
│ según el Aviso de Privacidad.             │
│ Responsable del Aviso: por definir        │
│                [ Revocar consentimiento ] │
└───────────────────────────────────────────┘

┌ Exportar mis datos ───────────────────────┐
│ Descarga una copia de tu información.     │
│ [ Descargar mis datos ]                   │
│ Resumen: (Perfil)(3 pedidos)(1 consent.)  │
└───────────────────────────────────────────┘

┌ Anonimizar cuenta (borde rojo suave) ─────┐
│ Esta acción es irreversible. Se desactiva │
│ tu acceso y se cierra tu sesión.          │
│ [ Anonimizar mi cuenta ]  (borde rojo)    │
└───────────────────────────────────────────┘
```

- **Acceso:** menú del avatar, opción "Privacidad".
- **Consentimiento:** chip verde si está aceptado, gris si está revocado. El botón cambia entre "Aceptar v1.0" y "Revocar".
- **Exportar:** botón verde primario; al terminar solo se muestra un resumen en chips, nunca el contenido.
- **Anonimizar:** tarjeta separada al final.

**Diálogo de confirmación** (Revocar y Anonimizar):

```
┌─────────────────────────────────┐
│ ¿Anonimizar tu cuenta?          │
│ Es irreversible y cerrará       │
│ tu sesión.                      │
│  [ Cancelar ]  [ Anonimizar ]   │
└─────────────────────────────────┘
```

"Cancelar" es fantasma; "Anonimizar" es rojo relleno (único lugar donde se usa).

### 3.6 Cajero

**Inicio**

```
Cafetería ITSH · Caja
sábado, 28 de noviembre
┌ + Capturar pedido ──┐ ┌ ▢ Entregas ─────────┐
│ Busca productos...  │ │ Revisa los pedidos  │
│ [  Nuevo pedido  ]  │ │ Ver pedidos listos >│
└─────────────────────┘ └─────────────────────┘
┌ ¡Buen día! Tu café, en buenas manos. ───────┐
└─────────────────────────────────────────────┘
```

- Estructura actual intacta.
- El sidebar muestra un **contador verde** junto a "Pedidos listos" cuando hay pendientes.
- Sin platillos publicados, el estado vacío agrega: "Pide al administrador que publique el menú del día".

**Pedidos listos**

```
Pedidos listos                     2 pendiente(s)
┌ Pedido #012                          [Listo] ┐
│ 4:12 p.m. · Ana López                        │
│ 2x Gordita de frijol · 1x Café de olla       │
│ [        Marcar como entregado        ]      │
└──────────────────────────────────────────────┘
```

- Tarjeta con folio, hora, cliente y un solo botón de acción.
- Estado vacío: *¡Todo está al día!*

### 3.7 Cocinero

```
Cocina · Tablero de pedidos          3 activo(s)
Actualizado hace 3 s
┌ ITS-4733                      hace 1 min ┐
│ [Nuevo]                                  │
│ 2x Gordita de chicharrón                 │
│ [      Empezar a preparar      ]         │
└──────────────────────────────────────────┘
┌ ITS-4731                     hace 11 min ┐  (rojo desde 10 min)
│ [En preparación]                         │
│ 2x Gordita de frijol · 1x Café de olla   │
│ [       Marcar como listo       ]        │
└──────────────────────────────────────────┘
```

- Misma lista de tarjetas.
- Tiempo de espera en texto discreto; pasa a rojo desde los 10 minutos.
- "Actualizado hace X s" en la cabecera.

### 3.8 Administrador: Usuarios

```
Usuarios operativos                 [+ Nuevo usuario]
┌ Usuarios ─────────────────────────────────┐
│ NOMBRE              ROL        ESTADO     │
│ Cajero Mostrador    [Cajero]   [Activo]   │
│ cajero@cafeitsh.local                     │
│ [Editar] [Deshabilitar]  (borde rojo)     │
│ ───────────────────────────────────────── │
│ Cocinero            [Cocinero] [Activo]   │
│ [Editar] [Deshabilitar]                   │
└───────────────────────────────────────────┘
```

- "Deshabilitar" pasa de rojo relleno a borde rojo con fondo blanco.
- Filas más espaciadas.

### 3.9 Administrador: Platillos

```
Platillos
┌ Nuevo platillo                 + Mostrar formulario ┐
└─────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────┐
│ [ Buscar platillo...                              ] │
│ (Todas) (Bebida) (Comida)                           │
│ NOMBRE              CATEGORÍA  ESTADO               │
│ Agua de horchata    [Bebida]   [Activo] [Editar] [Desactivar] │
│ Café de olla        [Bebida]   [Activo] [Editar] [Desactivar] │
└─────────────────────────────────────────────────────┘
```

- El formulario "Nuevo platillo" queda en una tarjeta plegable, para ver la lista sin hacer scroll.
- "Desactivar" con borde rojo.
- **Confirmación al desactivar:** "¿Desactivar 'Café de olla'? Dejará de estar disponible al armar el menú del día." con "Cancelar" y "Desactivar" (rojo relleno).
- Inicio y Menú del día se mantienen sin cambios.

---

## 4. Resumen de cambios

| Pantalla | Cambio |
|---|---|
| Todas | Título real, más espacio, sombra suave, foco visible |
| Login | Ícono de taza, ver/ocultar contraseña, estado de carga |
| Registro | "Aviso de Privacidad v1.0", resumen desplegable, botón deshabilitado hasta aceptar |
| Menú cliente | Botón "Ver mis pedidos" en el estado vacío |
| Mis pedidos | Título correcto, fechas legibles, detalle del pedido |
| Cajero | Contador en "Pedidos listos" |
| Cocinero | Tiempo de espera y "Actualizado hace X s" |
| Admin | Borde rojo en acciones destructivas, ícono de cubiertos, formulario plegable |
| Privacidad | Pantalla nueva con componentes existentes |
