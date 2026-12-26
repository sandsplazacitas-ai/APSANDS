# Sands Plaza Spa · Guía de instalación

Pasos en orden. No necesitas programar.

## PASO 1 · Crear el proyecto en Supabase
1. Entra a https://supabase.com e inicia sesión.
2. Presiona **New project**, ponle un nombre (por ejemplo "sands-plaza"), crea una contraseña de base de datos (guárdala) y elige la región más cercana. Espera unos minutos a que termine.

## PASO 2 · Crear todas las tablas con un solo pegado
1. En el menú izquierdo de Supabase abre **SQL Editor**.
2. Presiona **New query**.
3. Abre el archivo `supabase/1_schema.sql`, copia TODO su contenido, pégalo y presiona **Run**.
4. Debe decir "Success". Con esto queda creado todo, incluida la carpeta de fotos. No tienes que crear nada más.

## PASO 3 · Crear tu usuario
1. Menú izquierdo: **Authentication** → **Users** → **Add user** → **Create new user**.
2. Escribe tu correo y una contraseña. Marca **Auto Confirm User** si aparece.
3. Presiona **Create user**.

## PASO 4 · Convertirte en administrador
1. Abre `supabase/2_hacer_administrador.sql`.
2. Cambia `PON-AQUI-TU-CORREO@ejemplo.com` por el correo que acabas de crear (deja las comillas).
3. Cópialo en **SQL Editor → New query** y presiona **Run**.

## PASO 5 · Revisar el registro de usuarios (NO desactivar)
En **Authentication → Sign In / Providers → Email** deja ACTIVADO **Allow new users to sign up** (el botón "Crear usuario" del software lo necesita) y desactiva **Confirm email**. Es seguro: toda cuenta nueva queda inactiva y no ve ningún dato hasta que un administrador la activa.

## PASO 6 · Copiar las dos llaves de conexión
En **Project Settings (engranaje) → API** copia:
- **Project URL**
- **anon public** (también llamada Publishable key)

