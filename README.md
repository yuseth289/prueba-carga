# Pruebas de Carga — JMeter y k6

Repositorio de aprendizaje de herramientas de pruebas de carga usando una mini API de e-commerce gamer (NeoGaming Lite).

## Estructura

```
pruebas-carga/
├── jmeter/   → Reto de pruebas de carga con Apache JMeter
└── k6/       → Reto de pruebas de carga con k6
```

## La API de prueba

Ambas herramientas prueban la misma API — una mini tienda gamer con 3 endpoints:

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Login, devuelve token |
| GET | `/api/productos` | Lista productos |
| POST | `/api/compras` | Compra (requiere token) |

Levantar la API:
```bash
cd jmeter
docker compose up api
```
La API queda disponible en `http://localhost:3000`

## Herramientas

### JMeter
- Interfaz gráfica visual
- Tests en formato XML (.jmx)
- Reporte HTML automático
- Ver instrucciones en [jmeter/README.md](jmeter/README.md)

### k6
- Tests en JavaScript puro
- Resultados en terminal
- Ideal para CI/CD con thresholds
- Ver instrucciones en [k6/README.md](k6/README.md)

## Requisitos

- Docker Desktop
- Java 8+ y JMeter (para la GUI de JMeter)
- k6 instalado
