import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';

// SharedArray carga el CSV una sola vez y lo comparte entre todos los VUs
// open() lee el archivo CSV relativo a donde esta este script
const usuarios = new SharedArray('usuarios', function () {
  return papaparse.parse(open('../usuarios.csv'), { header: true }).data;
});

export const options = {
  vus: 5,
  duration: '20s',
};

export default function () {
  // __VU es el numero del usuario virtual (1, 2, 3...)
  // % usuarios.length evita salirse del array si hay mas VUs que filas en el CSV
  const usuario = usuarios[(__VU - 1) % usuarios.length];

  // cada VU usa credenciales distintas del CSV
  const login = http.post(
    'http://localhost:3000/api/auth/login',
    JSON.stringify({
      usuario: usuario.usuario,       // columna "usuario" del CSV
      contrasena: usuario.contrasena, // columna "contrasena" del CSV
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(login, {
    [`login OK con ${usuario.usuario}`]: (r) => r.status === 200,
  });

  sleep(1);
}