## PASO 7 · Poner las llaves
**En tu computadora (solo para probar):** copia `.env.example` como `.env` y pega las dos llaves:
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```
Luego `npm install` y `npm run dev`.

**En Netlify:** ver Paso 8. No se escribe ninguna llave dentro del código.

## PASO 8 · Publicar en Netlify
1. Sube esta carpeta a un repositorio de GitHub y en Netlify elige **Add new site → Import an existing project**. Netlify lee `netlify.toml` solo.
2. Antes de desplegar, en **Site configuration → Environment variables** agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con tus valores.
3. Presiona **Deploy**. Si agregas las variables después, ve a **Deploys → Trigger deploy** para que las tome.

## Crear más usuarios
Entra al software como administrador → **Usuarios** → **Crear usuario** (nombre, correo, contraseña y rol). También puedes activar, desactivar o cambiar el rol desde ahí.

## Fotos
No debes crear nada: el Paso 2 crea la carpeta de fotos llamada `fotos` (pública). Si prefieres verla: **Storage → fotos**.

## Cosas que conviene saber
- Todos los datos viven en una sola fila; si dos personas guardan al mismo tiempo, gana la última.
- Los roles limitan lo que se ve, no lo que se puede escribir en la base de datos.
- Las fotos son públicas por enlace (quien tenga el enlace exacto la ve).
- Crear usuarios desde el software usa el registro de Supabase: si en tu proyecto exige confirmar el correo, desactiva **Confirm email** en Authentication → Sign In / Providers → Email.
- Este paquete no se pudo compilar aquí (sin internet). Si `npm run build` da error, envíalo.

---
## Actualización (nov 2026)
1. **Vuelve a pegar `supabase/1_schema.sql`** en el SQL Editor y pulsa Run (se puede repetir sin problema). Crea el bucket privado `historias` (fotos de historia estética). No crees nada a mano.
2. Sube estos archivos a GitHub (reemplaza todo; borra el viejo `supabase/schema.sql`). Netlify se actualiza solo.
3. **QR de pago:** está en `public/qr-pago.png` (Banco Económico, vence 28/Nov/2028). Para cambiarlo, reemplaza ese archivo con el nuevo QR (mismo nombre).
4. **Confirmación del pago QR:** el cajero ve el QR con el monto, el cliente paga, el cajero revisa en su app del banco, marca "Ya vi el pago" y (opcional) anota la referencia. Recién entonces se habilita "Confirmar".
5. **Campanita:** todos los avisos (cumpleaños, citas a 1 día y 6 horas) salen ahí con texto editable y un botón que abre WhatsApp para que ustedes envíen el mensaje.

## Venta de paquetes en un solo flujo
Cobro (un pago o dos, sin descuentos) → Agenda de sesiones → Finalizar cobro (cobrar el saldo o dejarlo pendiente). Si se vende o cobra algo después de cerrar la caja, el cierre se reabre solo y hay que contar y cerrar de nuevo.

## Agenda, camillas y cobro (nov 2026)
- Agenda con calendario mensual (número de citas por día) y fecha con selector; las horas ocupadas de la camilla elegida no se pueden escoger.
- Camillas conectadas con la agenda: Agendada → En sesión → Por cobrar → Cobrada. "Cobrar ahora" abre la caja con cliente y servicio listos.
- En el cobro se eligen: quién vendió, quién atendió cada servicio y quién cobra (queda en el Excel).
- Lupa de búsqueda en servicios/productos, clientes, inventario, compras y al agendar.

## Rendimiento (antes "Reportes")
Vista mensual y anual: ingresos vs meta, comparación con el periodo anterior, servicios más vendidos, servicios sin ventas para promover, gráfico de 12 meses con la meta de cada mes. En "Metas y planilla 2026" se escribe lo ingresado por mes en 2026 y el % de crecimiento (30 por defecto); desde 2027 la meta de cada mes es la planilla + ese %.

## Compras y gastos
Botón "Compras" en el menú: registra gastos del día y compras de inventario (suman al stock). Los gastos pagados en efectivo de caja se restan del efectivo esperado en el Cierre de caja; todos restan del balance en Rendimiento. Solo administración puede quitar un gasto.

## Planilla 2026, gastos de caja y compras de la propietaria
- **Volver a pegar `supabase/1_schema.sql`** en Supabase (SQL Editor → Run): crea la tabla `owner_data`, que solo el administrador puede leer. Ahí se guardan las compras.
- "Gastos de caja": los registra y ve todo el personal. "Compras": solo administración, y además pide una clave propia (se crea la primera vez; se vuelve a pedir tras 10 minutos).
- Los ingresos y gastos de caja de enero a octubre de 2026 vienen cargados desde la planilla (en Rendimiento). La meta 2027 se calcula con ese total + 30% (editable).
- "Borrar datos de ejemplo" está en Usuarios.

## Importar clientes
En Historia estética (administración): "Importar clientes (Excel)". Columnas: Nombre, Apellido, Teléfono, Carnet, Cumpleaños, Primera visita, Última visita, Último servicio. No duplica a quien ya existe (mismo teléfono o mismo nombre). El archivo de clientes no va dentro del proyecto para no exponer datos personales.

## Una venta, un vendedor
Cada venta tiene un solo vendedor (o "SPA (retención)") que no cambia hasta terminar de pagar. El segundo pago se registra en la misma venta desde "Saldos por cobrar" (Caja) y entra al cierre del día en que se cobra. En paquetes, cada sesión guarda quién la atendió (Camillas → "Atiende…").

## Reservas y cierre separado
- Al agendar: anticipo mínimo Bs 500 = reserva (vale 30 días, la administradora puede cambiar el plazo). Con menos no hay reserva: se cobra solo como consulta (Bs 100).
- Al cobrar la cita, el anticipo se descuenta del total y queda registrado el día en que se pagó.
- El cierre de caja separa: cobrado de las ventas de hoy, cobros de saldos de otros días y anticipos de reservas.
- Una venta cuenta como ingreso en el mes de su fecha; el cobro del saldo después no es una venta nueva.

## Recuperar contraseña
En el ingreso hay "¿Olvidaste tu contraseña?": envía un enlace al correo para crear una contraseña nueva.
En Supabase: Authentication → URL Configuration → Site URL = https://apsands.netlify.app y agrega la misma dirección en Redirect URLs.

## Personal de ventas y atención
En Usuarios y roles (solo administradora): panel "Personal de ventas y atención" para quitar a las personas de ejemplo y agregar las reales (vendedores y operarios con cargo). "SPA (retención)" es fija. Las ventas ya registradas conservan el nombre.

## Servicios y precios
En Usuarios y roles → "Servicios y precios" (administradora): cambiar precio, quitar/restaurar y agregar servicios nuevos (nombre, precio, grupo, sesiones si es paquete). Lo vendido antes no cambia.

## Caja en blanco / Solo venta
- Si el cliente seleccionado ya no existe (por ejemplo tras borrar los datos de ejemplo y recargar), Caja elige uno automáticamente en vez de quedar en blanco.
- Botón "Solo venta (sin cliente)" en el ticket: vende sin registrar clienta (usa "Cliente de mostrador").

## Personal unificado
Una sola lista de personal (Usuarios y roles → Personal): cada persona puede ser a la vez quien vende, quien atiende y quien cobra. "SPA (retención)" queda fija como vendedor.

## Datos de ejemplo
Se quitó el botón "Borrar datos de ejemplo". Al importar clientes por primera vez, el sistema borra solo los datos de demostración y deja los clientes importados.

## Flujo de venta por pasos
Pedido (clienta obligatoria, Registró, Atendió, Vendió) → Cobro (efectivo, QR, tarjeta, factura) → Satisfacción (caritas y comentario) → Próxima cita.
Toda venta lleva el nombre de la clienta; si no existe, se registra desde Caja ("Registrar clienta nueva"). En Historia estética se puede editar o completar los datos; solo el nombre es obligatorio.

## Inventario con clave
En Inventario, la administradora puede editar nombre, marca, precio, vencimiento y cantidad, agregar o quitar productos e insumos. Pide la clave de propietaria (la de Compras). Las compras mayores se registran en "Registrar compra mayor" (Compras); las pequeñas del día van en Gastos de caja.

## Fotos
Cada producto y servicio muestra "+ Foto" / "Cambiar" (solo administradora): se sube desde la misma página.

## Cargar inventario (Excel de la propietaria)
Inventario → "Cargar mi inventario" (pide la clave de propietaria). Reemplaza productos e insumos por los de la planilla, con cantidad 0. Los precios faltantes quedan en 0 y se completan con "Editar". Las alertas de vencimiento solo avisan de lo que tiene cantidad mayor a 0.

## Protocolos (recetas) por servicio
Inventario → "Protocolos por servicio (con clave)". Cada servicio puede tener una lista de insumos y cantidades por sesión. Se descuentan solos al cobrar el servicio, al atender una sesión de paquete en Agenda y al "Registrar sesión". Se guardan en `S.rcp` (clave `rcp`).

Insumos por gramos/ml: al editar un insumo se puede poner "Contenido por envase" (ej. 250) y "Se mide en" (g o ml). El stock queda en envases (puede ser 0.94) y el protocolo descuenta g/ml (ej. 5 g por limpieza). Se guarda en INS[i][4] y [5].

## Equipo y comisiones / Cierre imprimible
Menú "Equipo y comisiones" (solo propietaria): por mes, lo que vendió y atendió cada persona, satisfacción promedio (estrellas de las atenciones) y comisión = % de lo vendido. El % se escribe por persona (se guarda en `S.com`). Botón Imprimir. En "Cierre de caja" hay un botón "Imprimir cierre" con ingresos por método, gastos, arqueo y detalle.

## Estilo y gift card
Paleta tomada de la foto de agua/palmera (aguamarina #60C9C8, verde palma #437E51), títulos en Urbanist (como el logo), fondo de agua en el login. Servicio nuevo: "Gift card · 6 sesiones de depilación láser" Bs 750 (Láser) con su imagen (public/giftcard.jpg, `DEFPH` en app.js; se puede cambiar desde la página).

## Diseño urbano + lujo
Menú lateral en carbón con acento aguamarina y dorado, fondo de arena (public/arena.jpg, de la imagen de marca), botones con degradado aguamarina, línea dorada bajo cada título. Las gift cards generan un código (GC-xxxxxx) que aparece en los paquetes de la clienta.

## Logo real, colores con vida y menú inferior en celular
Logo oficial (public/logo.png y logo-mark.png) en menú y pantallas de ingreso. Menú lateral claro con agua aguamarina. En celular el menú va abajo. El título de la barra superior muestra saludo y fecha.

## Inicio, carrito flotante y app instalable
Nueva pantalla "Inicio" (saludo, accesos rápidos, metas, citas de hoy, saldos, insumos por acabarse). En celular, Caja muestra una barra flotante "N en el ticket · Bs X · Ver ticket". App instalable (PWA): manifest, íconos PNG, service worker (public/sw.js; no guarda datos de Supabase) y botón "Instalar app".

## Agenda interactiva, línea de tiempo y metas por persona
Agenda: tocar una cita abre "Mover / Cancelar" (aviso si el espacio está ocupado o la clienta ya tiene otra cita a esa hora); en computadora se arrastra a otro espacio. Leyenda de colores. Historia estética: línea de tiempo y sesiones de paquete en círculos. Equipo: comparación con el mes anterior y meta por persona (S.mp). Atajos: "/" busca, "N" nueva venta.

## Compras: productos e insumos nuevos
En Compras → Registrar compra → "+ Es nuevo": se crea el producto (marca, precio) o insumo (envase, contenido g/ml) y se suma la cantidad comprada en el mismo paso.

## Modo oscuro y estados vacíos
Botón luna/sol en la barra superior (se recuerda por equipo, clave localStorage "sps-theme"). Estados vacíos con ícono, explicación y botón de acción (`emp()` en app.js); aviso de inventario en cero con botón "Registrar compra mayor".


## Archivo de cierres, anular cobros y nombre de usuario
- **Historial de cierres** (solo propietaria): guarda cada cierre de día y de mes en la tabla `archivo_cierres` (solo se puede agregar, nadie puede modificar ni borrar desde el sistema) y una copia completa de los datos en `respaldos` (la lee solo la propietaria).
- **Anular cobro** (Cierre de caja, solo propietaria, con clave y motivo): devuelve stock, insumos y cupón, reabre la caja si era de hoy y deja registro en "Anuladas".
- La barra superior muestra el nombre de quien inició sesión y su rol.
- **Importante:** volver a ejecutar `supabase/1_schema.sql` en Supabase (crea las dos tablas nuevas).


## Catálogo nuevo, inventario, cuotas y atenciones (v19)
- Servicios: reemplazados por la planilla nueva (Facial / Corporal / Varios). Se conservan Consulta y la Gift card. Precios y nombres se editan desde Inventario > "Servicios: precios y nombres" (clave de propietaria).
- Inventario: edición rápida en tabla (solo propietaria), conteo físico separado del sistema (cualquier persona), "Igualar sistema al físico", y "Cargar mi inventario" ya no borra nada.
- Clientas: no se repiten carnet, teléfono ni nombre; "Duplicada: unir o eliminar" solo propietaria.
- Cobro: observaciones, pago en 2 a 4 cuotas dentro de 30 días con fechas editables; con cuota atrasada no se puede agendar; descuentos en % piden código (la propietaria no).
- Pantalla Atenciones: servicios hechos sin pasar por caja; suman en Equipo y comisiones.
- Mensaje de gracias al terminar la venta (editable en "Mensajes de la campanita").

## v20 — Catálogo de productos y descuentos
- Inventario > "Cargar catálogo de productos": reemplaza los productos por tus 115 (precio, vencimiento y cantidad).
- Códigos de descuento nuevos: CUMPLE25 (25%), MIL20 (>Bs 1.000: 20%), DOSMIL30 (>Bs 2.000: 30%), CUATROMIL40 (>Bs 4.000: 40%).

## v21 — Dos equipos a la vez y cierre de sesión
- Al guardar, el sistema combina los cambios de PC y celular (ventas, clientes, citas, compras, stock sumando/restando lo de cada equipo) en vez de pisar. Si dos equipos guardan al mismo tiempo, reintenta solo.
- La sesión se cierra sola tras 15 minutos sin tocar la pantalla (y al reabrir si pasó ese tiempo).

## v23
- Bienvenida animada al abrir; carga más rápida (Excel se carga aparte, archivos fijos en caché).
- Agenda: lun–vie 9:00–12:30 y 15:00–20:00; sábado 9:00–13:30.
- Carrito arriba en celular/tablet; pantalla del celular ya no se corta.
- Cuotas: la fecha se elige con calendario; el cobro de una cuota pide confirmar dos veces.
- Detalle de cada venta (Caja > Ventas de hoy, Cierre de caja, Anuladas); revertir un cobro con clave.
- Anuladas: botón Restablecer (con clave).
- Cierre de caja: elegir fecha, imagen PNG, imprimir, Excel del día; día cerrado = bloqueado (reabrir con clave).
- Historial > Planilla del mes + Excel del mes (ingresos reales, sin mezclar anulados).
- Constancia de pagos como imagen (al elegir cuotas y al finalizar el cobro).
- Limpiar pruebas de hoy (con clave, con vista previa).
- Sesión se cierra tras 15 minutos sin actividad.

## v24 — Usuario del personal
- Roles Operario y Vendedor: solo Inicio, Caja, Agenda, Atenciones y Clientas. Sin cierre, inventario, compras ni reportes.
- Para el personal, las metas muestran solo porcentaje y se ocultan montos de ventas y saldos en Inicio.

## v25 — Dos usuarios compartidos y limpieza de ejemplos
- Rol **Vendedor** = usuario de Caja: Inicio, Caja, Agenda, Atenciones, Clientas, Inventario (solo ver y contar), Gastos de caja y Cierre de caja. Sin metas, rendimiento, compras de propietaria ni usuarios.
- Rol **Operario** = usuario del personal: Inicio (metas en porcentaje), Caja (solo precios, sin cobrar), Agenda, Atenciones y Clientas.
- Se borran solos los datos de ejemplo (ventas, citas y 3 clientas demo) que se repetían cada día.
- La pestaña del navegador muestra el número de versión.

## v26 — cobro seguro, cobro dividido, saldos, planilla de ingresos, duplicados y comisiones
- **Cobro sin duplicados**: el botón de cobrar pide una segunda confirmación ("Toca otra vez: ya recibí Bs X"), se bloquea unos segundos al registrar, no registra con el ticket vacío, detecta una venta idéntica de los últimos 2 minutos y al abrir la app elimina ventas con el mismo identificador.
- **Cobro dividido**: se puede pagar con dos medios (ej. QR + efectivo) y el campo "Monto que paga ahora" deja el resto como saldo por cobrar. Cada parte cuenta en su medio.
- **Saldos por cobrar**: cobrar la cuota, un monto parcial, el pago total, o **Eliminar deuda** (con clave): baja el total de la venta solo por lo que faltaba; lo ya pagado no cambia; queda registrado quién y cuándo.
- **Planilla de ingresos** (Caja → "Ingresos de hoy", tarjeta "Vendido hoy" de Inicio o Cierre de caja): todos los cobros por día o por mes, con totales por medio y Excel del mes.
- **Clientas duplicadas** (menú): agrupa por nombre, carnet o teléfono; unir o eliminar con clave. También lista cobros repetidos para anularlos.
- **Equipo y comisiones**: comisión solo para quien vendió, sobre lo cobrado dentro del mes; porcentajes elegibles (3,5 / 4 / 4,5 y otros) para servicios y productos por persona; "Historial y ajustes" por persona con opción de quitar filas; "Qué servicios comisionan" (por defecto no comisionan limpiezas, consultas, masajes, depilación y sesiones sueltas de IPL; paquetes solo si se pagaron completos en el mes).
- Se quitó el botón "Limpiar pruebas de hoy".
- **Temporadas**: Navidad (rojo y verde, guirnalda y nieve suave) del 1 al 30 de diciembre; "¡Feliz 2027!" el 31/12 y "¡Bienvenido 2027!" del 1 al 15 de enero, con dorado y azul noche. Cambia sola según la fecha. Respeta el modo oscuro y "reducir movimiento".
- **Piel nueva**: tarjetas grandes y redondeadas, botones tipo píldora, letras más grandes y con más contraste, franja principal oscura con botones grandes, menú inferior flotante en celular. Navidad en verde y rojo con el logo navideño (sin fondo blanco: `public/logo-nav.png` y `logo-nav-oro.png`), también en la pantalla de bienvenida y el ingreso.

## v27 — Agenda, kardex, saldos y camillas
- Equipo/comisiones: servicios y productos por separado; el botón Sí/No no mueve la lista.
- Inicio: tarjetas Citas, Saldos y Avisos tocables; se quitó la parte de abajo.
- Descuentos 50%, 60% y 70%.
- Pantalla "Saldos por cobrar" (hoy toca cobrar, cuotas, aviso por WhatsApp con imagen, ver kardex). Pagos quedan en el kardex.
- Agenda: solo nombre y teléfono; el kardex se crea al comprar; citas en serie (cada N días, salta domingos) con imagen de cronograma; mover todas a la vez.
- Historia estética: buscador con lupa, fotos desde galería, observaciones por visita.
- Camillas: tablero de 4 cuadrantes con horas ocupadas.
- Gastos de caja: 3 tarjetas con detalle. Inventario: botones agrupados.
- Historial de cierres: "Descargar respaldo completo".
- v27b: gastos duplicados (doble toque) y gastos quitados que reaparecían al sincronizar.
- v27c: cobros anulados ya no reaparecen desde un equipo con copia vieja.
- v27d: marcar 'Ya vi el pago' en Saldos ya no vuelve a Inicio ni pone Bs 0.

## v28 — Agenda y camillas en una sola pantalla
- Agenda, Camillas y Atenciones juntas (pestañas dentro de 'Agenda y camillas'); debajo de la agenda va el orden de citas por camilla.
- Cita editable (servicio, fecha, camilla, hora, quién atiende, motivo), 'No vino', 'Canceló', 'Llegó'; todo queda en el kardex ('Citas y asistencia').
- Al cobrar una cita se puede cambiar el servicio.
- Campo 'Motivo de la consulta' al agendar.
- Citas canceladas no reaparecen entre equipos; se eliminan duplicados exactos.
- v28b: buscador por nombre en Planilla de ingresos (todas las fechas).
- v28c: editar medio de cobros/saldos y editar o eliminar anticipos de reserva (con clave).
- v29: Apertura de caja del día (efectivo inicial) que se suma al efectivo esperado del cierre.
- v29b: 'Actualizar este cierre con las correcciones' en cierres de días anteriores (con clave).
- v29c: corregir montos/servicios de una venta (con clave), en cualquier día.
- v30: Historia estética: '+ Registrar atención' (servicio, fecha, observación); citas pagadas copian el motivo al kardex.
