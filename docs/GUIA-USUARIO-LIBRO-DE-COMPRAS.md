# Guía de uso: Libro de compras y Anexo 3

Esta guía explica, paso a paso y sin términos técnicos, cómo revisar las compras de un cliente, resolver las compras "sin clasificar", descargar el **Anexo 3 — Detalle de compras** para Hacienda y bajar en un ZIP los archivos JSON y PDF de los comprobantes.

> **Lo más importante en una línea:** el archivo del Anexo 3 contiene **exactamente lo que se ve en pantalla**. Antes de descargarlo, deje puestos solo dos filtros: el **cliente (receptor)** y el **mes**.

---

## Ruta rápida: cierre mensual de un cliente

Si solo tiene un minuto, siga estos pasos. Cada uno se explica en detalle más abajo.

1. Entre a **Libro de compras** en el menú de la izquierda.
2. Si el panel de filtros muestra el botón **Limpiar**, púlselo para empezar de cero.
3. En **Receptor (cliente)** elija la empresa que va a declarar.
4. En **Período (mes)** elija cualquier día del mes a declarar.
5. Revise los totales de las tarjetas (Compras, Gravado, Crédito fiscal…).
6. Si aparece el aviso rojo de **compras sin clasificar**, resuélvalo (sección 4).
7. Si aparece el aviso de **archivos JSON que todavía no se incorporaron**, pídale a un administrador que use **Reprocesar** (sección 7).
8. Si el recuadro **Anexo 3 — Detalle de compras** muestra un aviso amarillo que empieza con *"El archivo no incluirá todas las compras…"*, pulse **Quitar esos filtros**.
9. En ese mismo recuadro, pulse **Excel (XLSX)** o **CSV (punto y coma)**.
10. Si además necesita los comprobantes, descargue el ZIP desde **Correos** (sección 6).

---

## 1. Quién puede hacer qué

Hay dos tipos de usuario. Algunos botones solo aparecen para el administrador.

| Acción | Miembro | Administrador |
|---|:---:|:---:|
| Ver el libro, los filtros y los totales | ✅ | ✅ |
| Abrir el detalle de una compra | ✅ | ✅ |
| Descargar el Anexo 3 (CSV o Excel) | ✅ | ✅ |
| Descargar el ZIP de comprobantes (en Correos) | ✅ | ✅ |
| Clasificar compras (columnas Q a T) | — | ✅ |
| Configurar la clasificación por receptor | — | ✅ |
| Filtrar por actividad y administrar actividades | — | ✅ |
| Reprocesar archivos | — | ✅ |

Si usted es **Miembro** y encuentra compras sin clasificar, avise a un administrador: usted puede verlas, pero no corregirlas.

---

## 2. La pantalla del libro de compras

De arriba hacia abajo, la pantalla tiene cinco partes:

| Parte | Para qué sirve |
|---|---|
| **Botones superiores** | **Clasificación por receptor** y, solo para el administrador, **Actividades** y **Reprocesar**. |
| **Panel de filtros** | Elegir qué compras ver. En el teléfono se abre y se cierra, y muestra cuántos filtros hay activos y el botón **Limpiar**. |
| **Tarjetas de totales** | Compras, Gravado, Exento / no sujeto, Crédito fiscal y Total de la operación **del filtro actual**. |
| **Recuadro "Anexo 3 — Detalle de compras"** | Descargar el archivo para Hacienda. |
| **Tabla de compras** | Una fila por comprobante. Haga clic en una fila para ver su detalle completo. |

La tabla muestra 50 compras por página; use los controles del pie para avanzar. **Los totales y el archivo del Anexo 3 incluyen todas las páginas**, no solo la que está viendo.

---

## 3. Los filtros, uno por uno

| Filtro | Qué hace | Consejo |
|---|---|---|
| **Receptor (cliente)** | Muestra solo las compras a nombre de esa empresa. | **Obligatorio para descargar el Anexo 3.** Un mismo correo recibe facturas de varios clientes. |
| **Proveedor (emisor)** | Muestra solo las compras de un proveedor. | Úselo para consultar, **no** para exportar. |
| **Cuenta de correo** | Muestra solo lo que llegó a un buzón. | Déjelo en "Todas las cuentas" al exportar: un cliente puede recibir facturas en más de un buzón. |
| **Clasificación** | "Todas", "Clasificadas" o "Sin clasificar". | "Sin clasificar" es la lista de pendientes. Vuelva a "Todas" antes de exportar. |
| **Actividad** *(solo administrador)* | Filtra por unidad de negocio del cliente. | Se habilita solo después de elegir un receptor. |
| **Período (mes)** | Muestra las compras **emitidas** en ese mes. | Elija **cualquier día** del calendario: se toma el mes completo. Debajo aparece, por ejemplo, "Período 2026-11". |
| **Emitidas desde / hasta** | Un rango de fechas a mano. | Se desactivan cuando hay un mes elegido. Para declarar, use el mes. |
| **Buscar** | Busca por número de control, código de generación o nombre del proveedor. | Bórrelo antes de exportar. |

