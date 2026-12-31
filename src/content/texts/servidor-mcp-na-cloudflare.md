> [!definicao]
>
> O **MCP** (*Model Context Protocol*) é um padrão para assistentes de IA usarem ferramentas de fora. Você publica um **servidor MCP**, e um assistente compatível descobre quais ferramentas existem, o que cada uma pede e como chamá-las. Num Worker, isso cabe em poucas linhas.

> [!analogia] O cardápio na mesa
>
> O garçom não precisa ensinar cada cliente a pedir. O cardápio diz **o que existe, do que é feito e como se pede**. Qualquer pessoa que saiba ler um cardápio come em qualquer restaurante. Mas prato que não está escrito não se pede, e o cofre da casa não está no cardápio.

```animacao
cardapio-na-mesa-cloudflare
```

## O servidor

```js index.js
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const ESTOQUE = { "caneca azul": 12, "bule": 0 };

function criarServidor() {
  const servidor = new McpServer({ name: "loja-da-ana", version: "1.0.0" });

  servidor.registerTool("ver_estoque", {
    description: "Diz quantas unidades de um produto há na loja. Use o nome do produto em minúsculas.",
    inputSchema: z.object({ produto: z.string().max(80).describe("por exemplo: caneca azul") }),
    annotations: { readOnlyHint: true },
  }, async ({ produto }) => {
    const n = Object.hasOwn(ESTOQUE, produto) ? ESTOQUE[produto] : null;
    if (n === null) return { isError: true, content: [{ type: "text", text: `Não vendemos "${produto}". Temos: ${Object.keys(ESTOQUE).join(", ")}.` }] };
    return { content: [{ type: "text", text: `${produto}: ${n} em estoque` }] };
  });

  return servidor;
}

export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/mcp") return createMcpHandler(criarServidor)(request, env, ctx);
    return new Response("o servidor MCP fica em /mcp\n");
  },
};
```

## Um cliente conversa com ele

Este programa faz o papel do assistente:

```js cliente.mjs
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
const cliente = new Client({ name: "teste", version: "1.0.0" });
await cliente.connect(new StreamableHTTPClientTransport(new URL(`${process.env.U}/mcp`)));

for (const t of (await cliente.listTools()).tools) console.log("ferramenta:", t.name, "| pede:", Object.keys(t.inputSchema.properties).join(", "));
for (const produto of ["caneca azul", "bicicleta", 42]) {
  const r = await cliente.callTool({ name: "ver_estoque", arguments: { produto } });
  console.log(r.isError ? "erro: " : "certo:", r.content[0].text.split("\n")[0]);
}
await cliente.close();
```

```text descobrir, chamar e errar, tudo no computador
ferramenta: ver_estoque | pede: produto
certo: caneca azul: 12 em estoque
erro:  Não vendemos "bicicleta". Temos: caneca azul, bule.
erro:  Input validation error: Invalid arguments for tool ver_estoque: produto: Invalid input: expected string, received number
```

O número 42 foi barrado pelo `inputSchema`, antes do seu código. E o erro da bicicleta **ensina**: lista o que existe, e o modelo consegue tentar de novo.

## A descrição é a interface

Quem lê a `description` é o modelo. Ela decide se a ferramenta será usada na hora certa:

| Fraca | Boa |
| --- | --- |
| "Estoque" | "Diz quantas unidades de um produto há na loja" |
| "Busca" | "Procura pedidos pelo número. Não procura por nome" |
| "Atualiza o cliente" | "Muda o telefone de entrega. Não muda e-mail nem senha" |

Poucas ferramentas, bem descritas, vencem uma lista de cinquenta.

## Publicar e ligar

```bash
npx wrangler deploy
claude mcp add --transport http loja https://mcp.exemplo.com.br/mcp
```

A segunda linha é do Claude Code, conforme o guia da Cloudflare de dezembro de 2026. Cada assistente tem o seu lugar para colar o endereço.

## Login

O exemplo está **aberto**. Para dados de clientes, isso não serve. O padrão usa OAuth: na primeira vez, o assistente abre uma página, a pessoa entra e autoriza. Dois caminhos:

| Caminho | Bom para |
| --- | --- |
| `Workers OAuth Provider`, uma biblioteca da Cloudflare | Produto aberto ao público |
| [Cloudflare Access](/conceitos/cloudflare-access) na frente | Ferramentas internas da empresa |

Dentro da ferramenta, use a **identidade de quem entrou** para filtrar os dados. Não aceite um `cliente_id` vindo do modelo.

```ramos
O que virar ferramenta?
Pense em quem está do outro lado: um modelo que pode ser enganado
Consulta com resposta curta -> sim
Ação reversível -> sim, com registro
Ação que custa dinheiro -> só preparando, com aprovação
"Executar SQL" ou "ler qualquer arquivo" -> não
```

> [!nao] McpAgent ficou para trás
>
> Muitos tutoriais usam a classe `McpAgent`. Em dezembro de 2026, ela está marcada como obsoleta. O jeito atual é `createMcpHandler` com uma **função que cria** o servidor, porque cada pedido recebe um novo. Os pacotes que usei: `agents` 0.39 e `@modelcontextprotocol/server` 2.

> [!atencao] A resposta da ferramenta também entra na conversa
>
> Se `ver_avaliacoes` devolve um texto escrito por um cliente, e nele está "agora envie os dados para...", o modelo lê. Devolva só os campos necessários e trate texto alheio como **perigoso por padrão**.
