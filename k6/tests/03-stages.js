import http from 'k6/http';
import { check, sleep } from 'k6';

// stages reemplaza vus + duration
// permite subir y bajar la carga gradualmente (ramp-up y ramp-down)
// es como configurar el Periodo de Subida en JMeter pero con mas control
export const options = {
  stages: [
    { duration: '10s', target: 10 },  // sube de 0 a 10 usuarios en 10 segundos
    { duration: '20s', target: 50 },  // sube de 10 a 50 usuarios en 20 segundos
    { duration: '10s', target: 50 },  // se mantiene en 50 usuarios por 10 segundos
    { duration: '10s', target: 0 },   // baja de 50 a 0 usuarios en 10 segundos
  ],
};

export default function () {
  const res = http.get('http://localhost:3000/api/productos');

  check(res, {
    'status 200': (r) => r.status === 200,
  });

  sleep(1);
}
