#!/bin/bash
# Traduce los textos en inglés del reporte HTML de JMeter al español

HTML_DIR="/home/yuseth28/Descargas/jmeter-challenge/results/reporte-html"

translate() {
  local file="$1"
  sed -i \
    -e 's|Apache JMeter Dashboard|Panel de JMeter - NeoGaming|g' \
    -e 's|Dashboard|Panel|g' \
    -e 's|Over Time|En el Tiempo|g' \
    -e 's|Response Times|Tiempos de Respuesta|g' \
    -e 's|Throughput|Rendimiento|g' \
    -e 's|Customs Graphs|Gráficas Personalizadas|g' \
    -e 's|Charts|Gráficas|g' \
    -e 's|Test and Report information|Información del Test|g' \
    -e 's|Source file|Archivo fuente|g' \
    -e 's|Start Time|Inicio|g' \
    -e 's|End Time|Fin|g' \
    -e 's|Filter for display|Filtro|g' \
    -e 's|Requests Summary|Resumen de Peticiones|g' \
    -e 's|Statistics|Estadísticas|g' \
    -e 's|Errors|Errores|g' \
    -e 's|Top 5 Errors by sampler|Top 5 Errores por Muestreador|g' \
    -e 's|Active Threads Over Time|Usuarios Activos en el Tiempo|g' \
    -e 's|Bytes Throughput Over Time|Bytes por Segundo en el Tiempo|g' \
    -e 's|Hits Per Second|Peticiones por Segundo|g' \
    -e 's|Latencies Over Time|Latencia en el Tiempo|g' \
    -e 's|Latency Vs Request|Latencia vs Petición|g' \
    -e 's|Connect Time Over Time|Tiempo de Conexión en el Tiempo|g' \
    -e 's|Response Time Distribution|Distribución de Tiempos de Respuesta|g' \
    -e 's|Response Time Percentiles Over Time|Percentiles de Tiempo de Respuesta|g' \
    -e 's|Response Times Percentiles|Percentiles de Tiempo de Respuesta|g' \
    -e 's|Response Times Over Time|Tiempos de Respuesta en el Tiempo|g' \
    -e 's|Response Time Vs Request|Tiempo de Respuesta vs Petición|g' \
    -e 's|Time Vs Threads|Tiempo vs Usuarios|g' \
    -e 's|Total Transactions Per Second|Transacciones Totales por Segundo|g' \
    -e 's|Transactions Per Second|Transacciones por Segundo|g' \
    -e 's|Codes Per Second|Códigos HTTP por Segundo|g' \
    -e 's|KO|Error|g' \
    -e 's|OK|Éxito|g' \
    -e 's|lang="en"|lang="es"|g' \
    "$file"
}

echo "Traduciendo reporte..."
for f in "$HTML_DIR"/*.html "$HTML_DIR"/content/pages/*.html; do
  translate "$f"
  echo "  ✓ $f"
done
echo "¡Listo! Abre results/reporte-html/index.html"
