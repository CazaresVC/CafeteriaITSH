---
name: Cafetería ITSH
colors:
  background: '#F7F9F7'
  on-background: '#17231C'
  surface: '#F7F9F7'
  surface-dim: '#E6EFE8'
  surface-bright: '#FFFFFF'
  surface-container-lowest: '#FFFFFF'
  surface-container-low: '#F7F9F7'
  surface-container: '#EFF4EF'
  surface-container-high: '#E6EFE8'
  surface-container-highest: '#DCECE1'
  on-surface: '#17231C'
  on-surface-variant: '#4A5C51'
  outline: '#9AAFA1'
  outline-variant: '#DCE5DD'
  primary: '#1E4632'
  on-primary: '#FFFFFF'
  primary-container: '#DCECE1'
  on-primary-container: '#1E4632'
  secondary: '#C9962E'
  on-secondary: '#17231C'
  secondary-container: '#F4E7C7'
  on-secondary-container: '#5A4210'
  tertiary: '#4E7E61'
  on-tertiary: '#FFFFFF'
  tertiary-container: '#E4F0E8'
  on-tertiary-container: '#1E4632'
  error: '#B4322B'
  on-error: '#FFFFFF'
  error-container: '#FBE6E3'
  on-error-container: '#8A2A24'
  status-pending: '#FFF4D6'
  status-pending-text: '#7A5700'
  status-pending-border: '#E8C66A'
  status-paid: '#DCECE1'
  status-paid-text: '#1E4632'
  status-paid-border: '#A7CDB5'
  status-preparing: '#E4F0F8'
  status-preparing-text: '#1F506E'
  status-preparing-border: '#A7CCE3'
  status-ready: '#E3F0E7'
  status-ready-text: '#1B5E3A'
  status-ready-border: '#A5CFB4'
  status-delivered: '#EDECF2'
  status-delivered-text: '#464653'
  status-delivered-border: '#C8C8D4'
  status-cancelled: '#FBE6E3'
  status-cancelled-text: '#8A2A24'
  status-cancelled-border: '#E7A9A3'
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  title:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: 0
  body:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0
  label:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  stat:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  tap-target: 44px
---

## Brand & Style

Identidad verde institucional, cálida y sobria para el Sistema de Pedidos
Anticipados de la Cafetería del Instituto Tecnológico Superior de Huauchinango.
La prioridad es la **legibilidad y rapidez**: el personal y los usuarios operan
en horarios de receso con pocos segundos por interacción y, con frecuencia,
desde un teléfono.

La atmósfera combina superficies claras y planas con verde institucional para
toda acción principal y un acento dorado muy contenido para detalles de marca.
Sin gradientes: la jerarquía se construye con tamaño, peso, espacio y color.

## Colors

- **Verde institucional** (#1E4632): color primario. Botones principales,
  enlaces activos, foco y estados seleccionados. Nunca se usa como fondo grande.
- **Verde claro** (#DCECE1): superficie de acento, contenedores primarios y
  estado `Pagado`.
- **Fondo** (#F7F9F7): fondo de la aplicación. Las tarjetas son blancas
  (#FFFFFF) para máximo contraste.
- **Dorado** (#C9962E): acento de marca en detalles pequenos, nunca en textos
  largos ni en acciones principales.
- **Tinta** (#17231C): texto principal; **Verde grisáceo** (#4A5C51): texto
  secundario.
- Estados de pedido en **chips suaves** (fondo claro, borde y texto acentuados):
  Pendiente, Pagado, En preparación, Listo, Entregado y Cancelado. El significado
  no depende solo del color: siempre se muestra la etiqueta textual.

## Typography

**Plus Jakarta Sans** (700/800) para títulos, cifras y totales; **Inter**
(400/500/600) para cuerpo, tablas y etiquetas. En cocina y caja los números
(cantidades, totales, folios) usan 20px o más con peso 700/800 y `tabular-nums`
para leerse de un vistazo.

## Layout & Spacing

Ritmo de 8px. Móvil-first con navegación inferior o barra superior según el
rol; escritorio con disposición de tarjetas en grid y paneles laterales para
caja y cocina. Área táctil mínima de 44px. Las pantallas de caja y cocina
priorizan densidad controlada: filas altas (56px+), contraste alto y CTA
visibles sin ocultar información.

Padding operativo: `p-4` en móvil y componentes densos; `p-6` en escritorio y
secciones generales. Los grids de tarjetas empiezan en una columna, pasan a dos
en `sm` y a tres solo en `xl`.

## Shapes

Tarjetas y modales con `rounded-xl`, botones y campos con `rounded-md`, chips con
forma pill. Botones con altura de 44-48px. Sombras sutiles y bordes
`outline-variant`; sin gradientes decorativos.

## Components

- **Buttons**: primario verde sólido con texto blanco; secundario con borde
  verde y fondo blanco; ghost para acciones de baja jerarquía; danger para
  acciones destructivas. Deshabilitado en gris con contraste legible.
- **Cards**: fondo blanco, borde 1px `outline-variant`, sombra suave. Platillo =
  nombre + descripción corta + precio en peso 700 + control de cantidad.
- **Status badges**: chip suave con fondo, borde y texto por estado; etiqueta
  textual siempre visible.
- **Inputs**: fondo blanco, borde 1px, foco verde de 2px con offset, etiqueta
  siempre visible arriba, mensaje de error en línea en color error.
- **Tables**: encabezado en `surface-container`, filas alternas sutiles,
  números alineados a la derecha en peso 700 y `tabular-nums`.
- **Kitchen/Cashier panels**: tarjetas de pedido con folio grande, tiempo
  transcurrido y CTA de acción claro ("Iniciar preparación", "Marcar listo").
- **Focus**: todo elemento interactivo conserva un anillo visible de 2px en
  verde primario; nunca se elimina sin reemplazo equivalente.
