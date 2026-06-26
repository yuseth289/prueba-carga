# Reto: Pruebas de Carga con k6

Aprende a usar **k6** probando la misma API de NeoGaming Lite del reto de JMeter.
A diferencia de JMeter, en k6 los tests se escriben en **JavaScript puro** — sin interfaz gráfica, sin XML.

## ¿Qué incluye este proyecto?

```
k6-challenge/
├── tests/
│   ├── 01-basico.js          → Tu primer test con k6
│   ├── 02-encadenado.js      → Login + Productos + Compra
│   ├── 03-assertions.js      → Validar respuestas con check()
│   └── 04-csv.js             → Parametrizar usuarios con CSV
├── usuarios.csv              → Datos para el test parametrizado
└── README.md
```

> La API de prueba es la misma del proyecto `jmeter-challenge`.
> Levantala con: `cd ../jmeter-challenge && docker compose up api`

---

## Instalacion de k6

### Windows
```cmd
winget install k6 --source winget
```
O descarga el instalador `.msi` desde https://dl.k6.io/msi/k6-latest-amd64.msi

Verificar:
```cmd
k6 version
```

### Linux - Fedora / RHEL
```bash
sudo dnf install https://dl.k6.io/rpm/repo.grafana.rpm
sudo dnf install k6
```

### Linux - Ubuntu / Debian
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt update
sudo apt install k6
```

### Mac
```bash
brew install k6
```

### Sin instalar nada (Docker)
```bash
docker run --rm -i --network host grafana/k6 run - <tests/01-basico.js
```

---

## Paso 1 — Tu primer test

Crea el archivo `tests/01-basico.js` o abrelo si ya existe:

```javascript
import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  vus: 10,         // 10 usuarios virtuales (como Thread Group en JMeter)
  duration: '30s', // el test dura 30 segundos
};

export default function () {
  const res = http.get('http://localhost:3000/api/productos');

  check(res, {
    'status es 200': (r) => r.status === 200,
    'responde en menos de 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1); // pausa de 1 segundo entre requests (simula usuario real)
}
```

Correrlo:
```bash
k6 run tests/01-basico.js
```

Resultados en la terminal:
```
✓ status es 200
✓ responde en menos de 500ms

checks................: 100%
http_req_duration.....: avg=135ms min=53ms max=208ms
http_reqs.............: 150    22/s
vus...................: 10
```

---

## Paso 2 — Encadenar requests (Login + Compra)

```javascript
// tests/02-encadenado.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
};

export default function () {
  // 1 - Login
  const login = http.post(
    'http://localhost:3000/api/auth/login',
    JSON.stringify({ usuario: 'user1', contrasena: '1234' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(login, { 'login exitoso': (r) => r.status === 200 });

  const token = login.json('token'); // extrae el token de la respuesta

  // 2 - Listar productos
  const productos = http.get('http://localhost:3000/api/productos');
  check(productos, { 'productos ok': (r) => r.status === 200 });

  // 3 - Comprar (con el token del login)
  const compra = http.post(
    'http://localhost:3000/api/compras',
    JSON.stringify({ productoId: 1, cantidad: 1 }),
    { headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    }}
  );

  check(compra, { 'compra exitosa': (r) => r.status === 201 });

  sleep(1);
}
```

```bash
k6 run tests/02-encadenado.js
```

---

## Las Misiones

### Mision 1 — Aumentar la carga
Modifica `options` en `02-encadenado.js`:
```javascript
export const options = {
  vus: 50,
  duration: '30s',
};
```
Compara los tiempos con la corrida de 10 usuarios. ¿Qué cambió?

### Mision 2 — Provocar errores a proposito
Cambia la cantidad en la compra a un numero mayor al stock disponible.
Verifica que el status sea `409` con un `check()`.

### Mision 3 — Agregar un nuevo endpoint
Agrega un request a `GET /api/productos/3` y valida con `check()` que
la respuesta contenga `"Audífonos"`.

### Mision 4 — Parametrizar usuarios con CSV
Crea `usuarios.csv`:
```
usuario,contrasena
user1,1234
user2,1234
user3,1234
```

Usa `SharedArray` para leer el CSV:
```javascript
import { SharedArray } from 'k6/data';
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';

const usuarios = new SharedArray('usuarios', function () {
  return papaparse.parse(open('../usuarios.csv'), { header: true }).data;
});

export default function () {
  const usuario = usuarios[__VU % usuarios.length]; // un usuario por hilo
  // usar usuario.usuario y usuario.contrasena
}
```

### Mision 5 — Analizar resultados
Compara los resultados de k6 con los de JMeter para el mismo test:
1. ¿El throughput fue igual?
2. ¿Los tiempos de respuesta coinciden?
3. ¿Cual herramienta te resulto mas comoda y por que?

---

## Referencia rapida de k6

| Concepto JMeter | Equivalente en k6 |
|---|---|
| Thread Group | `export const options = { vus, duration }` |
| HTTP Request | `http.get()` / `http.post()` |
| Response Assertion | `check(res, { ... })` |
| CSV Data Set Config | `SharedArray` + `papaparse` |
| Listener / Reporte | Terminal o `k6 run --out json` |
| Ramp-up | `stages: [{ duration, target }]` |

---

## Comandos utiles

```bash
# Correr un test
k6 run tests/01-basico.js

# Correr con mas usuarios de los definidos en el script
k6 run --vus 50 --duration 60s tests/01-basico.js

# Guardar resultados en JSON
k6 run --out json=results.json tests/02-encadenado.js
```
