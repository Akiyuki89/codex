## O que é logging estruturado?

> [!definicao]
>
> **Logging estruturado** é registrar cada evento como **dados**, em geral um JSON por linha, em vez de uma frase solta.

```js Texto solto
console.log("Pedido 42 da Ana falhou depois de 830ms");
```

```json Estruturado
{"level":"error","msg":"falha ao cobrar","pedidoId":42,"duracaoMs":830}
```

Com a frase, você procura texto. Com os campos, você **pergunta**: “quais pedidos falharam e demoraram mais de 500 ms?”.

## Pino ou Winston?

### Pino

Rápido, já escreve JSON por padrão e tem poucas opções. Boa escolha para projetos novos.

### Winston

Muito flexível: vários formatos e destinos ao mesmo tempo. Comum em projetos mais antigos.

---

```js Pino
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: ["senha", "token", "req.headers.authorization"],
});

// Primeiro os dados, depois a mensagem
logger.info({ pedidoId: 42 }, "pedido criado");
```

```js Winston
import winston from "winston";

const { combine, timestamp, errors, json } = winston.format;

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? "info",
  format: combine(timestamp(), errors({ stack: true }), json()),
  transports: [new winston.transports.Console()],
});

// Primeiro a mensagem, depois os dados
logger.info("pedido criado", { pedidoId: 42 });
```

> [!atencao] A ordem dos argumentos é diferente
>
> No Pino, os dados vêm antes. Se você inverter, eles somem do log sem nenhum aviso.

## Os níveis

- **`error`:** algo falhou e alguém precisa olhar.
- **`warn`:** estranho, mas o sistema continuou.
- **`info`:** um fato importante do negócio, como um pedido criado.
- **`debug`:** detalhes para investigar. Fica desligado em produção.

Se tudo é `error`, nada é. Um cliente que digitou a senha errada não é um erro do sistema.

## Contexto em todas as linhas

Em um servidor, os logs de várias requisições se misturam. A saída é colocar o **mesmo identificador** em todas as linhas de uma requisição.

Passar um logger de função em função cansa. O `AsyncLocalStorage`, do próprio Node, guarda o contexto e o entrega em qualquer ponto do código:

```js contexto.js
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { logger } from "./logger.js";

const contexto = new AsyncLocalStorage();

export function comContexto(req, res, next) {
  const requestId = randomUUID();
  res.setHeader("X-Request-Id", requestId);
  contexto.run(logger.child({ requestId }), next);
}

// Use em qualquer lugar, sem receber nada por parâmetro
export const log = () => contexto.getStore() ?? logger;
```

```js Uso
app.use(comContexto);

app.post("/pedidos", async (req, res) => {
  log().info("pedido recebido"); // já sai com o requestId
  res.status(201).json(await criarPedido(req.body));
});
```

## Registrando erros

Passe o **objeto** do erro, e não só a mensagem. É a stack que mostra onde aconteceu.

```js
try {
  await cobrar(pedido);
} catch (erro) {
  logger.error({ err: erro, pedidoId: pedido.id }, "falha ao cobrar");
  throw erro;
}
```

No Pino, use a chave `err`: é ela que o logger sabe converter com a stack. E registre o erro **uma vez só**, no ponto em que ele é tratado, para não ter cinco linhas do mesmo problema.

## Boas práticas

> [!nao] O que nunca vai para o log
>
> Senhas, tokens, número de cartão e dados pessoais sem necessidade. Logs são copiados, guardados por meses e lidos por muita gente. O `redact` do Pino ajuda, mas só cobre os campos que você listar.

> [!sim] Escreva na saída padrão
>
> A aplicação escreve no `stdout`, e a plataforma coleta. Nada de gerenciar arquivos dentro do contêiner.

Durante o desenvolvimento, o `pino-pretty` deixa a saída legível:

```bash
node app.js | npx pino-pretty
```

Usa NestJS? Veja [Logs estruturados com correlation-id](/conceitos/logs-estruturados).
