```fluxo
Fixar os limites de CPU e memória
Aumentar a carga aos poucos
Achar o ponto em que o p95 dispara
Usar uns 70% disso como capacidade
Calcular quantas réplicas
```

```js carga.js
import http from "k6/http";
import { check } from "k6";

export const options = {
  stages: [
    { duration: "1m", target: 50 },
    { duration: "3m", target: 200 },
    { duration: "1m", target: 0 },
  ],
  thresholds: { http_req_duration: ["p(95)<300"], http_req_failed: ["rate<0.01"] },
};

export default function () {
  const res = http.get(`${__ENV.ALVO}/produtos`);
  check(res, { "status 200": (r) => r.status === 200 });
}
```

```bash
docker run --rm -i --network loja -e ALVO=http://api:3000 \
  grafana/k6 run - < carga.js
```

## A conta

Exemplo com números inventados: o pico é de 900 pedidos por segundo, e um container aguenta 250 com folga.

```text
900 / 250 = 3,6  →  4 réplicas
+ 1 para quando uma falhar  →  5
```

> [!atencao] Mais réplicas nem sempre ajudam
>
> Se o gargalo é o banco, dez APIs só fazem uma fila maior na frente dele. E confira as conexões: 10 réplicas com pool de 20 são 200 conexões.

> [!atencao] Quem mede não pode ser quem apanha
>
> O k6 na mesma máquina da API disputa CPU com ela, e o resultado sai pior do que o real.
