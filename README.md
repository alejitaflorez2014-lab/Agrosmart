# AgroSmart Rural - Sistema base

Este proyecto es una aplicacion web simple para registrar produccion diaria de leche y maiz en una finca.

## Que incluye

- Registro diario con fecha, litros de leche, kilos de maiz, animales y observaciones.
- Tabla dinamica con eliminacion de registros.
- Indicadores automaticos de produccion total, promedio y alertas.
- Reporte rapido con recomendaciones basadas en los datos.
- Grafico en canvas con comparacion visual de leche y maiz.
- Exportacion real a CSV y JSON.
- Tema claro y tema oscuro con preferencia guardada.
- Persistencia local con `localStorage`.

## Estructura

- `sistema-estudiante/index.html`: vista principal.
- `sistema-estudiante/css/styles.css`: estilos y tema oscuro.
- `sistema-estudiante/js/app.js`: logica del sistema, graficos, exportacion y almacenamiento.

## Como usarlo

1. Abre `sistema-estudiante/index.html` en el navegador.
2. Registra datos diarios usando el formulario.
3. Usa `Cargar demo` para ver datos de ejemplo.
4. Exporta los registros en CSV o JSON si los necesitas.
5. Cambia el tema con `Tema oscuro`.

## Cambios documentados

- Se reemplazaron los botones simulados por exportaciones funcionales.
- Se agrego persistencia para no perder registros al recargar.
- Se implemento el grafico que antes no estaba siendo usado.
- Se documento el comportamiento del sistema para facilitar mantenimiento.

