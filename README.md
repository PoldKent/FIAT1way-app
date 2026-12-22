# Mi Uno Way 1.4 Evo · Diagnóstico

App web (funciona en el navegador del celular y sin conexión) para el **Fiat Uno Way 2020 1.4 Evo**:

- **No arranca: guía paso a paso** para separar gasolina, chispa, correa dentada, batería e inmovilizador.
- **Tu falla: lo aprendido**: síntomas que mueven barras de causas probables, pruebas de la más barata a la más cara con su resultado guardado, calculadora de la correa dentada, presión de gasolina orientativa y precios de referencia. Lo no confirmado va marcado.
- **Lector OBD2 por Bluetooth**: con un adaptador ELM327 Bluetooth LE (4.0) y Chrome en Android lee y explica en español los códigos de falla, muestra datos en vivo (rpm, temperatura, voltaje, mezcla) y arma un informe. Incluye modo demostración.
- **Tu auto en 3D**: modelo propio verde oliva con las proporciones del Uno Way (guardabarros negros, barras de techo, faros traseros altos, interior visible), sin logos, con las piezas ubicadas (batería, fusibles, tanque, filtro, interruptor de corte, etc.) y **cambio de rueda** paso a paso.
- **Tablero simulado** que muestra qué luces se encienden al dar contacto y arrancar.
- **Simulaciones 3D** (three.js) de fallas comunes: filtro de gasolina tapado, bomba débil, inyectores sucios, fusible de la bomba, falla de un cilindro, correa dentada cortada, batería débil, borne sulfatado, termostato trabado, electroventilador y bomba de agua. Se pueden grabar como video.
- **Diagnóstico con cámara**: linterna y zoom, analizador de color (aceite, humo, bujía, refrigerante, luces del tablero) y detector de movimiento para ver si una polea o el árbol de levas gira.
- **Diagnóstico por sonido**: espectro en vivo, ralentí estimado, velocidad de arranque, zumbido de la bomba, tic de válvulas, golpes y chirridos, con sonidos de ejemplo sintetizados.
- Ficha técnica, mantenimiento, fusibles, luces del tablero, fallas comunes y la crisis de la gasolina en Bolivia 2025–2026, cada dato con su fuente.
- **Manual del Uno, en fácil**: resumen interactivo (buscador, plan de mantenimiento por km, presión de neumáticos, pasos para cambiar una rueda) de los manuales de uso 2011–2012 del Uno 1.4, con lo que podría no aplicar al 2020 marcado.
- Bitácora de mantenimiento guardada en el celular.

Es una ayuda: no reemplaza al mecánico ni a un escáner.

## Créditos

- Datos: ver la sección **Fuentes** dentro de la app.
- Dibujos, íconos, sonidos de ejemplo y modelos 3D: hechos para esta app.
- [three.js](https://threejs.org) © three.js authors, licencia MIT (`js/vendor/THREE-LICENSE.txt`).

## Publicar una versión nueva
Antes de cada commit: `python3 tools/stamp.py` (pone la versión en los imports para que los celulares no se queden con archivos viejos).
