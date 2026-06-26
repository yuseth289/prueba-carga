#!/bin/bash
set -e

echo "Limpiando resultados anteriores..."
mkdir -p results
docker run --rm -v "$(pwd)/results:/results" alpine rm -rf /results/reporte-html /results/resultado.jtl 2>/dev/null || true

echo "Levantando API y ejecutando JMeter..."
docker compose up --build --abort-on-container-exit

echo ""
echo "✅ Listo. Abre results/reporte-html/index.html en tu navegador para ver el reporte."
