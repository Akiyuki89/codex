> [!definicao]
>
> O **Key-Value Store** guarda valores pequenos em memória, lidos muito rápido. O **Scheduler** liga um dyno em horário marcado para rodar um comando.

> [!analogia] O quadro branco e o jardineiro
>
> O **quadro branco** da sala serve para anotar o que todos consultam agora. Se alguém apagar, dá para refazer. O **jardineiro** vem em dia certo, faz o serviço e vai embora.

```animacao
quadro-e-jardineiro-heroku
```

## Key-Value Store

```bash
heroku addons:create heroku-redis:mini
heroku config:get REDIS_URL
```

O endereço começa com `rediss://`, com dois "s": é a versão cifrada.

```js cache.js
import { createClient } from "redis";

export const cache = createClient({
  url: process.env.REDIS_URL,
  socket: { tls: true, rejectUnauthorized: false },
});

cache.on("error", (erro) => console.error("Redis:", erro.message));
await cache.connect();
```

O certificado do mini é assinado pelo próprio serviço, e a documentação usa `rejectUnauthorized: false` por isso. Não guarde segredo ali.

| Bom para | Ruim para |
| --- | --- |
| Resultado de consulta cara | O pedido do cliente |
| Contador de tentativas | Saldo |
| Avisos entre dynos | Arquivo |

## Scheduler

1. Escreva a tarefa como um programa que **termina**:

```js limpar.js
import { apagarAntigos, fechar } from "./banco.js";

const total = await apagarAntigos(30);
console.log(`Recados apagados: ${total}`);
await fechar();
```

2. Teste uma vez, na mão:

```bash
heroku run node limpar.js
```

3. Instale e abra o painel:

```bash
heroku addons:create scheduler:standard
heroku addons:open scheduler
```

4. Crie a tarefa com o comando `node limpar.js` e escolha **a cada 10 minutos, por hora** ou **por dia**. O horário é em UTC.

O add-on é grátis. O tempo do dyno que ele liga é cobrado.

> [!sim] Feche a conexão no fim
>
> Programa com conexão aberta não termina, e o dyno fica ligado cobrando.

> [!nao] Agendar com `setInterval` dentro da API
>
> Dois dynos web rodam a tarefa duas vezes, e o reinício diário zera o relógio.

> [!atencao] Precisa de pontualidade?
>
> O próprio Heroku diz que o Scheduler pode pular uma execução. Para o que não pode falhar, use um dyno `worker` com um agendador dentro.
