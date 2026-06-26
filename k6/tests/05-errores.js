import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '20s',
};

export default function () {
  // --- CASO 1: producto que no existe (espera 404) ---
  const noExiste = http.get('http://localhost:3000/api/productos/999');

  check(noExiste, {
    'producto inexistente da 404': (r) => r.status === 404,
  });

  sleep(0.5);

  // --- CASO 2: compra sin token (espera 401) ---
  const sinToken = http.post(
    'http://localhost:3000/api/compras',
    JSON.stringify({ productoId: 1, cantidad: 1 }),
    { headers: { 'Content-Type': 'application/json' } }
    // no se envia Authorization header
  );

  check(sinToken, {
    'sin token da 401': (r) => r.status === 401,
  });

  sleep(0.5);

  // --- CASO 3: stock insuficiente (espera 409) ---
  // primero hace login para obtener token
  const login = http.post(
    'http://localhost:3000/api/auth/login',
    JSON.stringify({ usuario: 'user1', contrasena: '1234' }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  const token = login.json('token');

  // pide 9999 unidades — mas del stock disponible
  const sinStock = http.post(
    'http://localhost:3000/api/compras',
    JSON.stringify({ productoId: 1, cantidad: 9999 }),
    { headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    }}
  );

  check(sinStock, {
    'stock insuficiente da 409': (r) => r.status === 409,
  });

  sleep(1);
}