> **Cuidado:** cualquier filtro que deje puesto **también se aplica al archivo del Anexo 3**. Si exporta con un proveedor elegido o con texto en "Buscar", el archivo saldrá incompleto. Cuando eso pasa, el recuadro del Anexo 3 lo avisa en amarillo y nombra los filtros que sobran, por ejemplo: *"El archivo no incluirá todas las compras del receptor en el período: lo recortan Proveedor (emisor) y Buscar."* Pulse **Quitar esos filtros**: se conservan el receptor y el mes, y se quita todo lo demás.

> **Los filtros se conservan.** Si va a **Clasificación por receptor** o a **Actividades** y vuelve con **Volver al libro de compras**, encontrará el mismo receptor y el mismo mes. Los filtros también quedan en la dirección de la página: si la guarda en favoritos o la comparte, se abre con los mismos filtros.

---

## 4. Compras sin clasificar: qué son y cómo resolverlas

### Qué significa

El Anexo 3 tiene cuatro columnas (Q, R, S y T) que **no vienen en la factura electrónica**. Las define el contador según el criterio de su cliente:

| Columna | Nombre |
|---|---|
| Q | Tipo de operación |
| R | Clasificación |
| S | Sector |
| T | Tipo de costo o gasto |

Una compra está **"Sin clasificar"** (insignia roja en la tabla) cuando le falta al menos uno de esos cuatro valores. Cuando está completa, la insignia muestra los cuatro códigos, por ejemplo `1 · 2 · 3 · 4`. Las compras anteriores a febrero de 2024 muestran **"No aplica"**: no hay nada que hacer con ellas.

### Cómo resolverlas (de lo más rápido a lo más puntual)

**Paso 1 — Ver solo las pendientes.**
Debajo de las tarjetas aparece un aviso rojo, por ejemplo: *"12 compras sin clasificar en las columnas Q a T. Ver solo esas"*. Haga clic en **Ver solo esas**.

**Paso 2 — Configurar los valores por defecto del cliente (lo recomendado).**
Casi siempre la solución es definir los cuatro valores **una sola vez por cliente**. Así todas sus compras, pasadas y futuras, quedan clasificadas.

1. Debajo del aviso rojo, pulse **Configurar la clasificación por defecto de este receptor** (lo ve el administrador cuando hay un receptor elegido). Se abre la pantalla **Clasificación por receptor** mostrando solo ese cliente.
   - También puede entrar con el botón **Clasificación por receptor** de arriba a la derecha y buscar la fila del cliente.
2. En cada columna (Q, R, S y T) elija el valor habitual. **Se guarda solo** al elegirlo; verá el mensaje *"Clasificación por defecto guardada para…"*.
3. Pulse **Volver al libro de compras**. Vuelve con el mismo receptor y el mismo mes; verifique que el aviso rojo desapareció.

**Paso 3 — Corregir una compra puntual (solo si es distinta a las demás).**
Si una compra concreta no sigue la regla general del cliente:

1. Haga clic en la fila de la compra. Se abre el panel de detalle a la derecha.
2. Baje hasta **Clasificación para el Anexo 3**.
3. En cada columna elija un valor propio, o deje **"Usar el default del receptor"**. Debajo de cada lista se muestra cuál es el valor por defecto del cliente.
4. Opcional: escriba en **Nota interna** por qué la clasificó así (le servirá en el próximo cierre).
5. Pulse **Guardar clasificación**.

> El valor propio de una compra **siempre gana** sobre el valor por defecto del cliente.

**Paso 4 — Volver a la vista completa.**
Ponga **Clasificación** en "Todas" antes de exportar.

### ¿Y si necesito exportar igual?

Si quedan compras sin clasificar, el recuadro del Anexo 3 muestra una casilla: *"Exportar aunque haya N compras sin clasificar…"*. Marcarla genera el archivo con las columnas Q a T **vacías** en esas filas, y **Hacienda puede rechazarlo**. Úsela solo para una revisión interna, nunca para la presentación final.

