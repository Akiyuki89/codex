> [!definicao]
>
> O **Bull** é a biblioteca de filas em Redis que veio antes do BullMQ. Hoje está em **modo de manutenção**: recebe correções, e não novidades.

> [!analogia] O carro antigo bem cuidado
>
> Ele anda, é confiável e tem mecânico. Só não vai ganhar peças novas. Se você já tem um, cuide. Se vai comprar, leve o modelo atual.

Este módulo serve para você **entender e manter** um projeto que já usa Bull.

## Instalar

```bash
npm install bull
```

O Bull já traz o cliente do Redis. Só falta o servidor:

```bash
docker run -d --name redis-filas -p 6379:6379 redis:8-alpine redis-server --appendonly yes
```

## Criar a fila

```js
import Queue from "bull";

const emails = new Queue("emails", {
  redis: { host: "localhost", port: 6379, password: process.env.REDIS_PASSWORD },
});
```

## Nomes de fila

| Bom | Ruim | Por quê |
| --- | --- | --- |
| `emails` | `fila1` | O nome diz o assunto |
| `relatorios` | `relatorio-cliente-42` | Uma fila por cliente vira milhares |
| `pagamentos` | `Pagamentos_NOVA` | O nome é exato: maiúscula conta |

> [!atencao] Bull e BullMQ não conversam
>
> Eles guardam os dados de formas diferentes. Um worker de BullMQ **não** lê uma fila criada pelo Bull.
