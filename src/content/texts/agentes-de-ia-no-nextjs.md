> [!definicao]
>
> Um **agente de IA** é um assistente que lê e escreve código no seu projeto. O Next.js traz três recursos para ele acertar mais: a **documentação dentro do pacote**, o arquivo **`AGENTS.md`** e um servidor **MCP**.

> [!analogia] O cozinheiro que voltou de viagem
>
> Ele é experiente, mas passou dois anos fora, e o cardápio mudou. Se você disser “faça como sempre”, sai o prato **antigo**. Se deixar na bancada o **livro de receitas atual** e um bilhete “leia antes”, ele acerta.

```animacao
livro-de-receitas-atual-nextjs
```

## O problema

Um modelo de IA aprendeu com textos escritos até certa data. O Next.js mudou bastante nas versões 15 e 16. Sem ajuda, o assistente pode sugerir:

| Ele sugere | Hoje é |
| --- | --- |
| `middleware.ts` | [`proxy.ts`](/conceitos/proxy-no-nextjs) |
| `params.id` direto | [`await params`](/conceitos/rotas-dinamicas-no-nextjs) |
| `revalidateTag("x")` | [`revalidateTag("x", "max")`](/conceitos/update-tag-e-revalidate-tag) |
| `export const revalidate = 60` | [`cacheLife`](/conceitos/cache-life) |

## A documentação mora no projeto

Desde a versão 16.2, os guias oficiais vêm junto com o pacote:

```bash
grep -i "modal" node_modules/next/dist/docs/llms.txt | cut -c1-110
```

```text
- [Intercepting Routes](app/api-reference/file-conventions/intercepting-routes.md): Use intercepting routes to
```

O `llms.txt` é um índice. Funciona sem internet, e a versão é sempre **a mesma** que você instalou. Serve para pessoas também.

## O bilhete: AGENTS.md

O `create-next-app` cria um `AGENTS.md` na raiz. Vários assistentes leem esse arquivo ao começar. O trecho do Next.js diz, em inglês: “este não é o Next.js que você conhece; leia o guia em `node_modules/next/dist/docs/` antes de escrever código”.

O trecho fica entre dois marcadores, e o `next dev` o mantém em dia. Fora deles, o espaço é **seu**. Aproveite para contar as regras da casa:

```text AGENTS.md
## Regras deste projeto

- Textos da tela em português do Brasil.
- Acesso ao banco só pelos arquivos de lib/dados.
- Rode npm run lint e npx tsc --noEmit antes de terminar.
```

Para desligar o trecho automático, use `agentRules: false` no [`next.config.ts`](/conceitos/next-config).

## Olhos no servidor: MCP

**MCP** é um protocolo que liga assistentes a ferramentas. O `next dev` já abre um endereço desses, e o pacote `next-devtools-mcp` faz a ponte:

```json .mcp.json
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    }
  }
}
```

Com ele, o assistente pergunta ao servidor quais são os erros atuais, quais rotas existem e o que saiu no registro, em vez de adivinhar.

> [!sim] Você continua no volante
>
> Leia o que ele escreveu, rode o projeto e teste. Peça que ele diga **qual guia** consultou. Uma resposta segura e errada tem a mesma cara de uma segura e certa.

> [!nao] Entregar segredos
>
> Não cole senhas nem dados de clientes na conversa. E não dê ao assistente a chave do banco de produção: use dados de teste.

> [!atencao] Existe um envio de opinião
>
> O `create-next-app` pode oferecer o *agent feedback*, em que o assistente prepara relatos anônimos sobre o Next.js para você revisar e enviar. É opcional e experimental. Se o seu projeto é confidencial, responda **não** ou use `experimental.agentFeedback: false`.
