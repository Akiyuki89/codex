> [!definicao]
>
> **Alta disponibilidade** é o Redis cair e a fila continuar. Há dois modelos: **Sentinel**, com um reserva, e **Cluster**, com os dados divididos.

> [!analogia] Gerente substituto ou várias lojas
>
> O **Sentinel** é ter um subgerente que assume quando o gerente falta. O **Cluster** é abrir várias lojas, cada uma com parte dos clientes.
>
> O primeiro resolve falta. O segundo resolve **tamanho**.

## Qual usar

| | Sentinel | Cluster |
| --- | --- | --- |
| Resolve | A queda do Redis | Dados que não cabem em um só |
| Dados | Todos no primário, copiados | Divididos entre os nós |
| Para filas | O caminho natural | Só com muitas filas grandes |

Serviços gerenciados fazem a troca por você, e o endereço continua o mesmo.

```ts
import { Redis } from "ioredis";

const connection = new Redis({
  sentinels: [{ host: "sentinel-1", port: 26379 }, { host: "sentinel-2", port: 26379 }],
  name: "filas",
  maxRetriesPerRequest: null,
});
```

## No Cluster, use chaves no prefixo

Os scripts mexem em várias chaves de uma vez, e o Cluster exige que elas estejam **no mesmo nó**. O texto entre chaves decide o lugar:

```ts
new Queue("emails", { connection: cluster, prefix: "{emails}" });
new Queue("relatorios", { connection: cluster, prefix: "{relatorios}" });
```

Prefixos diferentes espalham as **filas**. Mas cada fila vive inteira em um nó.

## O que acontece na troca

```fluxo
O primário cai
Alguns segundos sem Redis
A réplica assume
Os clientes reconectam
Jobs ativos podem ser dados como travados
```

> [!atencao] A cópia é feita depois
>
> O Redis responde antes de a réplica confirmar. O que foi gravado no último instante **pode sumir**, e um job concluído pode voltar. Mais um motivo para ser [idempotente](/conceitos/jobs-sem-duplicidade).
