# Profit Radar v2: datos y método

La vista compara una sola métrica: **el extra por unidad frente al NPC si se concreta la venta en la AH**. Se mantiene el Top 5 de cada grupo, se ordenan los grupos por su mejor margen y la estrella marca el mayor margen global. No hay órdenes automáticas ni datos privados de inventario publicados.

## Qué usa hoy
- **Precio y vigencia:** mínimo anunciado por objeto y facción. Caduca a las 48 horas desde `observedAt` con zona horaria o, si solo hay `day`, desde el inicio conservador de ese día (UTC−06:00, convención del piloto). La fecha del archivo solo aparece como referencia. La flecha compara dos mediciones distintas del mismo objeto y mercado, no dos archivos. El mínimo anterior puede ser antiguo; no se usa como precio actual.
- **Perfil:** nivel, facción y profesiones conocidas. No se deduce habilidad a partir del nivel. Una ruta de recolección sin habilidad o requisito preciso figura como **Potencial**; con habilidad verificada insuficiente se excluye. La ficha admite `characterSkills[hero][profession] = {points, verifiedAt, source}`, solo con evidencia autorizada; no se publican campos de cuenta. Sastrería y Encantamiento se conservan para Luna; los ingredientes de cocina son Botín y el pescado crudo tiene su propio grupo de materiales, no un oficio aprendido.
- **Confianza e insight:** solo usa precios recientes. La recomendación es poner en subasta **si ya tienes** el objeto; no supone inventario, acceso ni venta. Dentro del 10% del mayor margen, prefiere candidatos que no dependan de una habilidad sin verificar. Entre candidatos cercanos con popularidad conocida, puede preferir el de mayor actividad sin mover la estrella ni el orden de las tablas. El personaje se recuerda en el navegador; un enlace explícito prevalece sobre esa preferencia.
- **Popularidad:** estima actividad visible, no demanda, ventas, velocidad de venta ni probabilidad de vender. `Unknown / Sin datos` hasta que haya al menos tres días comparables en la ventana de 14 días. Con cobertura suficiente, calcula 80% frecuencia media de aparición (cada día pesa igual), hasta 15% por unidades anunciadas por día (40 unidades alcanza el tope, regla inicial) y 5% por uso en al menos una receta verificada (`verifiedRecipeUseCount`). Alta ≥ 0.65, Media ≥ 0.32, Baja por debajo. Si no se conocen unidades/recetas no se da crédito por ellas; no se inventan valores. Una oferta observada solo prueba que el objeto se anunció alguna vez en esa captura.
- **Presentación:** un tooltip puede mostrar el margen del stack si existe `verifiedStackSize`. Se calcula el descuento sobre el stack, no multiplicando el margen ya redondeado. Los iconos de items y profesiones quedan pendientes de un catálogo fiable y compatible con el realm, incluida licencia. No se hacen solicitudes a catálogos externos desde la vista.

## Qué falta para ampliar las recomendaciones
| Dato | Fuente y alcance |
| --- | --- |
| Cobertura, frecuencia y tendencia | Exportar, desde el piloto de solo lectura, capturas repetidas con `scans: [{id, market, observedAt, coverage, trackedItemIds?}]` y enlazar `observations[].scanId`. `coverage` vale `all-items` o `tracked-items` (en cuyo caso exige los ids efectivamente cubiertos). Un registro de precio aislado no prueba que se buscó el resto del catálogo. |
| Oferta | `observations[].listedUnits` solo para unidades realmente observadas en ese scan. Los máximos diarios de Auctionator, si se exportan, deben etiquetarse como máximos diarios, no usarse como volumen de un scan ni como ventas. |
| Demanda real | Ventas completadas verificadas y fecha de publicación/venta, por ejemplo un historial privado del jugador. Auctionator, con estos datos, no confirma ventas; una subasta ausente pudo venderse, retirarse o expirar. |
| Habilidades y requisitos | Habilidad real fechada, requisito de receta o nodo, receta/hechizo aprendido y herramientas/acceso. Omitir información no confirmada. |
| Stacks e iconos | Tamaño máximo de stack validado para WoW Forever y recursos visuales fiables por ID con permiso de uso. |

## Métricas económicas separadas en el motor
- **AH premium over NPC** = precio AH después de comisión − valor NPC; excluye depósitos perdidos. Es la única métrica que se muestra y ordena en v2.
- **Gathering revenue** = ingreso de subasta después de comisión por una cantidad dada. No es margen ni oro por hora; falta rendimiento/tiempo real para eso.
- **Crafting net profit** = ingreso por el producto después de comisión − costo de compra u oportunidad de los insumos − otros costos y depósitos perdidos estimados.
- **Disenchanting expected profit** = suma de valor neto de cada resultado ponderada por su probabilidad − costo de compra u oportunidad del ítem − otros costos y depósitos perdidos estimados.

Los dos últimos cálculos están probados por separado pero **no generan recomendaciones** con la captura actual. Necesitan cantidades, precios vigentes, costos/probabilidades, requisitos y depósitos comprobables. El costo de oportunidad de un insumo ya obtenido se valora por la mejor alternativa registrada de venta (NPC o AH neta); su costo no se presume cero. Nunca se mezclan estas métricas en la tabla.

Pruebas unitarias: `node --test tests/profit-radar.test.cjs`. Las pruebas usan una muestra fija que no cambia al actualizar precios.
