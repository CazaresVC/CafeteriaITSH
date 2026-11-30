# Rediseño visual de vistas — Cafetería ITSH

## Objetivo

Modernizar exclusivamente la apariencia visual de las vistas actuales de Café ITSH, conservando intactos el comportamiento, la lógica de negocio y la arquitectura del sistema.

El trabajo consiste en mejorar estilos, composición, espaciado, tipografía, colores, iconografía y presentación responsive. **No se deben agregar, eliminar ni modificar funcionalidades.**

## 1. Restricciones obligatorias

Este rediseño es únicamente visual. Se deben conservar:

- La lógica de negocio y los flujos actuales.
- Los componentes y formularios funcionales, sus eventos y sus estados.
- Las validaciones actuales y sus mensajes.
- Las rutas, navegación, guards y permisos por rol.
- Los endpoints, peticiones HTTP, contratos API y manejo de respuestas.
- Los controladores, servicios, modelos y configuración del backend.
- La estructura, datos, relaciones y migraciones de la base de datos.
- Los procesos de autenticación, autorización, pedidos, cobros y preparación.
- Los nombres, identificadores y valores que utiliza la lógica actual.

**No modificar** archivos de backend, API, base de datos, autenticación, autorización ni lógica de negocio. No crear endpoints, rutas funcionales, acciones, estados, campos o procesos nuevos.

Se permite modificar CSS, estilos, clases, tokens visuales y marcado JSX/HTML únicamente cuando sea necesario para la presentación y sin alterar el comportamiento. Si un cambio visual exige modificar lógica o comportamiento, no realizarlo: documentarlo como fuera de alcance.

No ejecutar migraciones, seeds ni operaciones contra bases de datos. No realizar despliegues como parte de este trabajo.

## 2. Dirección visual

Aplicar una identidad visual moderna, elegante y cálida, inspirada en una cafetería premium, sin cambiar la estructura funcional existente.

| Elemento | Tratamiento visual |
|---|---|
| Verde principal | `#1E4632` para botones primarios, logotipo y elementos activos existentes |
| Verde claro | `#DCECE1` para fondos de elementos seleccionados y estados existentes |
| Fondo | `#F7F9F7` |
| Superficies | Blanco o blanco cálido |
| Texto principal | Verde muy oscuro o gris carbón, con contraste legible |
| Texto secundario | Gris medio, evitando tonos demasiado claros |
| Bordes | Neutros y discretos |
| Acentos | Dorado suave, solo decorativo y con moderación |
| Formas | Tarjetas y controles con esquinas redondeadas consistentes |
| Sombras | Suaves y discretas, sin exceso de elevación |

Mantener el sidebar izquierdo, la distribución por rol y la estructura general actual. No reorganizar la navegación ni cambiar los destinos de los elementos.

## 3. Reglas visuales globales

Aplicar de forma consistente en todas las vistas:

1. Mejorar jerarquía tipográfica entre títulos, subtítulos, etiquetas y contenido.
2. Dar más espacio interior a tarjetas y formularios, sin ocultar controles ni contenido.
3. Alinear títulos, acciones, tablas y tarjetas.
4. Usar bordes suaves y sombras ligeras para separar superficies.
5. Mantener tamaños de botones y campos coherentes.
6. Mejorar contraste, legibilidad y estados de foco visibles.
7. Aplicar transiciones breves únicamente a efectos visuales, sin retrasar ni alterar acciones.
8. Mantener los estados actuales de carga, error, éxito, vacío y deshabilitado; solo mejorar su presentación.
9. Adaptar visualmente las pantallas a escritorio, tablet y móvil sin eliminar controles.
10. Conservar textos, etiquetas y datos existentes, salvo ajustes de presentación que no cambien su significado.

### Botones

| Tipo existente | Apariencia |
|---|---|
| Primario | Fondo verde principal y texto blanco |
| Secundario | Fondo claro, borde verde y texto verde |
| Neutro | Fondo blanco o transparente, borde neutro |
| Destructivo | Mantener la acción y aplicar borde/texto rojo si ya corresponde |
| Deshabilitado | Apariencia gris con contraste suficiente |

