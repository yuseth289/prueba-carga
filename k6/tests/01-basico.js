import http from 'k6/http';
import { sleep, check } from 'k6';

// opciones del test: cuantos usuarios y cuanto tiempo corre
export const options = {
  vus: 10,         // 10 usuarios virtuales al mismo tiempo
  duration: '30s', // el test dura 30 segundos
};

// esta funcion la ejecuta cada usuario en loop durante el tiempo definido
export default function () {
  // hace un GET a la API
  const res = http.get('http://localhost:3000/api/productos');

  // check valida que la respuesta sea correcta
  // si falla aparece en rojo en los resultados
  check(res, {
    'status es 200': (r) => r.status === 200,
    'responde en menos de 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1); // espera 1 segundo antes de repetir (simula usuario real)
}
