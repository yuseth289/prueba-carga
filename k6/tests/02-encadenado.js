import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
};

export default function () {
  // __VU es una variable de k6 que da el numero del usuario actual (1, 2, 3...)
  // asi cada usuario tiene un nombre distinto: user1, user2, user3...
  const usuario = `user${__VU}`;

  // --- PASO 1: LOGIN ---
  const login = http.post(
    'http://localhost:3000/api/auth/login',
    // JSON.stringify convierte el objeto a texto JSON para enviarlo
    JSON.stringify({ usuario: usuario, contrasena: '1234' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(login, { 'login exitoso': (r) => r.status === 200 });

  // extrae el token de la respuesta JSON para usarlo en el siguiente request
  const token = login.json('token');

  sleep(0.5);

  // --- PASO 2: LISTAR PRODUCTOS ---
  const productos = http.get('http://localhost:3000/api/productos');

  check(productos, {
    'productos ok': (r) => r.status === 200,
    'hay productos': (r) => r.json().length > 0,
  });

  sleep(0.5);

  // --- PASO 3: COMPRAR (requiere el token del login) ---
  const compra = http.post(
    'http://localhost:3000/api/compras',
    JSON.stringify({ productoId: 1, cantidad: 1 }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`, // token que vino del login
      },
    }
  );

  check(compra, { 'compra exitosa': (r) => r.status === 201 });

  sleep(1);
}