No cambiar qué botón aparece, cuándo se habilita ni qué acción ejecuta.

### Estados y etiquetas

Conservar exactamente los estados que ya maneja el sistema. Mejorar únicamente su representación visual mediante chips discretos:

- Estados positivos o disponibles: verde claro.
- Estados cancelados o de error: rojo claro.
- Estados neutros o inactivos: gris claro.
- Estados pendientes o en proceso: utilizar el tratamiento visual actual, con mayor legibilidad.

No crear estados nuevos ni cambiar transiciones.

## 4. Navegación por rol

Conservar exactamente los elementos de navegación y permisos actuales:

| Rol | Navegación actual |
|---|---|
| Cliente | Menú · Mis pedidos |
| Cajero | Inicio · Capturar pedido · Pedidos listos |
| Cocinero | Pedidos |
| Administrador | Inicio · Usuarios · Platillos · Menú |

Mantener el sidebar, logotipo, identificación del usuario y opción de cerrar sesión como están implementados. Se permite mejorar tamaños, alineación, espaciado, iconos y resaltado del elemento activo, sin cambiar rutas ni permisos.

## 5. Vistas a rediseñar

### 5.1 Inicio de sesión

Mejorar visualmente la tarjeta de acceso:

- Presentar el logotipo y el nombre Cafetería ITSH con mejor jerarquía.
- Usar una composición limpia, centrada y adaptable.
- Mejorar estilos de campos, etiquetas, bordes y botones.
- Mantener los campos, validaciones, mensajes, envío y navegación actuales.
- Conservar el comportamiento actual de contraseña; no agregar controles nuevos.

### 5.2 Registro

- Mantener los campos y el orden funcional actuales.
- Mejorar la distribución, separación y legibilidad del formulario.
- Dar estilo consistente al checkbox de consentimiento y al enlace existente al Aviso de Privacidad.
- Conservar las validaciones y condiciones actuales para registrarse.
- No agregar campos, pasos, resúmenes, consentimientos ni reglas nuevas.

### 5.3 Cliente: Menú del día

- Mejorar la presentación del encabezado y del contenido del menú.
- Dar uniformidad a las tarjetas de platillos, precios, descripciones e imágenes existentes.
- Mejorar el estado vacío actual sin añadir acciones nuevas.
- Mantener intactos los datos, filtros, acciones y proceso de pedido.

### 5.4 Cliente: Mis pedidos

- Mejorar la jerarquía visual de cada pedido.
- Diferenciar visualmente folio, fecha, importe y estado.
- Utilizar chips para los estados existentes.
- Conservar el contenido, orden, filtros, navegación y acciones actuales.
- No agregar vistas de detalle ni comportamientos que no existan actualmente.

### 5.5 Aviso de privacidad

- Mantener la ruta pública y el contenido del Aviso de Privacidad ya implementados.
- Mejorar tipografía, ancho de lectura, encabezados, listas, separación y presentación en móvil.
- Mantener visibles los datos pendientes tal como están documentados; no inventar responsable, domicilio ni contacto.
- No convertir esta pantalla informativa en un panel de administración de datos personales.

**Fuera de alcance:** no crear funciones de revocación de consentimiento, exportación de datos, anonimización de cuentas ni eliminación de información.

### 5.6 Cajero

**Inicio y captura de pedidos**

- Mejorar la presentación de tarjetas, buscadores, productos y resumen del pedido.
- Dar jerarquía visual a los totales y acciones existentes.
- Mantener exactamente el flujo actual de captura, modificación y cobro.

**Pedidos listos**

- Mejorar la lectura de folio, hora, cliente, productos y estado.
- Dar mayor claridad visual al botón de acción existente.
- No agregar contadores, acciones ni cambios automáticos de estado si no existen actualmente.

### 5.7 Cocinero

- Mejorar la distribución de las tarjetas de pedidos.
- Diferenciar visualmente folio, tiempo, productos y estado.
- Hacer más visible el botón de acción que ya existe.
- Conservar la actualización, consulta y transición de estados actuales.
- No agregar temporizadores, indicadores en tiempo real ni reglas nuevas.

### 5.8 Administrador: Usuarios

