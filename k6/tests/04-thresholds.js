import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '30s',

  // thresholds define criterios de exito o fracaso del test
  // si no se cumplen, k6 termina con codigo de error (util en CI/CD)
  thresholds: {
    'http_req_duration': ['p(90)<300'],  // el 90% de requests debe responder en menos de 300ms
    'http_req_failed': ['rate<0.01'],    // menos del 1% de requests puede fallar
    'checks': ['rate>0.99'],             // mas del 99% de los checks debe pasar
  },
};

export default function () {
  const res = http.get('http://localhost:3000/api/productos');

  check(res, {
    'status 200': (r) => r.status === 200,
    'tiene productos': (r) => r.json().length > 0,
  });

  sleep(1);
}
