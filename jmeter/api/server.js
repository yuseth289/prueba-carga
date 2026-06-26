const express = require('express');
const app = express();
app.use(express.json());

const PORT = 3000;

// Simula una pequeña base de datos en memoria
const productos = [
  { id: 1, nombre: 'Teclado Mecánico RGB', precio: 250000, stock: 50 },
  { id: 2, nombre: 'Mouse Gamer', precio: 120000, stock: 80 },
  { id: 3, nombre: 'Audífonos Gaming 7.1', precio: 180000, stock: 30 },
  { id: 4, nombre: 'Silla Gamer', precio: 950000, stock: 10 },
  { id: 5, nombre: 'Monitor 144Hz', precio: 1200000, stock: 5 },
];

let comprasRealizadas = 0;

// Pequeño delay aleatorio para simular latencia real de un backend
function delayAleatorio(req, res, next) {
  const ms = Math.floor(Math.random() * 150) + 50; // 50-200ms
  setTimeout(next, ms);
}
app.use(delayAleatorio);

// --- LOGIN ---
app.post('/api/auth/login', (req, res) => {
  const { usuario, contrasena } = req.body || {};

  if (!usuario || !contrasena) {
    return res.status(400).json({ error: 'usuario y contrasena son requeridos' });
  }

  // Simula validación: cualquier usuario "userX" con contrasena "1234" es válido
  if (contrasena !== '1234') {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  // Token falso (no es JWT real, pero sirve para el reto)
  const tokenFalso = Buffer.from(`${usuario}:${Date.now()}`).toString('base64');
  return res.status(200).json({
    token: tokenFalso,
    usuario,
    expiraEn: 3600,
  });
});

// Middleware simple de autenticación
function requiereAuth(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  next();
}

// --- PRODUCTOS ---
app.get('/api/productos', (req, res) => {
  res.status(200).json(productos);
});

app.get('/api/productos/:id', (req, res) => {
  const producto = productos.find(p => p.id === parseInt(req.params.id));
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  res.status(200).json(producto);
});

// --- COMPRA (requiere token) ---
app.post('/api/compras', requiereAuth, (req, res) => {
  const { productoId, cantidad } = req.body || {};
  const producto = productos.find(p => p.id === productoId);

  if (!producto) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }
  if (!cantidad || cantidad <= 0) {
    return res.status(400).json({ error: 'Cantidad inválida' });
  }
  if (producto.stock < cantidad) {
    return res.status(409).json({ error: 'Stock insuficiente' });
  }

  comprasRealizadas++;
  return res.status(201).json({
    mensaje: 'Compra realizada con éxito',
    compraId: comprasRealizadas,
    producto: producto.nombre,
    total: producto.precio * cantidad,
  });
});

// --- ESTADO / SALUD (útil para revisar que el contenedor está vivo) ---
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'UP', comprasRealizadas });
});

app.listen(PORT, () => {
  console.log(`API NeoGaming-Lite escuchando en puerto ${PORT}`);
});