La casilla **se desmarca sola** cada vez que cambia el receptor, el mes o cualquier otro filtro: la autorización vale solo para el archivo que estaba por descargar.

---

## 5. Descargar el Anexo 3 (libro de compras para Hacienda)

### Antes de descargar, revise

- [ ] Hay **un receptor** elegido (no "Todos los receptores").
- [ ] Hay **un mes** elegido en **Período (mes)**.
- [ ] **No** aparece el aviso amarillo *"El archivo no incluirá todas las compras…"* (si aparece, pulse **Quitar esos filtros**).
- [ ] **No** aparece el aviso rojo de compras sin clasificar.
- [ ] **No** aparece el aviso de archivos JSON pendientes de incorporar.
- [ ] Los totales de las tarjetas cuadran con lo que espera declarar.

### Cómo descargar

1. Vaya al recuadro **Anexo 3 — Detalle de compras**. Debe decir, por ejemplo, *"Se exportarán 87 compras del filtro activo."*
2. Elija el formato:
   - **CSV (punto y coma)**: archivo de texto listo para cargar en el sistema de Hacienda.
   - **Excel (XLSX)**: las mismas 21 columnas, cómodo para revisar en Excel.
3. Espere a que el botón deje de decir "Generando…". El archivo se descarga solo y aparece el mensaje *"87 compras exportadas."*

El archivo se llama `compras_<NIT del cliente>_<período>`, por ejemplo `compras_06141234567890_2026-11.csv`.

> **No abra y vuelva a guardar el CSV con Excel antes de subirlo.** Excel puede convertir las fechas y quitar los ceros a la izquierda de los NIT y los códigos, y el archivo deja de ser válido. Súbalo tal como se descargó; para revisarlo, use la versión Excel (XLSX).

> Ninguno de los dos archivos trae fila de títulos: la primera fila ya es una compra. Es el formato que pide Hacienda.

### Por qué un botón puede estar gris

| Mensaje en el recuadro | Qué hacer |
|---|---|
| *"Elegí un receptor para exportar…"* | Elija un cliente en **Receptor (cliente)**. El Anexo 3 se presenta por contribuyente. |
| *"El filtro actual no incluye compras para exportar."* | Revise el mes y los demás filtros: no hay compras con esa combinación. |

### Mensajes de error al descargar

| Mensaje | Qué significa y qué hacer |
|---|---|
| *"Hay N compras sin clasificar en las columnas Q a T…"* | Resuelva las pendientes (sección 4) o marque la casilla de exportar igual. |
| *"El filtro incluye N compras, más del límite de…"* | Demasiadas filas para un solo archivo. Elija un mes en lugar de un rango largo. |
| *"El receptor elegido comparte identidad … con otras partes sin fusionar…"* | El mismo cliente quedó registrado dos veces. **No se puede resolver desde la pantalla**: avise al administrador del sistema. |
| *"El Anexo 3 se presenta por contribuyente: hay que elegir un receptor…"* | Elija un receptor y vuelva a intentarlo. |

---

## 6. Descargar el ZIP con los archivos JSON y PDF

El ZIP **no está en Libro de compras**: está en la pantalla **Correos**, y descarga los adjuntos tal como llegaron a un buzón.

### Pasos

1. Entre a **Correos** en el menú de la izquierda.
2. En el filtro **Cuenta** elija un buzón concreto. El panel de descarga **solo aparece** cuando hay una cuenta elegida.
3. Elija el período de una de estas dos formas:
   - **Mes completo (atajo)**: elija cualquier día del mes; se toma el mes entero.
   - **Desde / Hasta** (en los filtros de arriba): un rango de fechas. Si no pone ninguna fecha, se descarga **todo el histórico** de la cuenta.
4. Mire el contador, por ejemplo *"148 archivo(s) · 23.4 MB"*. Si dice 0, no hay nada en ese período y el botón queda gris.
5. Pulse **Descargar ZIP** y espere a que deje de decir "Generando ZIP…".

El archivo se llama `export_<buzón>_<período>.zip`, por ejemplo `export_facturas_empresa_2026-11.zip`.

### Diferencias importantes con el Anexo 3

| | Anexo 3 | ZIP de Correos |
|---|---|---|
| Se separa por | **Cliente** (receptor) | **Buzón** de correo |
| Fecha que usa | Fecha de **emisión** de la factura | Fecha de **recepción** del correo |
| Incluye | Una fila por compra | Todos los JSON y PDF del buzón, de **todos** los clientes |

