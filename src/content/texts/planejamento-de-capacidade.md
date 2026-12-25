> [!analogia] A ponte
>
> O engenheiro não espera o caminhão mais pesado para descobrir. Ele calcula, põe **folga** e testa antes de abrir.

## A conta

```text
Pico esperado                      1.200 requisições/s
Um pod aguenta, com boa latência     100 requisições/s
Alvo de 60% de uso                    60 requisições/s por pod
Réplicas                           1.200 ÷ 60 = 20
Se cair 1 zona de 3, as outras 2 seguram?   20 × 3 ÷ 2 = 30
```

São 20 para o pico normal, e **30** se você quer aguentar a perda de uma zona sem sentir.

## Descobrir o número do meio

```js carga.js
import http from "k6/http";

export const options = {
  stages: [
    { duration: "2m", target: 50 },
    { duration: "5m", target: 200 },
    { duration: "2m", target: 0 },
  ],
  thresholds: { http_req_duration: ["p(95)<300"], http_req_failed: ["rate<0.01"] },
};

export default () => http.get("https://staging.loja.exemplo.com/api/produtos");
```

Rode com **uma** réplica e o HPA desligado. O ponto em que o p95 dispara é o limite de um pod.

## O que costuma acabar primeiro

1. Conexões do banco.
2. Uma API de terceiros, com limite.
3. CPU.
4. **Endereços IP** da rede.
5. A cota da sua conta na nuvem.

> [!atencao] Não teste em produção sem combinar
>
> E avise o time, o provedor e quem recebe os alertas.

> [!dominio]
>
> A folga não é desperdício. É o preço do tempo entre o pico começar e a máquina nova ficar pronta.
