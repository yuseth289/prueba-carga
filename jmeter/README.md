# Reto: Pruebas de Carga con JMeter

Bienvenido/a al reto. Vas a aprender a usar **Apache JMeter** probando una mini API
de e-commerce gamer ("NeoGaming Lite").

## ¿Qué incluye este proyecto?

```
jmeter-challenge/
├── api/                 → Mini API (login, productos, compras)
├── test-plan/
│   └── challenge.jmx    → Plan de pruebas de JMeter ya armado
├── results/             → Aquí se generan los reportes (se crea solo)
├── docker-compose.yml   → Levanta la API automáticamente
└── run.sh               → Corre JMeter desde la terminal (Linux/Mac)
```

---

## Requisitos

| Herramienta | Para qué |
|---|---|
| **Docker Desktop** | Levantar la API de prueba |
| **Java 8 o superior** | Correr JMeter |
| **Apache JMeter** | La herramienta de pruebas |

### Instalar Java

**Windows:**
1. Descargar desde https://adoptium.net (versión 21, instalador `.msi`)
2. Ejecutar el instalador y seguir los pasos
3. Verificar: abrir `cmd` y escribir `java -version`

**Linux:**
```bash
sudo dnf install java-21-openjdk   # Fedora/RHEL
sudo apt install openjdk-21-jdk    # Ubuntu/Debian
```

**Mac:**
```bash
brew install openjdk@21
```

### Instalar JMeter

1. Ir a https://jmeter.apache.org/download_jmeter.cgi
2. Descargar la sección **Binaries** → archivo `.zip`
3. Descomprimir en una carpeta fácil de encontrar (ej: `C:\jmeter` o `~/jmeter`)

---

## Paso 1 — Levantar la API

La API corre en Docker en `http://localhost:3000`. Solo necesitas tener Docker corriendo.

**Windows / Mac / Linux:**
```bash
docker compose up api
```

Debes ver:
```
API NeoGaming-Lite escuchando en puerto 3000
```

Deja esa terminal abierta y abre una nueva para los siguientes pasos.

---

## Paso 2 — Abrir el plan en JMeter GUI

**Windows:**
```
Ir a la carpeta donde descomprimiste JMeter
Abrir:  bin\jmeter.bat
```
O desde `cmd`:
```cmd
C:\jmeter\bin\jmeter.bat -t "C:\ruta\al\proyecto\test-plan\challenge.jmx"
```

**Linux / Mac:**
```bash
~/jmeter/bin/jmeter.sh -t ~/Descargas/jmeter-challenge/test-plan/challenge.jmx
```

JMeter abre con el plan ya armado. Verás en el panel izquierdo:

```
Plan de Pruebas
└── Usuarios Comprando (Thread Group)
    ├── 1 - Login
    ├── 2 - Listar Productos
    ├── 3 - Comprar Producto
    └── Ver Árbol de Resultados
```

Presiona el boton **▶** verde para correr el test y ver los resultados en tiempo real.

---

## Paso 3 — Generar el reporte HTML completo

Una vez que termines de experimentar con la GUI, puedes generar el reporte completo.

**Windows (desde cmd):**
```cmd
cd C:\ruta\al\proyecto
C:\jmeter\bin\jmeter.bat -n -t test-plan\challenge.jmx -l results\resultado.jtl -e -o results\reporte-html
```

**Linux / Mac:**
```bash
cd ~/Descargas/jmeter-challenge
chmod +x run.sh
./run.sh
```

Luego abre en tu navegador:
```
results/reporte-html/index.html
```

Verás métricas como:
- **Throughput** — peticiones por segundo que soporta la API
- **Tiempo de respuesta promedio / percentil 90 / 95**
- **% de errores**
- Gráficas de tiempos a lo largo de la prueba

El plan base simula **10 usuarios concurrentes**, cada uno haciendo:
1. Login (`POST /api/auth/login`)
2. Listar productos (`GET /api/productos`)
3. Comprar un producto (`POST /api/compras`, usando el token del login)

---

## Las Misiones (el reto real)

Completa cada misión, toma captura de pantalla del reporte HTML y pásala al grupo.

### Mision 1 — Aumentar la carga
Modifica el Thread Group (`Usuarios Comprando`) para simular:
- 50 usuarios concurrentes
- Ramp-up de 10 segundos
- 10 iteraciones por usuario

Vuelve a correr y compara el % de errores y el tiempo de respuesta contra la corrida original. **¿Qué cambió y por qué?**

### Mision 2 — Provocar errores a propósito
Cambia el body de la petición "3 - Comprar Producto" para pedir una `cantidad`
mayor al stock disponible de algún producto (revisa `api/server.js` para ver
los stocks). La API debe devolver error `409`.

Agrega una **Aserción de Respuesta** que espere el código `409` en ese sampler.

### Mision 3 — Agregar un nuevo endpoint
Agrega un nuevo HTTP Request al plan que llame a `GET /api/productos/3`
(detalle de un producto específico). Agrega una aserción que valide que la
respuesta contenga el texto `"Audífonos"`.

### Mision 4 — Parametrizar usuarios con CSV
Crea un archivo `usuarios.csv` con varias combinaciones de usuario/contraseña:
```
usuario,contrasena
user1,1234
user2,1234
user3,1234
```
Usa un **CSV Data Set Config** para que cada hilo inicie sesión con credenciales
distintas, en lugar de usar `user${__threadNum}`.

### Mision 5 — Analizar resultados (reflexión)
Responde en un documento corto:
1. ¿Cuál fue el tiempo de respuesta promedio con 10 usuarios vs. con 50?
2. ¿En qué endpoint se concentraron más errores y por qué crees que pasó?
3. Si esta fuera la API real de NeoGaming en producción, ¿qué cambiarías en
   el backend basándote en estos resultados? (ej. caché, índices, límites de rate)

---

## Endpoints de la API

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | No | Devuelve token |
| GET | `/api/productos` | No | Lista productos |
| GET | `/api/productos/:id` | No | Detalle de producto |
| POST | `/api/compras` | Si (Bearer token) | Realiza una compra |
| GET | `/api/health` | No | Estado de la API |

**Credenciales de prueba:** cualquier usuario con contraseña `1234`
```json
{ "usuario": "user1", "contrasena": "1234" }
```

---

## Comandos utiles

```bash
# Apagar la API
docker compose down

# Ver logs de la API
docker compose logs -f api

# Limpiar resultados anteriores y volver a correr (Linux/Mac)
./run.sh
```

---

## Entregables

- Plan `.jmx` modificado con las 4 misiones técnicas resueltas
- Capturas de pantalla del reporte HTML de cada misión
- Documento de respuestas de la Misión 5

Exitos!