Por eso pueden no coincidir. Ejemplo: una factura emitida el 30 de noviembre que llegó al correo el 2 de diciembre está en el Anexo 3 de **noviembre**, pero en el ZIP de **diciembre**. Si un buzón recibe facturas de varios clientes, el ZIP las trae todas mezcladas.

> **Consejo:** para tener completos los comprobantes de un mes, descargue también el ZIP de los primeros días del mes siguiente.

---

## 7. Avisos y herramientas adicionales

### "Hay N archivos JSON descargados que todavía no se incorporaron al libro"

Algunas facturas llegaron al correo pero aún no aparecen en el libro. **Exportar en ese momento dejaría compras fuera.**

Un **administrador** debe:

1. Pulsar **Reprocesar** (arriba a la derecha).
2. En **Alcance**, dejar **Solo los pendientes** (la opción normal).
3. Pulsar **Reprocesar** en el cuadro de diálogo.
4. Esperar uno o dos minutos y volver a cargar la página: el aviso debería desaparecer.

Reprocesar es seguro: no toca el buzón, no modifica correos y conserva las clasificaciones manuales.

Reprocesar revisa **todos los períodos**, aunque haya un mes elegido en los filtros: un archivo pendiente todavía no tiene leída su fecha de emisión, así que no se puede separar por mes. Lo único que respeta es la **Cuenta de correo**, si eligió una.

Las otras dos opciones de **Alcance** son para casos especiales:

| Alcance | Cuándo usarlo |
|---|---|
| **Pendientes y fallidos** | Cuando el soporte técnico lo indique, por ejemplo después de una actualización del sistema. |
| **Todo el período** | Para volver a leer todos los archivos. No borra la clasificación manual. |

### Ver el detalle de una compra

Haga clic en cualquier fila. El panel lateral muestra los datos de identificación, el proveedor, el cliente, el resumen de montos, los ítems, los tributos, los pagos, la actividad y la clasificación del Anexo 3. Para cerrarlo, pulse fuera del panel o la tecla Esc.

### Actividades (opcional, solo administrador)

Las actividades sirven para la **contabilidad interna** cuando un cliente tiene varias unidades de negocio (por ejemplo, un restaurante y un servicio de catering). **No afectan el Anexo 3.** Si su cliente tiene un solo negocio, puede ignorar esta sección.

1. Pulse **Actividades** y elija el **Contribuyente**.
2. La forma más rápida de empezar es **Sembrar desde las compras**: el sistema propone actividades a partir de lo que dicen las facturas.
   - Cambie el **Nombre de la actividad** si hace falta.
   - Si dos propuestas son el mismo negocio, en **Es lo mismo que** elija la otra.
   - Pulse **Descartar** en las que no sirvan.
   - Pulse **Aplicar**.
3. También puede escribir una actividad en **Nueva actividad** y pulsar **Agregar**.
4. En la sección **Proveedores**, elija a qué actividad abastece cada proveedor. Están ordenados por cantidad de compras: con los primeros ya cubre casi todo.
5. Si una compra puntual pertenece a otra actividad, ábrala y cámbiela en **Actividad de esta compra**.

**Retirar** oculta una actividad sin borrarla; **Reactivar** la recupera.

---

## 8. Preguntas frecuentes

**Los totales no coinciden con mi cálculo. ¿Qué reviso primero?**
Si el recuadro del Anexo 3 muestra el aviso amarillo, hay un filtro extra (proveedor, cuenta, búsqueda…) que está dejando compras afuera: pulse **Quitar esos filtros**. Si no hay aviso, revise que el mes elegido sea el correcto.

**No encuentro una factura que sé que llegó.**
1. Bórrela de "Buscar" y busque por número de control.
2. Revise que el mes corresponda a la **fecha de emisión**, no a la de llegada del correo.
3. Si aparece el aviso de archivos JSON pendientes, pida que se use **Reprocesar**.

**Elegí un mes y el sistema muestra un día en el calendario. ¿Está mal?**
No. Se toma el mes completo; el día no importa. Debajo del campo se confirma el período, por ejemplo "Período 2026-11".

**¿Qué formato le entrego al contador o subo a Hacienda?**
El **CSV (punto y coma)** es el que se carga en Hacienda, sin abrirlo ni modificarlo. El **Excel (XLSX)** sirve para revisar.

**Pulsé descargar varias veces seguidas y aparece un error.**
El sistema permite unas pocas descargas del Anexo 3 por minuto. Espere un minuto e inténtelo de nuevo.

**El cliente no aparece en la lista de receptores.**
Los clientes aparecen solos cuando llega su primera factura electrónica. Si ya debería haber llegado una, avise al administrador.
