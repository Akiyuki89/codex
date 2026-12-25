## O que é o módulo http?

> [!definicao]
>
> O módulo **HTTP (`http`)** cria servidores web e faz requisições. É a fundação de quase tudo o que fazemos na web com Node.js: Express e NestJS são camadas elegantes sobre ele.

> [!analogia]
>
> Olhar para o módulo `http` é como um mecânico de Fórmula 1 olhando para o motor desmontado. Você não dirige assim, mas passa a entender o carro.

Estudar o `http` puro mostra **por que** usamos frameworks: para não cuidar de streams, buffers e rotas à mão.

## A anatomia — requisição e resposta

Para cada requisição, o Node entrega dois objetos:

### A requisição, req

É um **stream de leitura**. O corpo enviado pelo cliente não chega de uma vez: chega em pedaços.

### A resposta, res

É um **stream de escrita**. Você escreve nele e chama `.end()` para concluir a resposta.

---

## O servidor básico

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  // 1. Olha a requisição
  console.log(`${req.method} ${req.url}`);

  // 2. Define o status e os cabeçalhos
  res.writeHead(200, { "Content-Type": "application/json" });

  // 3. Envia o corpo e conclui
  res.end(JSON.stringify({ mensagem: "Olá do Node.js puro!" }));
});

server.listen(3000, () => console.log("Servidor na porta 3000"));
```

No NestJS, o passo 2 vira `@HttpCode()` e `@Header()`. Aqui, tudo é manual.

## O desafio do corpo

O Node puro **não interpreta o corpo**. Se você acessar `req.body`, recebe `undefined`. Como o `req` é um stream, é preciso juntar os pedaços:

```fluxo
Recebe cada pedaço (Buffer)
Junta todos no final
Converte para texto e JSON
```

```js corpo.js
const LIMITE = 1_000_000; // 1 MB

export async function lerCorpo(req) {
  const pedacos = [];
  let tamanho = 0;

  for await (const pedaco of req) {
    tamanho += pedaco.length;
    if (tamanho > LIMITE) throw new Error("Corpo grande demais");
    pedacos.push(pedaco);
  }

  return Buffer.concat(pedacos).toString("utf-8");
}
```

> [!atencao] Nunca acumule sem limite
>
> Sem o teste de tamanho, qualquer pessoa pode enviar gigabytes e esgotar a memória do servidor. O `express.json()` já faz isso: o padrão é 100 KB.

## Uma API REST sem framework

Um `GET /users` e um `POST /users` já mostram a dor do roteamento manual, o famoso “if hell”:

```js server.js
import { randomUUID } from "node:crypto";
import http from "node:http";
import { lerCorpo } from "./corpo.js";

const users = []; // nosso "banco de dados" em memória

const server = http.createServer(async (req, res) => {
  const responder = (status, dados) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(dados));
  };

  if (req.url === "/users" && req.method === "GET") {
    return responder(200, users);
  }

  if (req.url === "/users" && req.method === "POST") {
    try {
      const { nome } = JSON.parse(await lerCorpo(req));
      if (!nome) return responder(400, { erro: "O nome é obrigatório" });

      const user = { id: randomUUID(), nome };
      users.push(user);
      return responder(201, user);
    } catch {
      return responder(400, { erro: "Corpo inválido" });
    }
  }

  responder(404, { erro: "Rota não encontrada" });
});

server.listen(3000);
```

Repare que nem `GET /users?pagina=2` funciona: o `req.url` inclui a query string, e a comparação falha. É mais um detalhe que o framework resolve por você.

## Detalhes de arquitetura

### Conexões mantidas com keep-alive

O HTTP/1.1 mantém a conexão TCP aberta para as próximas requisições, o que evita refazer o handshake. O servidor Node fecha conexões ociosas após **5 segundos** (`server.keepAliveTimeout`).

### O agente do cliente

Quando o Node é o **cliente** (`http.request`), um `Agent` guarda e reaproveita as conexões. Isso já vem ligado desde o Node 19.

---

> [!atencao] O 502 misterioso atrás do balanceador
>
> Se o balanceador mantém a conexão por 60 segundos e o Node fecha em 5, o balanceador pode usar uma conexão que acabou de ser fechada, e o cliente recebe um 502 de vez em quando. Deixe o tempo do Node **maior** que o do balanceador:
>
> `server.keepAliveTimeout = 65_000;`

## Resumo

1. **Frameworks poupam trabalho repetitivo:** rotas, leitura do corpo e tratamento de erros.
2. **Tudo é stream:** trate o `req` como um fluxo, sempre com limite de tamanho.
3. **Cabeçalhos primeiro:** depois que o corpo começa a ser enviado, não dá mais para mudá-los. O erro é `ERR_HTTP_HEADERS_SENT`.