- Mejorar la presentación de la tabla o listado.
- Alinear nombre, correo, rol y estado.
- Aplicar estilos consistentes a las acciones existentes.
- Mantener formularios, permisos, validaciones y operaciones actuales.
- No agregar roles, campos ni acciones nuevas.

### 5.9 Administrador: Platillos

- Mejorar la presentación del listado, buscador, filtros y formulario existentes.
- Dar uniformidad visual a categorías, estados y acciones.
- Mejorar la distribución del formulario sin cambiar su comportamiento.
- Conservar las operaciones actuales de crear, editar y desactivar.
- No agregar campos, filtros ni confirmaciones funcionales nuevas.

### 5.10 Administrador: Menú

- Mejorar visualmente la organización de los elementos que ya existen.
- Mantener la selección, publicación, edición y demás acciones actuales sin cambios.
- No agregar reglas ni pasos al proceso de publicación.

## 6. Responsive y accesibilidad visual

- Mantener todas las funciones disponibles en escritorio, tablet y móvil.
- Evitar desbordamientos horizontales y contenido cortado.
- Adaptar tablas y tarjetas sin eliminar información.
- Mantener contraste suficiente entre texto y fondo.
- Hacer visibles los estados de foco del teclado.
- No depender únicamente del color para comunicar estados.
- Respetar etiquetas y atributos accesibles existentes; no eliminar nombres accesibles.

## 7. Archivos y alcance de modificación

Priorizar archivos de estilos y componentes visuales del frontend.

Antes de editar, inspeccionar la estructura real del proyecto e identificar dónde se definen los estilos. No asumir nombres de archivos ni crear una arquitectura nueva innecesaria.

No modificar:

- `backend/**`
- Configuración de base de datos o migraciones.
- Endpoints, servicios, controladores o modelos.
- Autenticación, autorización o permisos.
- Contratos API ni clientes HTTP.
- Rutas o guards funcionales.
- Validaciones o esquemas.
- Pruebas de lógica de negocio.

Si un archivo contiene lógica y presentación mezcladas, limitar los cambios a clases, estilos y estructura visual estrictamente necesaria. No refactorizar la lógica durante este trabajo.

## 8. Verificaciones obligatorias

Al finalizar:

1. Ejecutar lint, pruebas, typecheck y build del frontend con los comandos existentes en el proyecto.
2. Comparar el comportamiento de cada pantalla antes y después.
3. Verificar inicio de sesión, registro, navegación por rol y acciones existentes sin cambiar sus resultados.
4. Confirmar que no se modificaron archivos del backend, base de datos, API, autenticación ni permisos.
5. Revisar `git diff` para detectar cambios accidentales de lógica.
6. Ejecutar `git diff --check`.
7. Informar archivos modificados, verificaciones ejecutadas y cualquier limitación.

Si alguna prueba requiere una base de datos o genera escrituras, no ejecutarla sin autorización específica. No utilizar producción para pruebas.

## 9. Criterios de aceptación

El rediseño se considera terminado únicamente si:

- Todas las vistas acordadas tienen una apariencia visual uniforme y profesional.
- Se conserva la paleta verde, crema y blanco cálido.
- Se mantiene la navegación y distribución actual por rol.
- Todos los botones, formularios y acciones conservan su comportamiento original.
- No se agregaron ni eliminaron funcionalidades.
- No se modificaron API, backend, base de datos, autenticación, permisos ni reglas de negocio.
- Las pantallas son utilizables en escritorio, tablet y móvil.
- Las verificaciones del frontend terminan correctamente o sus fallos quedan documentados.

## 10. Instrucción final

**Realiza exclusivamente un rediseño visual del frontend de Cafetería ITSH. No cambies la lógica, funcionalidades, flujos, validaciones, rutas, permisos, API, backend ni base de datos. No inventes funciones nuevas ni aproveches el trabajo para refactorizar. Si una mejora requiere cambiar el comportamiento, omítela y repórtala como fuera de alcance. Primero inspecciona el proyecto, presenta el plan de archivos visuales que modificarás y espera aprobación antes de editar. No realices migraciones, seeds ni despliegues.**
